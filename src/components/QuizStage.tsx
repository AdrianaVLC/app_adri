import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Award, CheckCircle2, RotateCcw } from 'lucide-react';
import { QUIZZES } from '../data/quizzes';
import { ComputerComponentId, DifficultyLevel, QuizAnswerRecord, QuizQuestion } from '../types/lab';
import { ComputerDiagram } from './ComputerDiagram';

interface QuizStageProps {
  selectedLevel: DifficultyLevel;
  quizAnswers: Record<string, QuizAnswerRecord>;
  quizCompleted: boolean;
  onRecordQuizAnswer: (
    answer: QuizAnswerRecord,
    targetComponentId?: ComputerComponentId,
  ) => void;
  onFinishQuiz: () => void;
  onOpenEvaluationModal: () => void;
  onRestartQuiz: () => void;
}

const LEVEL_NAMES: Record<DifficultyLevel, string> = {
  apoio: 'Apoio',
  base: 'Base',
  aprofundamento: 'Aprofundamento',
};

export const QuizStage: React.FC<QuizStageProps> = ({
  selectedLevel,
  quizAnswers,
  quizCompleted,
  onRecordQuizAnswer,
  onFinishQuiz,
  onOpenEvaluationModal,
  onRestartQuiz,
}) => {
  const questions = useMemo(
    () => QUIZZES.filter((q) => q.level === selectedLevel).sort((a, b) => a.order - b.order),
    [selectedLevel],
  );

  const [quizAttemptSeed, setQuizAttemptSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedDiagramId, setSelectedDiagramId] = useState<ComputerComponentId | null>(null);
  const [selectedBlankWord, setSelectedBlankWord] = useState<string | null>(null);
  const [activeLeftPairId, setActiveLeftPairId] = useState<string | null>(null);
  const [pairMap, setPairMap] = useState<Record<string, string>>({});

  const currentQuestion: QuizQuestion = questions[currentIndex] || questions[0];
  const existingAnswer = quizAnswers[currentQuestion.id];

  const shuffleList = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Shuffled options per question for the current quiz attempt (reshuffled on restart/level change)
  const shuffledPerQuestion = useMemo(() => {
    const map: Record<
      string,
      {
        options: { id: string; label: string }[];
        wordBank: string[];
        rightPairs: { id: string; rightText: string }[];
      }
    > = {};

    questions.forEach((q) => {
      const options =
        q.type === 'multiple_choice' && q.options
          ? shuffleList(q.options)
          : q.options ?? [];
      const wordBank = q.wordBank ? shuffleList(q.wordBank) : [];
      const rawPairs = q.pairs
        ? q.pairs.map((p) => ({ id: p.id, rightText: p.rightText }))
        : [];
      let rightPairs = rawPairs;
      if (rawPairs.length > 1) {
        rightPairs = shuffleList(rawPairs);
        // Avoid identical 1-to-1 alignment with left column if possible
        if (rightPairs.every((rp, idx) => rp.id === rawPairs[idx].id)) {
          rightPairs = [...rightPairs.slice(1), rightPairs[0]];
        }
      }
      map[q.id] = { options, wordBank, rightPairs };
    });

    return map;
  }, [questions, quizAttemptSeed]);

  const currentShuffled = shuffledPerQuestion[currentQuestion.id] ?? {
    options: currentQuestion.options ?? [],
    wordBank: currentQuestion.wordBank ?? [],
    rightPairs: currentQuestion.pairs?.map((p) => ({ id: p.id, rightText: p.rightText })) ?? [],
  };
  const shuffledRightPairs = currentShuffled.rightPairs;

  useEffect(() => {
    setCurrentIndex(0);
    setQuizAttemptSeed((s) => s + 1);
  }, [selectedLevel]);

  useEffect(() => {
    if (existingAnswer) {
      setSelectedOptionId(existingAnswer.selectedOptionId ?? null);
      setSelectedDiagramId(existingAnswer.selectedDiagramId ?? null);
      setSelectedBlankWord(existingAnswer.selectedBlankWord ?? null);
      setPairMap(existingAnswer.pairMap ?? {});
      setActiveLeftPairId(null);
    } else {
      setSelectedOptionId(null);
      setSelectedDiagramId(null);
      setSelectedBlankWord(null);
      setActiveLeftPairId(null);
      setPairMap({});
    }
  }, [currentQuestion.id, existingAnswer]);

  const handleRightPairClick = (rightId: string) => {
    if (existingAnswer || !activeLeftPairId) return;
    setPairMap((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] === rightId) delete next[k];
      }
      next[activeLeftPairId] = rightId;
      return next;
    });
    setActiveLeftPairId(null);
  };

  const canVerify = (() => {
    if (existingAnswer) return false;
    switch (currentQuestion.type) {
      case 'multiple_choice':
      case 'true_false':
        return Boolean(selectedOptionId);
      case 'image_identify':
        return Boolean(selectedDiagramId);
      case 'fill_blank':
        return Boolean(selectedBlankWord);
      case 'association':
      case 'matching':
        return Boolean(
          currentQuestion.pairs &&
            Object.keys(pairMap).length === currentQuestion.pairs.length,
        );
    }
  })();

  const handleVerifyAnswer = () => {
    if (existingAnswer) return;
    let isCorrect = false;

    switch (currentQuestion.type) {
      case 'multiple_choice':
      case 'true_false':
        isCorrect = selectedOptionId === currentQuestion.correctOptionId;
        break;
      case 'image_identify':
        isCorrect = selectedDiagramId === currentQuestion.diagramTargetId;
        break;
      case 'fill_blank':
        isCorrect = selectedBlankWord === currentQuestion.correctWord;
        break;
      case 'association':
      case 'matching':
        isCorrect = Boolean(
          currentQuestion.pairs &&
            currentQuestion.pairs.every((p) => pairMap[p.id] === p.id),
        );
        break;
    }

    onRecordQuizAnswer(
      {
        questionId: currentQuestion.id,
        isCorrect,
        selectedOptionId,
        selectedDiagramId,
        selectedBlankWord,
        pairMap: Object.keys(pairMap).length > 0 ? { ...pairMap } : undefined,
      },
      currentQuestion.targetComponentId,
    );
  };

  const answeredCount = questions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const allQuestionsAnswered = answeredCount === questions.length;
  const quizCorrectCount = questions.filter((q) => quizAnswers[q.id]?.isCorrect).length;

  const handleNextOrFinish = () => {
    if (allQuestionsAnswered) {
      onFinishQuiz();
      return;
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    const firstUnansweredIdx = questions.findIndex((q) => !quizAnswers[q.id]);
    if (firstUnansweredIdx !== -1) {
      setCurrentIndex(firstUnansweredIdx);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quiz Header & Question Index Dots */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-50">
            Questionário de Avaliação — Nível {LEVEL_NAMES[selectedLevel]}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            Responde às {questions.length} perguntas para receberes a tua classificação em estrelas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {quizCompleted && (
            <button
              type="button"
              onClick={onOpenEvaluationModal}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer min-h-[40px]"
            >
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ver avaliação final</span>
            </button>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setCurrentIndex(0);
                setQuizAttemptSeed((s) => s + 1);
                onRestartQuiz();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar questionário</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Number Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="navigation" aria-label="Perguntas do questionário">
          {questions.map((q, idx) => {
            const ans = quizAnswers[q.id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-10 min-w-[40px] rounded-lg border px-2.5 font-mono text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                  isCurrent
                    ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                    : ans
                      ? ans.isCorrect
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-[#0D1627] text-slate-400 hover:border-slate-600'
                }`}
                aria-label={`Pergunta ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-slate-400 tabular-nums">
          {answeredCount}/{questions.length} respondidas · {quizCorrectCount} corretas
        </span>
      </div>

      {/* Active Question Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-cyan-300">
            Pergunta {currentIndex + 1} de {questions.length} · {currentQuestion.typeLabel}
          </span>
          {existingAnswer && (
            <span
              className={`font-semibold ${
                existingAnswer.isCorrect ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {existingAnswer.isCorrect ? 'Resposta correta' : 'Resposta incorreta'}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-xl font-bold text-slate-50 sm:text-2xl">
          {currentQuestion.prompt}
        </h3>

        {/* Question Type Renderers */}
        <div className="mt-6">
          {/* 1. Multiple Choice & 4. True / False */}
          {(currentQuestion.type === 'multiple_choice' || currentQuestion.type === 'true_false') && (
            <div
              className={`grid gap-3 ${
                currentQuestion.type === 'true_false'
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-xl'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {currentShuffled.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isRightOption = opt.id === currentQuestion.correctOptionId;
                const showCorrectHighlight = Boolean(existingAnswer) && isRightOption;
                const showWrongHighlight =
                  Boolean(existingAnswer) && !existingAnswer.isCorrect && isSelected;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(existingAnswer)}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors min-h-[56px] ${
                      existingAnswer ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      showCorrectHighlight
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : showWrongHighlight
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : isSelected
                            ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                            : 'border-slate-800 bg-[#09111E] text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {showCorrectHighlight && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    {showWrongHighlight && (
                      <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. Image Identify */}
          {currentQuestion.type === 'image_identify' && (
            <div className="space-y-3">
              <ComputerDiagram
                selectedId={selectedDiagramId}
                onSelectComponent={(id) => {
                  if (!existingAnswer) setSelectedDiagramId(id);
                }}
                unlabeled={true}
                correctHighlightId={
                  existingAnswer ? currentQuestion.diagramTargetId ?? null : null
                }
                incorrectHighlightId={
                  existingAnswer && !existingAnswer.isCorrect ? selectedDiagramId : null
                }
                disabled={Boolean(existingAnswer)}
              />
              {!existingAnswer && (
                <p className="text-xs text-slate-400">
                  {selectedDiagramId
                    ? 'Peça selecionada no diagrama. Clica em «Confirmar resposta».'
                    : 'Toca diretamente na peça correta dentro da torre.'}
                </p>
              )}
            </div>
          )}

          {/* 5. Fill in the Blank */}
          {currentQuestion.type === 'fill_blank' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-800 bg-[#09111E] p-5 text-base sm:text-lg leading-relaxed text-slate-100">
                <span>{currentQuestion.sentenceBefore}</span>
                <span
                  className={`mx-1 inline-flex min-w-[140px] items-center justify-center rounded-lg border px-3 py-1 font-semibold ${
                    existingAnswer
                      ? existingAnswer.isCorrect
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-400 bg-amber-500/15 text-amber-300'
                      : selectedBlankWord
                        ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                        : 'border-dashed border-slate-600 bg-slate-900 text-slate-400'
                  }`}
                >
                  {existingAnswer
                    ? existingAnswer.selectedBlankWord ?? selectedBlankWord ?? currentQuestion.correctWord
                    : selectedBlankWord || 'escolhe abaixo'}
                </span>
                <span>{currentQuestion.sentenceAfter}</span>
              </div>

              <div className="flex flex-wrap gap-3">
                {currentShuffled.wordBank.map((word) => {
                  const activeWord = existingAnswer
                    ? (existingAnswer.selectedBlankWord ?? selectedBlankWord)
                    : selectedBlankWord;
                  const isPicked = activeWord === word;
                  const isRightWord = word === currentQuestion.correctWord;
                  const showCorrectWord = Boolean(existingAnswer) && isRightWord;
                  const showWrongWord =
                    Boolean(existingAnswer) && !existingAnswer.isCorrect && isPicked && !isRightWord;

                  return (
                    <button
                      key={word}
                      type="button"
                      disabled={Boolean(existingAnswer)}
                      onClick={() => setSelectedBlankWord(word)}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors min-h-[44px] ${
                        existingAnswer ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        showCorrectWord
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                          : showWrongWord
                            ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                            : isPicked
                              ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                              : 'border-slate-800 bg-[#09111E] text-slate-200 hover:border-slate-600'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Association & 6. Matching */}
          {(currentQuestion.type === 'association' || currentQuestion.type === 'matching') &&
            currentQuestion.pairs && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400">
                    1. Toca num item à esquerda
                  </div>
                  {currentQuestion.pairs.map((pair) => {
                    const isActive = activeLeftPairId === pair.id;
                    const linkedRightId = pairMap[pair.id];
                    const linkedRight = shuffledRightPairs.find((r) => r.id === linkedRightId);
                    const isCorrectPair = Boolean(existingAnswer) && linkedRightId === pair.id;

                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={Boolean(existingAnswer)}
                        onClick={() => setActiveLeftPairId(isActive ? null : pair.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors min-h-[54px] ${
                          existingAnswer ? 'cursor-default' : 'cursor-pointer'
                        } ${
                          existingAnswer
                            ? isCorrectPair
                              ? 'border-emerald-400 bg-emerald-500/15'
                              : 'border-amber-400 bg-amber-500/15'
                            : isActive
                              ? 'border-cyan-400 bg-cyan-400/15'
                              : 'border-slate-800 bg-[#09111E] hover:border-slate-600'
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-100">{pair.leftText}</div>
                        <div className="mt-1 text-xs text-cyan-300">
                          {existingAnswer
                            ? `→ ${pair.rightText}`
                            : linkedRight
                              ? `→ ${linkedRight.rightText}`
                              : 'Sem correspondência selecionada'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400">
                    2. Toca na correspondência certa à direita
                  </div>
                  {shuffledRightPairs.map((rItem) => {
                    const assignedLeftId = Object.keys(pairMap).find(
                      (k) => pairMap[k] === rItem.id,
                    );
                    const assignedLeft = currentQuestion.pairs?.find(
                      (p) => p.id === assignedLeftId,
                    );

                    return (
                      <button
                        key={rItem.id}
                        type="button"
                        disabled={Boolean(existingAnswer) || !activeLeftPairId}
                        onClick={() => handleRightPairClick(rItem.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors min-h-[54px] ${
                          !existingAnswer && activeLeftPairId
                            ? 'cursor-pointer border-cyan-400/40 bg-[#0A1527] hover:border-cyan-300 hover:bg-cyan-400/10'
                            : 'border-slate-800 bg-[#09111E]'
                        }`}
                      >
                        <div className="text-sm text-slate-100">{rItem.rightText}</div>
                        {assignedLeft && !existingAnswer && (
                          <div className="mt-1 text-xs font-medium text-cyan-300">
                            Ligado a: {assignedLeft.leftText}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
        </div>

        {/* Immediate Feedback after confirming */}
        {existingAnswer && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
              existingAnswer.isCorrect
                ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-400/50 bg-amber-500/10 text-amber-200'
            }`}
          >
            {existingAnswer.isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
            )}
            <p className="font-medium">
              {existingAnswer.isCorrect
                ? currentQuestion.explanationCorrect
                : currentQuestion.explanationIncorrect}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          {!existingAnswer ? (
            <button
              type="button"
              disabled={!canVerify}
              onClick={handleVerifyAnswer}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer min-h-[44px]"
            >
              <span>Confirmar resposta</span>
            </button>
          ) : (
            <div className="text-xs text-slate-400">
              {allQuestionsAnswered
                ? 'Todas as perguntas deste questionário estão respondidas.'
                : 'Avança para a pergunta seguinte.'}
            </div>
          )}

          {existingAnswer && (
            <button
              type="button"
              onClick={handleNextOrFinish}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300 cursor-pointer min-h-[44px]"
            >
              <span>
                {allQuestionsAnswered
                  ? 'Concluir e ver avaliação'
                  : currentIndex < questions.length - 1
                    ? 'Próxima pergunta'
                    : 'Ir para pergunta por responder'}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
