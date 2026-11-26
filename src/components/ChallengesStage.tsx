import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, GraduationCap, HelpCircle, Play, RotateCcw } from 'lucide-react';
import { CHALLENGES } from '../data/challenges';
import { COMPONENT_MAP } from '../data/computerComponents';
import { ChallengeItem, ComputerComponentId, CustomChallenge, DifficultyLevel } from '../types/lab';
import { LEVEL_LABELS } from '../utils/customChallenges';
import { ComponentIllustration } from './ComponentIllustration';
import { ComputerDiagram } from './ComputerDiagram';
import { CustomChallengeRunner } from './CustomChallengeRunner';

interface ChallengesStageProps {
  selectedLevel: DifficultyLevel;
  onSelectLevel: (level: DifficultyLevel) => void;
  completedChallengeIds: string[];
  onRecordChallengeResult: (
    challengeId: string,
    isCorrect: boolean,
    targetComponentId: ComputerComponentId,
  ) => void;
  onGoToQuiz: () => void;
  customChallenges?: CustomChallenge[];
}

const LEVEL_META: Record<DifficultyLevel, { label: string; ruleNote: string }> = {
  apoio: {
    label: 'Apoio',
    ruleNote: 'Identifica os componentes principais através de imagens sem legenda.',
  },
  base: {
    label: 'Base',
    ruleNote: 'Identifica componentes e funções com imagens, explicações simples e pistas.',
  },
  aprofundamento: {
    label: 'Aprofundamento',
    ruleNote: 'Identifica componentes e associa funções sem acesso imediato a explicações.',
  },
};

export const ChallengesStage: React.FC<ChallengesStageProps> = ({
  selectedLevel,
  onSelectLevel,
  completedChallengeIds,
  onRecordChallengeResult,
  onGoToQuiz,
  customChallenges = [],
}) => {
  const [activeCustomChallenge, setActiveCustomChallenge] = useState<CustomChallenge | null>(null);

  const levelChallenges = useMemo(
    () => CHALLENGES.filter((c) => c.level === selectedLevel).sort((a, b) => a.order - b.order),
    [selectedLevel],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedDiagramId, setSelectedDiagramId] = useState<ComputerComponentId | null>(null);
  const [showClue, setShowClue] = useState(false);

  // Pair matching state for Aprofundamento pair_functions
  const [activeLeftPairId, setActiveLeftPairId] = useState<string | null>(null);
  const [userPairMap, setUserPairMap] = useState<Record<string, string>>({});

  const [submissionState, setSubmissionState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [retryCount, setRetryCount] = useState(0);

  const currentChallenge: ChallengeItem = levelChallenges[currentIndex] || levelChallenges[0];

  const shuffleList = <T,>(items: T[], getKey?: (item: T) => string, prevKeys?: string[]): T[] => {
    if (items.length <= 1) return [...items];
    for (let attempt = 0; attempt < 6; attempt++) {
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      if (!prevKeys || !getKey) return copy;
      const nextKeys = copy.map(getKey);
      if (nextKeys.some((k, idx) => k !== prevKeys[idx])) {
        return copy;
      }
    }
    return [...items.slice(1), items[0]];
  };

  const [shuffledOptions, setShuffledOptions] = useState<{ id: string; label: string }[]>(() =>
    currentChallenge.options ? shuffleList(currentChallenge.options) : [],
  );

  // Shuffled right-hand list for pair_functions (also reshuffles on retry)
  const shuffledRightFunctions = useMemo(() => {
    if (!currentChallenge.pairs) return [];
    const items = currentChallenge.pairs.map((p) => ({
      id: p.id,
      functionLabel: p.functionLabel,
    }));
    return shuffleList(
      items,
      (item) => item.id,
      items.map((item) => item.id),
    );
  }, [currentChallenge, retryCount]);

  // Reset per-challenge interaction state and shuffle options when changing challenge
  useEffect(() => {
    setSelectedOption(null);
    setSelectedDiagramId(null);
    setShowClue(false);
    setActiveLeftPairId(null);
    setUserPairMap({});
    setSubmissionState('idle');
    setShuffledOptions(currentChallenge.options ? shuffleList(currentChallenge.options) : []);
  }, [currentChallenge.id]);

  // Reset index to first challenge when switching level
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedLevel]);

  const handleCheckAnswer = () => {
    if (!currentChallenge) return;

    let isCorrect = false;

    if (currentChallenge.type === 'image_choice' || currentChallenge.type === 'clue_function') {
      if (!selectedOption) return;
      isCorrect = selectedOption === currentChallenge.correctOptionId;
    } else if (currentChallenge.type === 'diagram_click') {
      if (!selectedDiagramId) return;
      isCorrect = selectedDiagramId === currentChallenge.targetComponentId;
    } else if (currentChallenge.type === 'pair_functions' && currentChallenge.pairs) {
      if (Object.keys(userPairMap).length < currentChallenge.pairs.length) return;
      isCorrect = currentChallenge.pairs.every((p) => userPairMap[p.id] === p.id);
    }

    setSubmissionState(isCorrect ? 'correct' : 'incorrect');
    onRecordChallengeResult(currentChallenge.id, isCorrect, currentChallenge.targetComponentId);
  };

  const handleRetryCurrent = () => {
    setSelectedOption(null);
    setSelectedDiagramId(null);
    setActiveLeftPairId(null);
    setUserPairMap({});
    setSubmissionState('idle');
    if (currentChallenge.options) {
      const prevIds = shuffledOptions.map((o) => o.id);
      setShuffledOptions(shuffleList(currentChallenge.options, (o) => o.id, prevIds));
    }
    setRetryCount((c) => c + 1);
  };

  const handleNextChallenge = () => {
    if (currentIndex < levelChallenges.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      onGoToQuiz();
    }
  };

  const handlePairRightClick = (rightId: string) => {
    if (submissionState === 'correct') return;
    if (!activeLeftPairId) return;
    setUserPairMap((prev) => {
      const next = { ...prev };
      // Remove rightId if previously assigned elsewhere
      for (const key of Object.keys(next)) {
        if (next[key] === rightId) {
          delete next[key];
        }
      }
      next[activeLeftPairId] = rightId;
      return next;
    });
    setActiveLeftPairId(null);
    if (submissionState === 'incorrect') {
      setSubmissionState('idle');
    }
  };

  const canSubmit = (() => {
    if (currentChallenge.type === 'image_choice' || currentChallenge.type === 'clue_function') {
      return Boolean(selectedOption);
    }
    if (currentChallenge.type === 'diagram_click') {
      return Boolean(selectedDiagramId);
    }
    if (currentChallenge.type === 'pair_functions' && currentChallenge.pairs) {
      return Object.keys(userPairMap).length === currentChallenge.pairs.length;
    }
    return false;
  })();

  const levelCompletedCount = levelChallenges.filter((c) =>
    completedChallengeIds.includes(c.id),
  ).length;
  const allLevelCompleted = levelCompletedCount === levelChallenges.length;

  if (activeCustomChallenge) {
    return (
      <CustomChallengeRunner
        challenge={activeCustomChallenge}
        onExit={() => setActiveCustomChallenge(null)}
        exitLabel="Voltar aos desafios da estação"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Level Selector + Challenge Stepper Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-50">
            Desafios — Nível {LEVEL_META[selectedLevel].label}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            {LEVEL_META[selectedLevel].ruleNote}
          </p>
        </div>

        {/* Level Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#09111E] p-1">
          {(['apoio', 'base', 'aprofundamento'] as DifficultyLevel[]).map((lvl) => {
            const lvlCount = CHALLENGES.filter(
              (c) => c.level === lvl && completedChallengeIds.includes(c.id),
            ).length;
            const isActive = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => onSelectLevel(lvl)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                  isActive
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {LEVEL_META[lvl].label} ({lvlCount}/4)
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenge Navigation Pills (4 challenges in current level) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {levelChallenges.map((item, idx) => {
            const isDone = completedChallengeIds.includes(item.id);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer min-h-[40px] ${
                  isCurrent
                    ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                    : isDone
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400'
                      : 'border-slate-800 bg-[#0D1627] text-slate-300 hover:border-slate-700'
                }`}
              >
                <span>Desafio {idx + 1}</span>
                {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onGoToQuiz}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
            allLevelCompleted
              ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
              : 'border border-slate-700 bg-[#0D1627] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300'
          }`}
        >
          <span>Avançar para o Questionário</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Active Challenge Workspace */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Nível {LEVEL_META[selectedLevel].label} · Desafio {currentIndex + 1} de {levelChallenges.length}
          </span>
          {completedChallengeIds.includes(currentChallenge.id) && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Desafio concluído
            </span>
          )}
        </div>

        <h3 className="mt-2 text-xl font-bold text-slate-50 sm:text-2xl">
          {currentChallenge.prompt}
        </h3>
        <p className="mt-1.5 text-sm text-slate-300">
          {currentChallenge.instruction}
        </p>

        {/* Simple explanation context (ONLY in Base level) */}
        {currentChallenge.simpleContext && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-[#09111E] p-4 text-sm text-slate-200">
            <span className="font-semibold text-cyan-300">Nota simples: </span>
            {currentChallenge.simpleContext}
          </div>
        )}

        {/* Clue button (ONLY in Base level when clue exists) */}
        {currentChallenge.clue && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowClue((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/20 cursor-pointer min-h-[38px]"
            >
              <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{showClue ? 'Esconder pista' : 'Ver pista'}</span>
            </button>
            {showClue && (
              <div className="mt-2 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3.5 text-xs sm:text-sm text-amber-200">
                <Eye className="mr-1.5 inline h-4 w-4 align-text-bottom text-amber-400" aria-hidden="true" />
                {currentChallenge.clue}
              </div>
            )}
          </div>
        )}

        {/* Challenge Body by Type */}
        <div className="mt-6">
          {(currentChallenge.type === 'image_choice' || currentChallenge.type === 'clue_function') &&
            currentChallenge.visualComponentId && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
                <div className="rounded-xl border border-slate-800 bg-[#080F1D] p-4 lg:col-span-5">
                  <ComponentIllustration
                    componentId={currentChallenge.visualComponentId}
                    className="h-48 w-full"
                  />
                  <p className="mt-2 text-center text-xs text-slate-400">
                    Imagem do componente (sem identificação)
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                  {shuffledOptions.map((opt) => {
                    const isPicked = selectedOption === opt.id;
                    const showCorrect =
                      submissionState !== 'idle' && opt.id === currentChallenge.correctOptionId;
                    const showWrong =
                      submissionState === 'incorrect' && isPicked && opt.id !== currentChallenge.correctOptionId;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submissionState === 'correct'}
                        onClick={() => {
                          setSelectedOption(opt.id);
                          if (submissionState === 'incorrect') setSubmissionState('idle');
                        }}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors cursor-pointer min-h-[54px] ${
                          showCorrect
                            ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                            : showWrong
                              ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                              : isPicked
                                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                                : 'border-slate-800 bg-[#09111E] text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {showCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />}
                        {showWrong && <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          {currentChallenge.type === 'diagram_click' && (
            <div className="space-y-3">
              <ComputerDiagram
                selectedId={selectedDiagramId}
                onSelectComponent={(id) => {
                  if (submissionState === 'correct') return;
                  setSelectedDiagramId(id);
                  if (submissionState === 'incorrect') setSubmissionState('idle');
                }}
                unlabeled={true}
                correctHighlightId={
                  submissionState === 'correct' ? currentChallenge.targetComponentId : null
                }
                incorrectHighlightId={
                  submissionState === 'incorrect' ? selectedDiagramId : null
                }
                disabled={submissionState === 'correct'}
              />
              <p className="text-xs text-slate-400">
                {selectedDiagramId
                  ? 'Componente selecionado no diagrama. Clica em «Verificar resposta» para confirmar.'
                  : 'Clica numa das peças ou pontos «?» do diagrama.'}
              </p>
            </div>
          )}

          {currentChallenge.type === 'pair_functions' && currentChallenge.pairs && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Left column: Components */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-400">
                  1. Seleciona um componente
                </div>
                {currentChallenge.pairs.map((pair) => {
                  const isActive = activeLeftPairId === pair.id;
                  const linkedRightId = userPairMap[pair.id];
                  const linkedFn = shuffledRightFunctions.find((f) => f.id === linkedRightId);
                  const isPairCorrect = submissionState !== 'idle' && linkedRightId === pair.id;
                  const isPairWrong = submissionState === 'incorrect' && linkedRightId && linkedRightId !== pair.id;

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={submissionState === 'correct'}
                      onClick={() => setActiveLeftPairId(isActive ? null : pair.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer min-h-[56px] ${
                        isPairCorrect
                          ? 'border-emerald-400 bg-emerald-500/15'
                          : isPairWrong
                            ? 'border-amber-400 bg-amber-500/15'
                            : isActive
                              ? 'border-cyan-400 bg-cyan-400/15'
                              : 'border-slate-800 bg-[#09111E] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-100">
                          {pair.componentLabel}
                        </span>
                        {linkedFn ? (
                          <span className="text-xs font-medium text-cyan-300">Ligado</span>
                        ) : (
                          <span className="text-xs text-slate-500">Sem ligação</span>
                        )}
                      </div>
                      {linkedFn && (
                        <p className="mt-1.5 text-xs text-slate-300">
                          → {linkedFn.functionLabel}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right column: Functions */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-400">
                  2. Toca na função correspondente
                </div>
                {shuffledRightFunctions.map((fnItem) => {
                  const usedByLeftId = Object.keys(userPairMap).find(
                    (k) => userPairMap[k] === fnItem.id,
                  );
                  const usedComp = currentChallenge.pairs?.find((p) => p.id === usedByLeftId);

                  return (
                    <button
                      key={fnItem.id}
                      type="button"
                      disabled={submissionState === 'correct' || !activeLeftPairId}
                      onClick={() => handlePairRightClick(fnItem.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors min-h-[56px] ${
                        activeLeftPairId
                          ? 'cursor-pointer border-cyan-400/40 bg-[#0A1527] hover:border-cyan-300 hover:bg-cyan-400/10'
                          : usedByLeftId
                            ? 'border-slate-700 bg-[#09111E]'
                            : 'border-slate-800 bg-[#09111E] opacity-80'
                      }`}
                    >
                      <p className="text-sm leading-snug text-slate-100">
                        {fnItem.functionLabel}
                      </p>
                      {usedComp && (
                        <p className="mt-1.5 text-xs font-medium text-cyan-300">
                          Associado a: {usedComp.componentLabel}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Immediate Feedback Banner */}
        {submissionState !== 'idle' && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
              submissionState === 'correct'
                ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-400/50 bg-amber-500/10 text-amber-200'
            }`}
          >
            {submissionState === 'correct' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">
                {submissionState === 'correct'
                  ? currentChallenge.feedbackCorrect
                  : currentChallenge.feedbackIncorrect}
              </p>
              {submissionState === 'correct' && selectedLevel !== 'aprofundamento' && (
                <p className="mt-1 text-xs text-slate-300">
                  Resumo: {COMPONENT_MAP[currentChallenge.targetComponentId].functionSummary}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          <div className="flex items-center gap-3">
            {submissionState !== 'correct' && (
              <button
                type="button"
                disabled={!canSubmit}
                onClick={handleCheckAnswer}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer min-h-[44px]"
              >
                <span>Verificar resposta</span>
              </button>
            )}

            {submissionState === 'incorrect' && (
              <button
                type="button"
                onClick={handleRetryCurrent}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#09111E] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/50 cursor-pointer min-h-[44px]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>

          {submissionState === 'correct' && (
            <button
              type="button"
              onClick={handleNextChallenge}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300 cursor-pointer min-h-[44px]"
            >
              <span>
                {currentIndex < levelChallenges.length - 1
                  ? 'Próximo desafio'
                  : 'Ir para o Questionário'}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Desafios personalizados criados no Modo Professor (mostrado apenas se existirem) */}
      {customChallenges.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Modo Professor</span>
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-50">
                Desafios personalizados disponíveis
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {customChallenges.length} {customChallenges.length === 1 ? 'desafio' : 'desafios'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {customChallenges.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#09111E] p-4 space-y-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-cyan-300">
                      Nível {LEVEL_LABELS[item.level]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {item.questions.length}{' '}
                      {item.questions.length === 1 ? 'pergunta' : 'perguntas'}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold text-slate-100">{item.title}</h4>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCustomChallenge(item)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer min-h-[40px]"
                >
                  <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Iniciar desafio</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
