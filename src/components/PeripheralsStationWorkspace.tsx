import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Loader2,
  MousePointerClick,
  Square,
  Volume2,
} from 'lucide-react';
import { PERIPHERAL_MAP, PERIPHERALS } from '../data/peripherals';
import { PeripheralId } from '../types/lab';
import { PeripheralsBoard } from './PeripheralsBoard';
import { PeripheralsQuizStage } from './PeripheralsQuizStage';

interface PeripheralsStationWorkspaceProps {
  onExitToMenu: () => void;
}

type PeripheralPhase = 'quadro' | 'questionario';
type AudioStatus = 'idle' | 'loading' | 'playing' | 'ready' | 'unavailable';

interface CachedAudio {
  bytes: Uint8Array;
  blobUrl: string;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export const PeripheralsStationWorkspace: React.FC<PeripheralsStationWorkspaceProps> = ({
  onExitToMenu,
}) => {
  const [activePhase, setActivePhase] = useState<PeripheralPhase>('quadro');
  const [selectedPeripheralId, setSelectedPeripheralId] = useState<PeripheralId | null>(null);
  const [exploredIds, setExploredIds] = useState<PeripheralId[]>([]);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const audioCacheRef = useRef<Map<PeripheralId, CachedAudio>>(new Map());
  const requestSeqRef = useRef(0);

  const activePeripheral = selectedPeripheralId ? PERIPHERAL_MAP[selectedPeripheralId] : null;
  const allExplored = exploredIds.length >= PERIPHERALS.length;

  const unlockAudioContext = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
    } catch {
      // Ignorar se AudioContext não estiver disponível
    }
  };

  const stopCurrentAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar
      }
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (bufferSourceRef.current) {
      try {
        bufferSourceRef.current.onended = null;
        bufferSourceRef.current.stop();
        bufferSourceRef.current.disconnect();
      } catch {
        // Ignorar se já tiver terminado
      }
      bufferSourceRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCurrentAudio();
      audioCacheRef.current.forEach((entry) => URL.revokeObjectURL(entry.blobUrl));
      audioCacheRef.current.clear();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const playCachedAudio = async (entry: CachedAudio, seq: number) => {
    if (seq !== requestSeqRef.current) return;
    stopCurrentAudio();

    // Tenta reproduzir via AudioContext desbloqueado durante o clique (evita bloqueio de autoplay após fetch)
    if (audioCtxRef.current) {
      try {
        if (audioCtxRef.current.state === 'suspended') {
          await audioCtxRef.current.resume();
        }
        const copy = entry.bytes.slice().buffer;
        const decoded = await audioCtxRef.current.decodeAudioData(copy);
        if (seq !== requestSeqRef.current) return;

        const source = audioCtxRef.current.createBufferSource();
        source.buffer = decoded;
        source.connect(audioCtxRef.current.destination);
        source.onended = () => {
          if (seq === requestSeqRef.current) {
            setAudioStatus('ready');
          }
        };
        bufferSourceRef.current = source;
        setAudioStatus('playing');
        source.start(0);
        return;
      } catch {
        // Continua para reprodução via elemento <audio>
      }
    }

    if (seq !== requestSeqRef.current) return;
    const audio = new Audio(entry.blobUrl);
    audioRef.current = audio;
    setAudioStatus('playing');

    audio.onended = () => {
      if (seq === requestSeqRef.current) {
        setAudioStatus('ready');
      }
    };
    audio.onerror = () => {
      if (seq === requestSeqRef.current) {
        setAudioStatus('unavailable');
      }
    };

    try {
      await audio.play();
    } catch {
      if (seq === requestSeqRef.current) {
        setAudioStatus('ready');
      }
    }
  };

  const speakPeripheralExplanation = async (id: PeripheralId) => {
    const item = PERIPHERAL_MAP[id];
    if (!item) return;

    unlockAudioContext();
    const seq = ++requestSeqRef.current;
    stopCurrentAudio();

    const speechText = `${item.name}. ${item.shortExplanation}`;

    // 1. Tenta primeiro a síntese de voz nativa do navegador em português europeu (pt-PT)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(speechText);
        utter.lang = 'pt-PT';
        utter.rate = 0.94;
        const voices = window.speechSynthesis.getVoices();
        const ptVoice =
          voices.find((v) => v.lang.toLowerCase() === 'pt-pt' || v.lang.toLowerCase().includes('pt-pt')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
        if (ptVoice) utter.voice = ptVoice;

        utter.onstart = () => {
          if (seq === requestSeqRef.current) setAudioStatus('playing');
        };
        utter.onend = () => {
          if (seq === requestSeqRef.current) setAudioStatus('ready');
        };
        utter.onerror = (e) => {
          if (seq === requestSeqRef.current) {
            // Se o erro for interrupção/cancelamento por stopCurrentAudio, define 'ready' em vez de 'unavailable'
            const errType = (e as unknown as { error?: string })?.error;
            if (errType === 'canceled' || errType === 'interrupted') {
              setAudioStatus('ready');
            } else {
              setAudioStatus('ready');
            }
          }
        };

        if (seq === requestSeqRef.current) {
          setAudioStatus('playing');
          window.speechSynthesis.speak(utter);
          return;
        }
      } catch {
        // Se a síntese nativa falhar, prossegue para o servidor TTS
      }
    }

    // 2. Fallback para o servidor TTS do Gemini
    const cached = audioCacheRef.current.get(id);
    if (cached) {
      void playCachedAudio(cached, seq);
      return;
    }

    setAudioStatus('loading');
    setUnavailableReason(null);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: speechText }),
        signal: controller.signal,
      });

      if (seq !== requestSeqRef.current) return;

      const data = (await response.json().catch(() => ({}))) as {
        available?: boolean;
        reason?: string;
        audioBase64?: string;
        mimeType?: string;
      };

      if (seq !== requestSeqRef.current) return;

      if (!response.ok || !data.available || !data.audioBase64) {
        setUnavailableReason(data.reason ?? null);
        setAudioStatus('unavailable');
        return;
      }

      const bytes = base64ToUint8Array(data.audioBase64);
      const blobUrl = URL.createObjectURL(
        new Blob([bytes.buffer as ArrayBuffer], { type: data.mimeType || 'audio/wav' }),
      );
      const entry: CachedAudio = { bytes, blobUrl };
      audioCacheRef.current.set(id, entry);
      void playCachedAudio(entry, seq);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      if (seq === requestSeqRef.current) {
        setAudioStatus('unavailable');
      }
    }
  };

  const handleSelectPeripheral = (id: PeripheralId) => {
    unlockAudioContext();
    setSelectedPeripheralId(id);
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    void speakPeripheralExplanation(id);
  };

  const handlePhaseChange = (nextPhase: PeripheralPhase) => {
    if (nextPhase !== 'quadro') {
      stopCurrentAudio();
      if (audioStatus === 'playing' || audioStatus === 'loading') {
        setAudioStatus(
          selectedPeripheralId && audioCacheRef.current.has(selectedPeripheralId)
            ? 'ready'
            : 'idle',
        );
      }
    }
    setActivePhase(nextPhase);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Cabeçalho da Estação 02 + Separadores */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            Estação 02 · 5.º e 6.º anos
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Conhece os Periféricos
          </h1>
        </div>

        <nav
          aria-label="Etapas da estação Conhece os Periféricos"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1627] p-1.5"
        >
          <button
            type="button"
            onClick={() => handlePhaseChange('quadro')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
              activePhase === 'quadro'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>1. Quadro Interativo</span>
          </button>

          <button
            type="button"
            onClick={() => handlePhaseChange('questionario')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
              activePhase === 'questionario'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>2. Questionário (5 perguntas)</span>
          </button>
        </nav>
      </div>

      {activePhase === 'quadro' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Coluna Esquerda: Quadro Interativo com Zonas Clicáveis */}
          <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-50">
                  Explora o quadro interativo
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
                  Clica em qualquer periférico da imagem para ler a explicação e ouvi-la em voz alta.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                {exploredIds.length}/{PERIPHERALS.length} explorados
              </span>
            </div>

            <PeripheralsBoard
              selectedId={selectedPeripheralId}
              exploredIds={exploredIds}
              onSelectPeripheral={handleSelectPeripheral}
              unlabeled={false}
            />

            {/* Acesso direto por botões aos 7 periféricos */}
            <div className="mt-4">
              <div className="mb-2 text-xs font-medium text-slate-400">
                Periféricos disponíveis no quadro:
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {PERIPHERALS.map((item, idx) => {
                  const isExplored = exploredIds.includes(item.id);
                  const isSelected = selectedPeripheralId === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPeripheral(item.id)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer min-h-[40px] ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                          : isExplored
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/70'
                            : 'border-slate-800 bg-[#09111E] text-slate-300 hover:border-slate-700 hover:text-slate-100'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {item.name}
                      </span>
                      {isExplored && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Explicação + Leitura em Voz Alta */}
          <aside className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 lg:col-span-5">
            {activePeripheral ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-cyan-300">
                    {activePeripheral.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Periférico consultado
                  </span>
                </div>

                <h3 className="mt-2 text-2xl font-bold text-slate-50">
                  {activePeripheral.name}
                </h3>

                {/* Estado e controlo da voz Gemini */}
                <div className="mt-4 rounded-xl border border-slate-800 bg-[#09111E] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                      {audioStatus === 'loading' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-cyan-400 shrink-0" aria-hidden="true" />
                          <span>A preparar voz em português europeu...</span>
                        </>
                      ) : audioStatus === 'playing' ? (
                        <>
                          <Volume2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                          <span className="text-emerald-300">A ler explicação em voz alta...</span>
                        </>
                      ) : audioStatus === 'unavailable' ? (
                        <>
                          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                          <span className="text-amber-300">A voz não está disponível de momento.</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                          <span>Leitura em voz alta</span>
                        </>
                      )}
                    </div>

                    {audioStatus === 'playing' ? (
                      <button
                        type="button"
                        onClick={() => {
                          stopCurrentAudio();
                          setAudioStatus('ready');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1627] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer min-h-[34px]"
                      >
                        <Square className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Parar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={audioStatus === 'loading'}
                        onClick={() => void speakPeripheralExplanation(activePeripheral.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-400/20 disabled:opacity-50 cursor-pointer min-h-[34px]"
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {audioStatus === 'unavailable' ? 'Tentar voz novamente' : 'Ouvir novamente'}
                        </span>
                      </button>
                    )}
                  </div>

                  {audioStatus === 'unavailable' && (
                    <p className="mt-2 text-xs text-slate-400">
                      {unavailableReason === 'permission_denied' || unavailableReason === 'missing_key'
                        ? 'Podes ler a explicação completa abaixo normalmente. Para ativar a leitura por voz Gemini, verifica a chave GEMINI_API_KEY e a faturação do projeto em Settings > Secrets.'
                        : 'Podes ler a explicação completa abaixo normalmente.'}
                    </p>
                  )}
                </div>

                {/* Explicação curta adequada à idade */}
                <div className="mt-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-slate-400">
                      Para que serve?
                    </h4>
                    <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-slate-100">
                      {activePeripheral.shortExplanation}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#09111E] p-4">
                    <div className="text-xs font-semibold text-cyan-300">
                      Exemplo do dia a dia
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                      {activePeripheral.exampleTip}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                  <MousePointerClick className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-100">
                  Seleciona um periférico no quadro
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
                  Clica no teclado, rato, monitor, impressora, auscultadores, microfone ou webcam para ver a explicação e ouvi-la em voz alta.
                </p>
              </div>
            )}

            {/* Avançar para o Questionário */}
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-400">
                  {allExplored
                    ? 'Já exploraste todos os 7 periféricos! Pronto para o questionário?'
                    : `Explora os restantes ${PERIPHERALS.length - exploredIds.length} periféricos ou avança quando quiseres.`}
                </p>
                <button
                  type="button"
                  onClick={() => handlePhaseChange('questionario')}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] whitespace-nowrap shrink-0 ${
                    allExplored
                      ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                      : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                  }`}
                >
                  <span>Ir para o questionário</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <PeripheralsQuizStage
          onBackToBoard={() => handlePhaseChange('quadro')}
          onExitToMenu={onExitToMenu}
        />
      )}
    </main>
  );
};
