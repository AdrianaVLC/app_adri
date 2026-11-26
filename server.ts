import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const PRIMARY_TTS_MODEL = 'gemini-3.8-flash-tts';
const FALLBACK_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const PRIMARY_CHAT_MODEL = 'gemini-3.1-flash-lite';
const FALLBACK_CHAT_MODEL = 'gemini-4-hydrogen';
const TUTOR_ATTEMPT_TIMEOUT_MS = 20_000;

function isTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = (err as { name?: string }).name;
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return name === 'AbortError' || msg.includes('abort') || msg.includes('timeout');
}

async function callGeminiChat(
  ai: GoogleGenAI,
  model: string,
  systemInstruction: string,
  history: Array<{ role: 'user' | 'model'; content: string }>,
  newMessage: string,
): Promise<string> {
  const contents = [
    ...history.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    {
      role: 'user',
      parts: [{ text: newMessage }],
    },
  ];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TUTOR_ATTEMPT_TIMEOUT_MS);

  try {
    const thinkingLevel =
      model === PRIMARY_CHAT_MODEL ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW;

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        abortSignal: controller.signal,
        thinkingConfig: { thinkingLevel },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error(`Modelo ${model} não devolveu resposta.`);
    }
    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function socraticWithFallback(
  ai: GoogleGenAI,
  systemInstruction: string,
  history: Array<{ role: 'user' | 'model'; content: string }>,
  newMessage: string,
): Promise<{ text: string; modelUsed: string }> {
  try {
    const text = await callGeminiChat(ai, PRIMARY_CHAT_MODEL, systemInstruction, history, newMessage);
    return { text, modelUsed: PRIMARY_CHAT_MODEL };
  } catch (firstErr) {
    if (!isRetryableError(firstErr) && !isTimeoutError(firstErr)) {
      throw firstErr;
    }

    if (!isTimeoutError(firstErr)) {
      await wait(400);
      try {
        const text = await callGeminiChat(ai, PRIMARY_CHAT_MODEL, systemInstruction, history, newMessage);
        return { text, modelUsed: PRIMARY_CHAT_MODEL };
      } catch {
        // Continua para o modelo alternativo
      }
    }
  }

  try {
    const text = await callGeminiChat(ai, FALLBACK_CHAT_MODEL, systemInstruction, history, newMessage);
    return { text, modelUsed: FALLBACK_CHAT_MODEL };
  } catch (fallbackErr) {
    const errMsg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
    console.error('[ProfessorTutor] Fallback model error:', errMsg);
    throw fallbackErr;
  }
}



function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const record = err as { status?: number; code?: number };
  return record.status ?? record.code;
}

function isRetryableError(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status) {
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      return false;
    }
    if ([429, 500, 502, 503, 504].includes(status)) {
      return true;
    }
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('resource_exhausted') ||
    msg.includes('"status":"unavailable"') ||
    msg.includes('overloaded') ||
    msg.includes('rate limit') ||
    msg.includes('timeout')
  );
}

async function synthesizeWithModel(
  ai: GoogleGenAI,
  model: string,
  text: string,
): Promise<{ audioBase64: string; mimeType: string }> {
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style:
                'Speak in European Portuguese (Portugal, pt-PT accent and pronunciation), in a warm, clear, friendly educational tone for 10 to 12 year old students.',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      return {
        audioBase64: part.inlineData.data,
        mimeType: part.inlineData.mimeType || 'audio/wav',
      };
    }
  }

  throw new Error(`Modelo ${model} não devolveu dados de áudio.`);
}

async function synthesizeSpeechWithFallback(
  ai: GoogleGenAI,
  text: string,
): Promise<{ audioBase64: string; mimeType: string; modelUsed: string }> {
  // 1. Tenta o modelo principal; se estiver sobrecarregado, tenta novamente antes de passar para o modelo mais leve
  try {
    const res = await synthesizeWithModel(ai, PRIMARY_TTS_MODEL, text);
    return { ...res, modelUsed: PRIMARY_TTS_MODEL };
  } catch (firstErr) {
    if (!isRetryableError(firstErr)) {
      throw firstErr;
    }
    await wait(700);
    try {
      const retryRes = await synthesizeWithModel(ai, PRIMARY_TTS_MODEL, text);
      return { ...retryRes, modelUsed: PRIMARY_TTS_MODEL };
    } catch {
      // Continua para o modelo Gemini mais leve como alternativa
    }
  }

  // 2. Alternativa: modelo Gemini mais leve (com nova tentativa apenas se for sobrecarga transitória)
  try {
    const fallbackRes = await synthesizeWithModel(ai, FALLBACK_TTS_MODEL, text);
    return { ...fallbackRes, modelUsed: FALLBACK_TTS_MODEL };
  } catch (fallbackErr) {
    if (!isRetryableError(fallbackErr)) {
      throw fallbackErr;
    }
    await wait(700);
    const fallbackRetry = await synthesizeWithModel(ai, FALLBACK_TTS_MODEL, text);
    return { ...fallbackRetry, modelUsed: FALLBACK_TTS_MODEL };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ error: 'Texto em falta para leitura em voz alta.' });
      return;
    }
    if (rawText.length > 1500) {
      res.status(400).json({ error: 'O texto excede o tamanho máximo permitido.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        available: false,
        reason: 'missing_key',
        error: 'A voz não está disponível de momento.',
      });
      return;
    }

    try {
      const result = await synthesizeSpeechWithFallback(ai, rawText);
      res.json({
        available: true,
        audioBase64: result.audioBase64,
        mimeType: result.mimeType,
        modelUsed: result.modelUsed,
      });
    } catch (err) {
      const status = getErrorStatus(err);
      const reason = status === 403 || status === 401 ? 'permission_denied' : 'unavailable';
      console.warn(`[TTS] Voz indisponível (${status ?? 'erro'}):`, err instanceof Error ? err.message : String(err));
      res.status(503).json({
        available: false,
        reason,
        error: 'A voz não está disponível de momento.',
      });
    }
  });

  app.post('/api/professor-tutor', async (req, res) => {
    const { messages, message, action } = req.body;
    const studentMessage = typeof message === 'string' ? message.trim() : '';
    const chatHistory = Array.isArray(messages) ? messages : [];

    if (!studentMessage && action !== 'report') {
      res.status(400).json({ error: 'Mensagem em falta.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(200).json({
        available: false,
        reason: 'missing_key',
        error: 'O tutor não está disponível de momento.',
      });
      return;
    }

    const tutorSystemInstruction = `Tu és um Professor Tutor de programação para alunos do 10.º ano.
Regras fundamentais:
1. Responde SEMPRE e integralmente em português europeu (PT-PT).
2. Adota o método socrático: ajuda o aluno a pensar e a descobrir por si próprio, fazendo APENAS UMA pista ou UMA pergunta de cada vez.
3. NUNCA dês a solução, nem escrevas o código corrigido, mesmo que o aluno insista. Guia-o através de perguntas orientadoras.
4. Sê encorajador, paciente, claro e conciso (máximo 3 a 4 frases).`;

    const reportSystemInstruction = `Com base na conversa anterior entre o Professor Tutor e o aluno do 10.º ano, gera um relatório pedagógico construtivo em português europeu (PT-PT) estruturado com:
1. "O que descobriu sozinho" (o que o aluno compreendeu e resolveu de forma autónoma).
2. "O que deve rever" (conceitos que o aluno ainda precisa de consolidar).
Aviso importante: O relatório NÃO atribui nenhuma nota ou classificação (sem nota). O tom deve ser motivador e focado na aprendizagem.`;

    try {
      if (action === 'report') {
        const result = await socraticWithFallback(
          ai,
          reportSystemInstruction,
          chatHistory,
          'Gera o relatório pedagógico final da sessão, sem atribuir notas.',
        );
        res.json({ available: true, text: result.text, modelUsed: result.modelUsed });
      } else {
        const result = await socraticWithFallback(
          ai,
          tutorSystemInstruction,
          chatHistory,
          studentMessage,
        );
        res.json({ available: true, text: result.text, modelUsed: result.modelUsed });
      }
    } catch (err) {
      const status = getErrorStatus(err);
      const reason = status === 403 || status === 401 ? 'permission_denied' : 'unavailable';
      const errMessage = err instanceof Error ? err.message : String(err);
      console.warn(`[ProfessorTutor] Erro (${status ?? 'erro'}):`, errMessage);
      res.status(200).json({
        available: false,
        reason,
        error: 'O tutor não está disponível de momento. Por favor, tenta novamente mais tarde.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Aplicação não compilada.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor em execução na porta ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erro ao iniciar o servidor:', err);
  process.exit(1);
});
