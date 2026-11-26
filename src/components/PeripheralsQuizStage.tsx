import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Award, CheckCircle2, RotateCcw } from 'lucide-react';
import { PERIPHERAL_QUIZ_QUESTIONS } from '../data/peripherals';
import { PeripheralId, PeripheralQuizQuestion } from '../types/lab';
import { EvaluationModal } from './EvaluationModal';
import { PeripheralsBoard } from './PeripheralsBoard';

interface PeripheralsQuizStageProps {
  onBackToBoard: () => void;
  onExitToMenu: () => void;
}

interface ImmediateAnswerRecord {
  questionId: string;
  isCorrect: boolean;
  selectedOptionId?: string;
  selectedPeripheralId?: PeripheralId;
}

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PeripheralsQuizStage: React.FC<PeripheralsQuizStageProps> = ({
  onBackToBoard,
  onExitToMenu,
}) => {
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ImmediateAnswerRecord>>({});
  const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);

  const questions = PERIPHERAL_QUIZ_QUESTIONS;
  const currentQuestion: PeripheralQuizQuestion = questions[currentIndex] || questions[0];
  const existingAnswer = answers[currentQuestion.id];

  const shuffledOptionsMap = useMemo(() => {
    const map: Record<string, { id: string; label: string }[]> = {};
    questions.forEach((q) => {
      if (q.type === 'multiple_choice' && q.options) {
        map[q.id] = shuffleList(q.options);
      } else if (q.options) {
        map[q.id] = q.options;
      }
    });
    return map;
  }, [questions, attemptSeed]);

  const currentOptions = shuffledOptionsMap[currentQuestion.id] ?? currentQuestion.options ?? [];

  // Correção imediata ao selecionar uma opção de resposta
  const handleSelectOptionImmediate = (optionId: string) => {
    if (existingAnswer) return;
    const isCorrect = optionId === currentQuestion.correctOptionId;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        isCorrect,
        selectedOptionId: optionId,
      },
    }));
  };

  // Correção imediata ao clicar numa zona do quadro interativo
  const handleSelectBoardImmediate = (peripheralId: PeripheralId) => {
    if (existingAnswer) return;
    const isCorrect = peripheralId === currentQuestion.targetPeripheralId;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        isCorrect,
        selectedPeripheralId: peripheralId,
      },
    }));
  };

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;
  const incorrectCount = answeredCount - correctCount;
  const allAnswered = answeredCount === questions.length;
  const completionPercent = Math.round((answeredCount / questions.length) * 100);

  const handleNextOrFinish = () => {
    if (allAnswered) {
      setIsEvalModalOpen(true);
      return;
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    const firstUnanswered = questions.findIndex((q) => !answers[q.id]);
    if (firstUnanswered !== -1) {
      setCurrentIndex(firstUnanswered);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsEvalModalOpen(false);
    setAttemptSeed((s) => s + 1);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Questionário */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-50">
            Questionário — Conhece os Periféricos
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            Responde às 5 perguntas. Cada resposta é corrigida de imediato.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allAnswered && (
            <button
              type="button"
              onClick={() => setIsEvalModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer min-h-[40px]"
            >
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ver avaliação final</span>
            </button>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar questionário</span>
            </button>
          )}
        </div>
      </div>

      {/* Navegação por número de pergunta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="navigation" aria-label="Perguntas do questionário">
          {questions.map((q, idx) => {
            const ans = answers[q.id];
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
          {answeredCount}/{questions.length} respondidas · {correctCount} corretas
        </span>
      </div>

      {/* Cartão da pergunta ativa */}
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

        <div className="mt-6">
          {(currentQuestion.type === 'multiple_choice' ||
            currentQuestion.type === 'true_false') && (
            <div
              className={`grid gap-3 ${
                currentQuestion.type === 'true_false'
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-xl'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {currentOptions.map((opt) => {
                const isSelected = existingAnswer?.selectedOptionId === opt.id;
                const isRightOption = opt.id === currentQuestion.correctOptionId;
                const showCorrectHighlight = Boolean(existingAnswer) && isRightOption;
                const showWrongHighlight =
                  Boolean(existingAnswer) && !existingAnswer?.isCorrect && isSelected;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(existingAnswer)}
                    onClick={() => handleSelectOptionImmediate(opt.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors min-h-[56px] ${
                      existingAnswer ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      showCorrectHighlight
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : showWrongHighlight
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-[#09111E] text-slate-200 hover:border-cyan-400/60 hover:bg-cyan-400/5'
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

          {currentQuestion.type === 'board_click' && (
            <div className="space-y-3">
              <div className="max-w-3xl">
                <PeripheralsBoard
                  selectedId={existingAnswer?.selectedPeripheralId ?? null}
                  onSelectPeripheral={handleSelectBoardImmediate}
                  unlabeled={true}
                  correctHighlightId={
                    existingAnswer ? (currentQuestion.targetPeripheralId ?? null) : null
                  }
                  incorrectHighlightId={
                    existingAnswer && !existingAnswer.isCorrect
                      ? (existingAnswer.selectedPeripheralId ?? null)
                      : null
                  }
                  disabled={Boolean(existingAnswer)}
                />
              </div>
              {!existingAnswer && (
                <p className="text-xs text-slate-400">
                  Clica diretamente no periférico correto no quadro acima para confirmar a resposta.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Correção imediata */}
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

        {/* Rodapé de ações */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          <div className="text-xs text-slate-400">
            {!existingAnswer
              ? 'Seleciona uma opção para ver a correção imediata.'
              : allAnswered
                ? 'Todas as 5 perguntas foram respondidas.'
                : 'Avança para a pergunta seguinte.'}
          </div>

          {existingAnswer && (
            <button
              type="button"
              onClick={handleNextOrFinish}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300 cursor-pointer min-h-[44px]"
            >
              <span>
                {allAnswered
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

      <EvaluationModal
        isOpen={isEvalModalOpen}
        quizCorrectCount={correctCount}
        quizIncorrectCount={incorrectCount}
        quizTotalQuestions={questions.length}
        globalCompletionPercent={completionPercent}
        onRepeatChallenges={() => {
          setIsEvalModalOpen(false);
          onBackToBoard();
        }}
        onMainMenu={() => {
          setIsEvalModalOpen(false);
          onExitToMenu();
        }}
        onClose={() => setIsEvalModalOpen(false)}
      />
    </div>
  );
};
