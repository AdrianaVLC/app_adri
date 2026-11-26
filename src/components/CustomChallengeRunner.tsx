import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { COMPONENT_MAP } from '../data/computerComponents';
import {
  ComputerComponentId,
  CustomChallenge,
  CustomChallengeQuestion,
} from '../types/lab';
import { LEVEL_LABELS } from '../utils/customChallenges';
import { ComponentIllustration } from './ComponentIllustration';
import { ComputerDiagram } from './ComputerDiagram';
import { EvaluationModal } from './EvaluationModal';

interface CustomChallengeRunnerProps {
  challenge: CustomChallenge;
  onExit: () => void;
  exitLabel?: string;
}

interface RecordedAnswer {
  questionId: string;
  isCorrect: boolean;
  selectedOptionId?: string | null;
  selectedDiagramId?: ComputerComponentId | null;
  selectedBlankWord?: string | null;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const CustomChallengeRunner: React.FC<CustomChallengeRunnerProps> = ({
  challenge,
  onExit,
  exitLabel = 'Voltar',
}) => {
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, RecordedAnswer>>({});

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedDiagramId, setSelectedDiagramId] = useState<ComputerComponentId | null>(null);
  const [selectedBlankWord, setSelectedBlankWord] = useState<string | null>(null);
  const [showClue, setShowClue] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);

  const questions = challenge.questions;
  const currentQuestion: CustomChallengeQuestion = questions[currentIndex] || questions[0];
  const existingAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  // Baralha opções e bancos de palavras uma vez por tentativa
  const shuffledMap = useMemo(() => {
    const map: Record<string, { options: { id: string; label: string }[]; wordBank: string[] }> = {};
    questions.forEach((q) => {
      const options =
        q.type === 'multiple_choice' || q.type === 'image_choice'
          ? shuffleArray(q.options ?? [])
          : (q.options ?? []);
      const wordBank = q.wordBank ? shuffleArray(q.wordBank) : [];
      map[q.id] = { options, wordBank };
    });
    return map;
  }, [questions, attemptSeed]);

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setIsCompleted(false);
    setIsEvalModalOpen(false);
    setAttemptSeed((s) => s + 1);
  }, [challenge.id]);

  useEffect(() => {
    if (!currentQuestion) return;
    setShowClue(false);
    if (existingAnswer) {
      setSelectedOptionId(existingAnswer.selectedOptionId ?? null);
      setSelectedDiagramId(existingAnswer.selectedDiagramId ?? null);
      setSelectedBlankWord(existingAnswer.selectedBlankWord ?? null);
    } else {
      setSelectedOptionId(null);
      setSelectedDiagramId(null);
      setSelectedBlankWord(null);
    }
  }, [currentQuestion?.id, existingAnswer]);

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-6 text-center">
        <p className="text-sm text-slate-300">Este desafio não tem perguntas configuradas.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{exitLabel}</span>
        </button>
      </div>
    );
  }

  const currentShuffled = shuffledMap[currentQuestion.id] ?? {
    options: currentQuestion.options ?? [],
    wordBank: currentQuestion.wordBank ?? [],
  };

  const canVerify = (() => {
    if (existingAnswer) return false;
    switch (currentQuestion.type) {
      case 'multiple_choice':
      case 'image_choice':
      case 'true_false':
        return Boolean(selectedOptionId);
      case 'diagram_click':
        return Boolean(selectedDiagramId);
      case 'fill_blank':
        return Boolean(selectedBlankWord);
    }
  })();

  const handleVerify = () => {
    if (existingAnswer) return;
    let isCorrect = false;
    switch (currentQuestion.type) {
      case 'multiple_choice':
      case 'image_choice':
      case 'true_false':
        isCorrect = selectedOptionId === currentQuestion.correctOptionId;
        break;
      case 'diagram_click':
        isCorrect = selectedDiagramId === currentQuestion.targetComponentId;
        break;
      case 'fill_blank':
        isCorrect = selectedBlankWord === currentQuestion.correctWord;
        break;
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        isCorrect,
        selectedOptionId,
        selectedDiagramId,
        selectedBlankWord,
      },
    }));
  };

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;
  const incorrectCount = answeredCount - correctCount;
  const allAnswered = answeredCount === questions.length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsCompleted(false);
    setIsEvalModalOpen(false);
    setAttemptSeed((s) => s + 1);
  };

  const handleNextOrFinish = () => {
    if (allAnswered) {
      setIsCompleted(true);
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

  const targetComponent = COMPONENT_MAP[currentQuestion.targetComponentId];
  const defaultCorrectFeedback = `Correto! ${targetComponent.functionSummary}`;
  const defaultIncorrectFeedback = `Quase! O componente em causa é: ${targetComponent.name}.`;

  return (
    <div className="space-y-6">
      {/* Cabeçalho do desafio personalizado */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300">
            <span>Desafio personalizado</span>
            <span aria-hidden="true">·</span>
            <span>Nível {LEVEL_LABELS[challenge.level]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{questions.length} perguntas</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-50">{challenge.title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isCompleted && (
            <button
              type="button"
              onClick={() => setIsEvalModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer min-h-[40px]"
            >
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ver avaliação</span>
            </button>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{exitLabel}</span>
          </button>
        </div>
      </div>

      {/* Barra de progresso e navegação das perguntas */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300">
            Progresso do desafio ·{' '}
            <strong className="font-mono text-emerald-400 tabular-nums">
              {answeredCount}/{questions.length} respondidas
            </strong>
          </span>
          <span className="font-mono text-slate-400 tabular-nums">
            {correctCount} corretas · {progressPercent}%
          </span>
        </div>

        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="navigation" aria-label="Perguntas do desafio personalizado">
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
                      : 'border-slate-800 bg-[#09111E] text-slate-400 hover:border-slate-600'
                }`}
                aria-label={`Pergunta ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Área da pergunta ativa */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-cyan-300">
            Pergunta {currentIndex + 1} de {questions.length} · Nível {LEVEL_LABELS[challenge.level]}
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

        {currentQuestion.simpleContext && currentQuestion.simpleContext.trim() && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-[#09111E] p-4 text-sm text-slate-200">
            <span className="font-semibold text-cyan-300">Nota simples: </span>
            {currentQuestion.simpleContext}
          </div>
        )}

        {currentQuestion.clue && currentQuestion.clue.trim() && challenge.level !== 'aprofundamento' && (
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
                {currentQuestion.clue}
              </div>
            )}
          </div>
        )}

        {/* Corpo da pergunta consoante o tipo */}
        <div className="mt-6">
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
                const showCorrect = Boolean(existingAnswer) && isRightOption;
                const showWrong =
                  Boolean(existingAnswer) && !existingAnswer?.isCorrect && isSelected;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(existingAnswer)}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors min-h-[56px] ${
                      existingAnswer ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      showCorrect
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : showWrong
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : isSelected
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
          )}

          {currentQuestion.type === 'image_choice' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
              <div className="rounded-xl border border-slate-800 bg-[#080F1D] p-4 lg:col-span-5">
                <ComponentIllustration
                  componentId={currentQuestion.targetComponentId}
                  className="h-48 w-full"
                />
                <p className="mt-2 text-center text-xs text-slate-400">
                  Imagem do componente (sem identificação)
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                {currentShuffled.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isRightOption = opt.id === currentQuestion.correctOptionId;
                  const showCorrect = Boolean(existingAnswer) && isRightOption;
                  const showWrong =
                    Boolean(existingAnswer) && !existingAnswer?.isCorrect && isSelected;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(existingAnswer)}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-colors min-h-[54px] ${
                        existingAnswer ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        showCorrect
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                          : showWrong
                            ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                            : isSelected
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

          {currentQuestion.type === 'diagram_click' && (
            <div className="space-y-3">
              <ComputerDiagram
                selectedId={selectedDiagramId}
                onSelectComponent={(id) => {
                  if (!existingAnswer) setSelectedDiagramId(id);
                }}
                unlabeled={true}
                correctHighlightId={existingAnswer ? currentQuestion.targetComponentId : null}
                incorrectHighlightId={
                  existingAnswer && !existingAnswer.isCorrect ? selectedDiagramId : null
                }
                disabled={Boolean(existingAnswer)}
              />
              {!existingAnswer && (
                <p className="text-xs text-slate-400">
                  {selectedDiagramId
                    ? 'Peça selecionada no diagrama. Clica em «Confirmar resposta».'
                    : 'Clica diretamente na peça correta dentro da torre.'}
                </p>
              )}
            </div>
          )}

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
                    Boolean(existingAnswer) && !existingAnswer?.isCorrect && isPicked && !isRightWord;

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
        </div>

        {/* Feedback imediato */}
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
                ? currentQuestion.feedbackCorrect?.trim() || defaultCorrectFeedback
                : currentQuestion.feedbackIncorrect?.trim() || defaultIncorrectFeedback}
            </p>
          </div>
        )}

        {/* Rodapé de ações */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          {!existingAnswer ? (
            <button
              type="button"
              disabled={!canVerify}
              onClick={handleVerify}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer min-h-[44px]"
            >
              <span>Confirmar resposta</span>
            </button>
          ) : (
            <div className="text-xs text-slate-400">
              {allAnswered
                ? 'Todas as perguntas deste desafio foram respondidas.'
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
        globalCompletionPercent={progressPercent}
        onRepeatChallenges={handleRestart}
        onMainMenu={() => {
          setIsEvalModalOpen(false);
          onExit();
        }}
        onClose={() => setIsEvalModalOpen(false)}
      />
    </div>
  );
};
