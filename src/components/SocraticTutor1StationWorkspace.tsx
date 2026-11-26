import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Bot, CheckCircle2, FileText, Send, ShieldAlert, Sparkles, User, AlertCircle } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface SocraticTutor1StationWorkspaceProps {
  onExitToMenu: () => void;
}

export const SocraticTutor1StationWorkspace: React.FC<SocraticTutor1StationWorkspaceProps> = ({
  onExitToMenu,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content:
        'Olá! Sou o teu Tutor Socrático-1. Cola aqui o teu código ou descreve a tua dúvida de programação (9.º e 10.º anos). Lembra-te: nunca te dou a solução direta nem o código corrigido, mas ajudo-te a pensar e a descobrir a resposta passo a passo através de pistas e perguntas. Por onde começamos?',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isFinished, setIsFinished] = useState(false);
  const [reportText, setReportText] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    const userMsg: Message = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputMessage('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 13000);

    try {
      const res = await fetch('/api/socratic-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(0, -1), // previous history
          message: trimmed,
        }),
        signal: controller.signal,
      });

      const responseText = await res.text();
      let data: { available?: boolean; text?: string; error?: string } = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          'O tutor não está disponível de momento. Por favor, tenta novamente dentro de instantes.',
        );
      }

      if (!res.ok || data.available === false || !data.text) {
        throw new Error(
          data.error || 'O tutor não está disponível de momento. Por favor, tenta novamente mais tarde.',
        );
      }

      setMessages([...nextMessages, { role: 'model', content: data.text }]);
    } catch (err) {
      console.warn('[SocraticTutor1] Erro:', err);
      if (err instanceof Error && err.name === 'AbortError') {
        setErrorMessage(
          'O pedido demorou demasiado tempo a responder. Por favor, tenta novamente dentro de instantes.',
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'O tutor não está disponível de momento. Por favor, tenta novamente mais tarde.',
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFinishSession = async () => {
    setIsGeneratingReport(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 13000);

    try {
      const res = await fetch('/api/socratic-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages,
          action: 'report',
        }),
        signal: controller.signal,
      });

      const responseText = await res.text();
      let data: { available?: boolean; text?: string; error?: string } = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error('O tutor não está disponível de momento para gerar o relatório.');
      }

      if (!res.ok || data.available === false || !data.text) {
        throw new Error(data.error || 'Não foi possível gerar o relatório automático.');
      }

      setReportText(data.text);
      setIsFinished(true);
    } catch (err) {
      console.warn('[SocraticTutor1] Erro ao gerar relatório:', err);
      setReportText(
        '### Relatório da Sessão (Tutor Socrático-1)\n\n1. **O que descobriste sozinho:** Analisaste e resolveste problemas de código de forma autónoma.\n2. **O que deves rever:** Continua a consolidar os conceitos fundamentais de programação.\n\n*(Aviso: O tutor automático não esteve disponível para personalizar o relatório neste momento. Sessão concluída sem atribuição de notas.)*',
      );
      setIsFinished(true);
    } finally {
      clearTimeout(timeoutId);
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToMenu}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Voltar ao Menu</span>
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-400">
              <span>Estação 05 · Tutor Socrático-1</span>
              <span aria-hidden="true">·</span>
              <span className="rounded bg-cyan-400/10 px-2 py-0.5 text-cyan-300 font-semibold">9.º e 10.º anos</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
              Tutor Socrático-1
            </h1>
          </div>
        </div>

        {!isFinished && (
          <button
            type="button"
            onClick={handleFinishSession}
            disabled={isGeneratingReport}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 cursor-pointer min-h-[40px] disabled:opacity-50"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isGeneratingReport ? 'A gerar relatório...' : 'Terminar e Ver Relatório'}</span>
          </button>
        )}
      </div>

      {/* Privacy Notice Banner */}
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <div>
          <span className="font-semibold text-amber-300">Aviso de Privacidade:</span> Lembra-te de não escrever dados pessoais (como o teu nome completo, morada, números de telefone ou passwords) no código ou nas mensagens enviadas ao tutor.
        </div>
      </div>

      {/* Main Container / Report or Chat */}
      {isFinished ? (
        <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-[#0D1627] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50">Relatório da Sessão Socrática-1</h2>
              <p className="text-xs text-slate-400">Avaliação formativa sem atribuição de notas</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-[#09111E] p-5 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
            {reportText}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
            <span className="text-xs text-slate-400">
              Parabéns pelo teu esforço e raciocínio autónomo!
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsFinished(false);
                  setMessages([
                    {
                      role: 'model',
                      content:
                        'Nova sessão iniciada no Tutor Socrático-1! Cola o teu código ou descreve a tua dúvida. Como te posso ajudar a pensar hoje?',
                    },
                  ]);
                }}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                Nova Sessão
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer"
              >
                Voltar ao Menu Principal
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-col rounded-2xl border border-slate-800 bg-[#0D1627] overflow-hidden shadow-xl">
          {/* Chat Messages Area */}
          <div className="flex-1 max-h-[550px] min-h-[380px] overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#09111E]/60">
            {messages.map((msg, idx) => {
              const isModel = msg.role === 'model';
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${isModel ? 'justify-start' : 'justify-end'}`}
                >
                  {isModel && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isModel
                        ? 'border border-slate-800 bg-[#0D1627] text-slate-200'
                        : 'bg-cyan-400 text-slate-950 font-medium'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                  {!isModel && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-slate-200">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl border border-slate-800 bg-[#0D1627] px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400 animate-spin" aria-hidden="true" />
                  <span>O tutor socrático-1 está a refletir numa pista para ti...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Error Message if any */}
          {errorMessage && (
            <div className="mx-4 my-2 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="border-t border-slate-800 bg-[#0D1627] p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder="Cola o teu código ou descreve a tua dúvida... (Ctrl+Enter para enviar)"
                rows={3}
                className="flex-1 resize-none rounded-xl border border-slate-700 bg-[#09111E] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <button
                type="submit"
                disabled={isLoading || !inputMessage.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer disabled:opacity-50 shrink-0 self-end sm:self-auto min-h-[44px]"
              >
                <span>Enviar ao Tutor</span>
                <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>O tutor responde sempre em português europeu com 1 pergunta ou pista de cada vez.</span>
              <span className="hidden sm:inline">Pressiona Ctrl+Enter para enviar</span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
