import React from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Compass, Layers, ClipboardCheck } from 'lucide-react';
import { ActivityPhase, ComputerComponentId, DifficultyLevel } from '../types/lab';

interface ProgressPanelProps {
  exploredIds: ComputerComponentId[];
  identifiedIds: ComputerComponentId[];
  completedChallengeIds: string[];
  totalChallenges: number;
  levelCompletedChallenges: number;
  levelTotalChallenges: number;
  selectedLevel: DifficultyLevel;
  quizAnsweredCount: number;
  quizTotalQuestions: number;
  quizCompleted: boolean;
  totalCorrectAnswers: number;
  totalIncorrectAnswers: number;
  activePhase: ActivityPhase;
}

const LEVEL_NAMES: Record<DifficultyLevel, string> = {
  apoio: 'Apoio',
  base: 'Base',
  aprofundamento: 'Aprofundamento',
};

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  exploredIds,
  identifiedIds,
  completedChallengeIds,
  totalChallenges,
  levelCompletedChallenges,
  levelTotalChallenges,
  selectedLevel,
  quizAnsweredCount,
  quizTotalQuestions,
  quizCompleted,
  totalCorrectAnswers,
  totalIncorrectAnswers,
  activePhase,
}) => {
  const [expandedMobile, setExpandedMobile] = React.useState(false);

  const totalComponents = 7;
  const explorationDone = exploredIds.length >= totalComponents;
  const challengesDone = completedChallengeIds.length >= totalChallenges;
  const quizDone = quizCompleted;

  const completedStagesCount =
    (explorationDone ? 1 : 0) + (challengesDone ? 1 : 0) + (quizDone ? 1 : 0);
  const pendingStagesCount = 3 - completedStagesCount;

  // Global activity completion across the 3 phases:
  // 7 exploration items + 12 challenges + 10 quiz questions = 29 real trackable actions
  const totalTrackableSteps = totalComponents + totalChallenges + quizTotalQuestions;
  const completedSteps =
    exploredIds.length + completedChallengeIds.length + quizAnsweredCount;
  const globalPercent = Math.round((completedSteps / totalTrackableSteps) * 100);

  const challengesPercent = Math.round(
    (completedChallengeIds.length / totalChallenges) * 100,
  );
  const challengesRemaining = totalChallenges - completedChallengeIds.length;

  const explorationPercent = Math.round((exploredIds.length / totalComponents) * 100);
  const quizPercent = Math.round((quizAnsweredCount / quizTotalQuestions) * 100);

  return (
    <section
      aria-label="Painel de progresso da atividade"
      className="rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-5"
    >
      {/* Top Row: Global Progress Bar + Key Counters + Clear Progress Message */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-bold text-slate-100">
                Progresso da Atividade
              </h2>
              <span className="text-xs text-slate-400">
                Etapas concluídas: <strong className="font-mono text-emerald-400 tabular-nums">{completedStagesCount}/3</strong>
                <span aria-hidden="true"> · </span>
                Por realizar: <strong className="font-mono text-slate-200 tabular-nums">{pendingStagesCount}</strong>
              </span>
            </div>
            <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
              {globalPercent}% concluído
            </span>
          </div>

          {/* Dynamic Neon Emerald Progress Bar */}
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800"
            role="progressbar"
            aria-valuenow={globalPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Percentagem global de conclusão da atividade"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${globalPercent}%` }}
            />
          </div>

          {/* Clear dynamic progress message */}
          <p className="mt-2 text-xs sm:text-sm text-slate-300">
            Já concluíste{' '}
            <strong className="font-semibold text-emerald-400 tabular-nums">
              {completedChallengeIds.length} de {totalChallenges} desafios ({challengesPercent}%)
            </strong>
            {challengesRemaining > 0
              ? ` · Faltam ${challengesRemaining} desafios por realizar.`
              : ' · Todos os desafios dos 3 níveis foram concluídos!'}
          </p>
        </div>

        {/* Live Counters Strip (Right side on desktop) */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5 border-t border-slate-800/80 pt-3 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-slate-400">Corretas</div>
              <div className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                {totalCorrectAnswers}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-slate-400">Incorretas</div>
              <div className="font-mono text-sm font-bold text-amber-400 tabular-nums">
                {totalIncorrectAnswers}
              </div>
            </div>
          </div>

          <div className="border-l border-slate-800 pl-4">
            <div className="text-[11px] text-slate-400">Explorados</div>
            <div className="font-mono text-sm font-bold text-cyan-300 tabular-nums">
              {exploredIds.length}/{totalComponents}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">Identificados</div>
            <div className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
              {identifiedIds.length}/{totalComponents}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpandedMobile((v) => !v)}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden cursor-pointer"
          >
            <span>Fases</span>
            {expandedMobile ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Phase-by-phase separate tracking row */}
      <div
        className={`mt-4 grid-cols-1 gap-3 border-t border-slate-800/80 pt-3.5 md:grid-cols-3 ${
          expandedMobile ? 'grid' : 'hidden lg:grid'
        }`}
      >
        {/* Fase 1: Exploração */}
        <div
          className={`rounded-xl border px-3.5 py-2.5 ${
            activePhase === 'exploracao'
              ? 'border-cyan-400/50 bg-cyan-400/5'
              : 'border-slate-800 bg-[#09111E]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
              <Compass className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              1. Exploração
            </span>
            <span className={`font-medium ${explorationDone ? 'text-emerald-400' : 'text-slate-400'}`}>
              {explorationDone ? 'Concluída' : 'Por concluir'}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>{exploredIds.length} de {totalComponents} componentes consultados</span>
            <span className="font-mono text-emerald-400 tabular-nums">{explorationPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${explorationPercent}%` }}
            />
          </div>
        </div>

        {/* Fase 2: Desafios */}
        <div
          className={`rounded-xl border px-3.5 py-2.5 ${
            activePhase === 'desafios'
              ? 'border-cyan-400/50 bg-cyan-400/5'
              : 'border-slate-800 bg-[#09111E]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
              <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              2. Desafios ({LEVEL_NAMES[selectedLevel]}: {levelCompletedChallenges}/{levelTotalChallenges})
            </span>
            <span className={`font-medium ${challengesDone ? 'text-emerald-400' : 'text-slate-400'}`}>
              {challengesDone ? 'Concluída' : `${challengesRemaining} por realizar`}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>{completedChallengeIds.length} de {totalChallenges} concluídos</span>
            <span className="font-mono text-emerald-400 tabular-nums">{challengesPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${challengesPercent}%` }}
            />
          </div>
        </div>

        {/* Fase 3: Questionário */}
        <div
          className={`rounded-xl border px-3.5 py-2.5 ${
            activePhase === 'questionario'
              ? 'border-cyan-400/50 bg-cyan-400/5'
              : 'border-slate-800 bg-[#09111E]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
              <ClipboardCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              3. Questionário ({LEVEL_NAMES[selectedLevel]})
            </span>
            <span className={`font-medium ${quizDone ? 'text-emerald-400' : 'text-slate-400'}`}>
              {quizDone ? 'Concluída' : 'Por realizar'}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>{quizAnsweredCount} de {quizTotalQuestions} perguntas respondidas</span>
            <span className="font-mono text-emerald-400 tabular-nums">{quizPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${quizPercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
