import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Compass, Cpu, GraduationCap, HelpCircle, Layers, Lock } from 'lucide-react';
import { STATIONS } from '../data/stations';
import { DifficultyLevel, StationDefinition } from '../types/lab';

interface StationMenuProps {
  selectedLevel: DifficultyLevel;
  onSelectLevel: (level: DifficultyLevel) => void;
  onEnterStation: (stationId: string) => void;
  onOpenTeacherMode: () => void;
}

const LEVEL_CARDS: {
  id: DifficultyLevel;
  title: string;
  summary: string;
}[] = [
  {
    id: 'apoio',
    title: 'Nível Apoio',
    summary: 'Identificação dos componentes principais através de imagens sem legenda.',
  },
  {
    id: 'base',
    title: 'Nível Base',
    summary: 'Identificação e funções com imagens, explicações simples e pistas de ajuda.',
  },
  {
    id: 'aprofundamento',
    title: 'Nível Aprofundamento',
    summary: 'Associação de componentes e funções sem acesso imediato a explicações.',
  },
];

export const StationMenu: React.FC<StationMenuProps> = ({
  selectedLevel,
  onSelectLevel,
  onEnterStation,
  onOpenTeacherMode,
}) => {
  const [imageError, setImageError] = useState(false);

  const primaryStation = STATIONS.find((s) => s.available) as StationDefinition;
  const availableCount = STATIONS.filter((s) => s.available).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Intro & Main Active Station Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0D1627] p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-cyan-300">
                TIC · 5.º e 6.º anos · Exploração interativa
              </p>
              <button
                type="button"
                onClick={onOpenTeacherMode}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-cyan-300 cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
              >
                <GraduationCap className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <span>Modo Professor</span>
              </button>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Bem-vindo ao Laboratório de Informática
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
              Escolhe uma estação para investigar como funciona a tecnologia por dentro. Observa o interior do computador, resolve desafios ao teu ritmo e testa o que aprendeste no questionário final.
            </p>

            {/* Level Selector before starting */}
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-200">
                1. Escolhe o teu nível de trabalho
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {LEVEL_CARDS.map((lvl) => {
                  const isActive = selectedLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onSelectLevel(lvl.id)}
                      className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer min-h-[44px] ${
                        isActive
                          ? 'border-cyan-400 bg-cyan-400/10 text-slate-50'
                          : 'border-slate-800 bg-[#09111E] text-slate-300 hover:border-slate-700 hover:bg-slate-900/80'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className={`text-sm font-semibold ${isActive ? 'text-cyan-300' : 'text-slate-100'}`}>
                          {lvl.title}
                        </span>
                        {isActive && (
                          <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {lvl.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Action */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>{primaryStation.componentCount} componentes interativos</span>
              <span aria-hidden="true">·</span>
              <span>{primaryStation.challengeCount} desafios nos 3 níveis</span>
              <span aria-hidden="true">·</span>
              <span>Questionário de avaliação</span>
            </div>

            <button
              type="button"
              onClick={() => onEnterStation(primaryStation.id)}
              className="inline-flex items-center gap-2.5 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
            >
              <span>Entrar na estação: {primaryStation.title}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Station Visual Showcase Card */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1627] lg:col-span-5">
          <div className="relative aspect-video w-full bg-[#09111E] lg:h-64 lg:aspect-auto">
            {primaryStation.imageUrl && !imageError ? (
              <img
                src={primaryStation.imageUrl}
                alt="Vista ilustrativa do interior de uma torre de computador com placa-mãe, processador, memória RAM e placa gráfica"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0B172B] to-[#08101E] p-6 text-center">
                <Cpu className="h-12 w-12 text-cyan-400" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-200">{primaryStation.title}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1627] via-transparent to-transparent" />
          </div>

          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-emerald-400">Estação disponível</span>
                <span aria-hidden="true">·</span>
                <span>{primaryStation.targetGrades}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  ~{primaryStation.estimatedMinutes} min
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-50">
                {primaryStation.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {primaryStation.description}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4 text-xs">
              <div className="flex items-start gap-2 text-slate-300">
                <Compass className="mt-0.5 h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-100">Exploração</div>
                  <div className="text-slate-400">7 peças</div>
                </div>
              </div>
              <div className="flex items-start gap-2 text-slate-300">
                <Layers className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-100">Desafios</div>
                  <div className="text-slate-400">3 níveis</div>
                </div>
              </div>
              <div className="flex items-start gap-2 text-slate-300">
                <HelpCircle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-slate-100">Avaliação</div>
                  <div className="text-slate-400">10 questões</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Extensible Station Grid (Prepared for future stations) */}
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              Mapa de Estações do Laboratório
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Novas estações temáticas serão acrescentadas progressivamente a este laboratório.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {availableCount} de {STATIONS.length} estações {availableCount === 1 ? 'ativa' : 'ativas'}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STATIONS.map((station, idx) => {
            const stationCode = String(idx + 1).padStart(2, '0');
            if (station.available) {
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => onEnterStation(station.id)}
                  className="group flex flex-col justify-between rounded-xl border border-cyan-400/50 bg-[#0D1627] p-5 text-left transition-colors hover:border-cyan-300 hover:bg-[#101C32] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-emerald-400">Ativa agora</span>
                      <span className="font-mono text-slate-400 tabular-nums">{stationCode}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-50 group-hover:text-cyan-300 transition-colors">
                      {station.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {station.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    <span>Abrir estação</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </button>
              );
            }

            return (
              <div
                key={station.id}
                aria-disabled="true"
                className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#09101D] p-5 opacity-75"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 text-amber-400/90">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Em preparação
                    </span>
                    <span className="font-mono tabular-nums">
                      {stationCode}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-slate-200">
                    {station.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {station.description}
                  </p>
                </div>
                <div className="mt-4 text-xs text-slate-500">
                  {station.topics.join(' · ')}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
