import React, { useEffect, useState } from 'react';
import { Home, RotateCcw, Star, X } from 'lucide-react';
import { StarEvaluation } from '../types/lab';

interface EvaluationModalProps {
  isOpen: boolean;
  quizCorrectCount: number;
  quizIncorrectCount: number;
  quizTotalQuestions: number;
  globalCompletionPercent: number;
  onRepeatChallenges: () => void;
  onMainMenu: () => void;
  onClose: () => void;
}

export function calculateStarEvaluation(
  correctCount: number,
  totalQuestions: number,
): StarEvaluation {
  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  if (percentage <= 25) {
    return { stars: 1, message: 'Continua a explorar!', percentage };
  }
  if (percentage <= 50) {
    return { stars: 2, message: 'Bom começo!', percentage };
  }
  if (percentage <= 60) {
    return { stars: 3, message: 'Bom trabalho!', percentage };
  }
  if (percentage <= 80) {
    return { stars: 4, message: 'Muito bom!', percentage };
  }
  return {
    stars: 5,
    message: 'Excelente! És um especialista em informática!',
    percentage,
  };
}

export const EvaluationModal: React.FC<EvaluationModalProps> = ({
  isOpen,
  quizCorrectCount,
  quizIncorrectCount,
  quizTotalQuestions,
  globalCompletionPercent,
  onRepeatChallenges,
  onMainMenu,
  onClose,
}) => {
  const evaluation = calculateStarEvaluation(quizCorrectCount, quizTotalQuestions);
  const [revealedStars, setRevealedStars] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setRevealedStars(0);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRevealedStars(evaluation.stars);
      return;
    }

    setRevealedStars(0);
    const timers: number[] = [];

    for (let i = 1; i <= evaluation.stars; i++) {
      const timer = window.setTimeout(() => {
        setRevealedStars(i);
      }, i * 500);
      timers.push(timer);
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isOpen, evaluation.stars]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040811]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eval-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#0B1424] p-6 shadow-[0_0_40px_rgba(0,229,255,0.14)]">
        {/* Close icon top-right */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de avaliação"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="text-center">
          <p className="text-xs font-semibold tracking-wide text-cyan-300">
            Avaliação do Questionário
          </p>
          <h2 id="eval-modal-title" className="mt-1 text-2xl font-bold text-slate-50">
            Resultado Final
          </h2>

          {/* 5-Star Sequential Electric Cyan Rating */}
          <div
            className="mt-5 flex items-center justify-center gap-2.5"
            aria-label={`Classificação: ${evaluation.stars} de 5 estrelas`}
          >
            {[1, 2, 3, 4, 5].map((starNum) => {
              const isEarned = starNum <= evaluation.stars;
              const isRevealed = isEarned && starNum <= revealedStars;

              return (
                <div key={starNum} className="flex h-11 w-11 items-center justify-center">
                  <Star
                    className={`h-9 w-9 transition-colors duration-200 ${
                      isRevealed
                        ? 'animate-star-earn text-[#00E5FF] fill-[#00E5FF]'
                        : 'text-slate-700 fill-slate-900/70'
                    }`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-base font-bold text-cyan-300">
            {evaluation.message}
          </p>
        </div>

        {/* Quiz Score Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-xl border border-slate-800 bg-[#080F1D] p-3.5 text-center">
          <div>
            <div className="text-[11px] text-slate-400">Corretas</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-emerald-400 tabular-nums">
              {quizCorrectCount}
            </div>
          </div>
          <div className="border-x border-slate-800">
            <div className="text-[11px] text-slate-400">Incorretas</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-amber-400 tabular-nums">
              {quizIncorrectCount}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Sucesso</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300 tabular-nums">
              {evaluation.percentage}%
            </div>
          </div>
        </div>

        {/* Separated Global Activity Completion Indicator */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#080F1D]/70 px-4 py-2.5 text-xs">
          <span className="text-slate-300">Conclusão global da atividade</span>
          <span className="font-mono font-bold text-emerald-400 tabular-nums">
            {globalCompletionPercent}%
          </span>
        </div>

        {/* Three Required Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRepeatChallenges}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Repetir desafios</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onMainMenu}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[44px]"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Menu principal</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 cursor-pointer min-h-[44px]"
            >
              <span>Fechar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
