import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Compass, GraduationCap, Layers } from 'lucide-react';
import { CHALLENGES } from '../data/challenges';
import { QUIZZES } from '../data/quizzes';
import {
  ActivityPhase,
  ComputerComponentId,
  CustomChallenge,
  DifficultyLevel,
  QuizAnswerRecord,
} from '../types/lab';
import { ChallengesStage } from './ChallengesStage';
import { EvaluationModal } from './EvaluationModal';
import { ExplorationStage } from './ExplorationStage';
import { ProgressPanel } from './ProgressPanel';
import { QuizStage } from './QuizStage';

interface StationWorkspaceProps {
  selectedLevel: DifficultyLevel;
  onSelectLevel: (level: DifficultyLevel) => void;
  onExitToMenu: () => void;
  onOpenTeacherMode: () => void;
  customChallenges: CustomChallenge[];
}

export const StationWorkspace: React.FC<StationWorkspaceProps> = ({
  selectedLevel,
  onSelectLevel,
  onExitToMenu,
  onOpenTeacherMode,
  customChallenges,
}) => {
  const [activePhase, setActivePhase] = useState<ActivityPhase>('exploracao');
  const [selectedExploreComponentId, setSelectedExploreComponentId] =
    useState<ComputerComponentId | null>(null);

  // Automatic tracking of explored and identified components
  const [exploredIds, setExploredIds] = useState<ComputerComponentId[]>([]);
  const [identifiedIds, setIdentifiedIds] = useState<ComputerComponentId[]>([]);

  // Challenge progress across all 3 levels (12 total)
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([]);
  const [challengeCorrectCount, setChallengeCorrectCount] = useState(0);
  const [challengeIncorrectCount, setChallengeIncorrectCount] = useState(0);

  // Quiz progress per level (10 questions each)
  const [quizAnswersByLevel, setQuizAnswersByLevel] = useState<
    Record<DifficultyLevel, Record<string, QuizAnswerRecord>>
  >({
    apoio: {},
    base: {},
    aprofundamento: {},
  });
  const [quizCompletedByLevel, setQuizCompletedByLevel] = useState<
    Record<DifficultyLevel, boolean>
  >({
    apoio: false,
    base: false,
    aprofundamento: false,
  });

  const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);

  const handleSelectExploreComponent = (id: ComputerComponentId) => {
    setSelectedExploreComponentId(id);
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRecordChallengeResult = (
    challengeId: string,
    isCorrect: boolean,
    targetComponentId: ComputerComponentId,
  ) => {
    if (isCorrect) {
      setChallengeCorrectCount((c) => c + 1);
      setCompletedChallengeIds((prev) =>
        prev.includes(challengeId) ? prev : [...prev, challengeId],
      );

      // Register identified component(s)
      const challengeObj = CHALLENGES.find((c) => c.id === challengeId);
      const newlyIdentified: ComputerComponentId[] = challengeObj?.pairs
        ? challengeObj.pairs.map((p) => p.componentId)
        : [targetComponentId];

      setIdentifiedIds((prev) => {
        const merged = new Set(prev);
        newlyIdentified.forEach((cid) => merged.add(cid));
        return Array.from(merged);
      });
    } else {
      setChallengeIncorrectCount((c) => c + 1);
    }
  };

  const handleRecordQuizAnswer = (
    answer: QuizAnswerRecord,
    targetComponentId?: ComputerComponentId,
  ) => {
    setQuizAnswersByLevel((prev) => ({
      ...prev,
      [selectedLevel]: {
        ...prev[selectedLevel],
        [answer.questionId]: answer,
      },
    }));

    if (answer.isCorrect) {
      const qObj = QUIZZES.find((q) => q.id === answer.questionId);
      const newlyIdentified: ComputerComponentId[] = [];
      if (targetComponentId) newlyIdentified.push(targetComponentId);
      if (qObj?.pairs) {
        qObj.pairs.forEach((p) => {
          if (p.componentId) newlyIdentified.push(p.componentId);
        });
      }
      if (newlyIdentified.length > 0) {
        setIdentifiedIds((prev) => {
          const merged = new Set(prev);
          newlyIdentified.forEach((cid) => merged.add(cid));
          return Array.from(merged);
        });
      }
    }
  };

  const currentLevelQuizQuestions = useMemo(
    () => QUIZZES.filter((q) => q.level === selectedLevel),
    [selectedLevel],
  );
  const currentLevelQuizAnswers = quizAnswersByLevel[selectedLevel];
  const quizAnsweredCount = Object.keys(currentLevelQuizAnswers).length;
  const quizCorrectCount = Object.values(currentLevelQuizAnswers).filter(
    (a) => a.isCorrect,
  ).length;
  const quizIncorrectCount = quizAnsweredCount - quizCorrectCount;
  const isCurrentQuizCompleted = quizCompletedByLevel[selectedLevel];

  // Aggregate correct & incorrect answers across Challenges + Current Quiz (plus other answered quizzes)
  const allQuizCorrect = Object.values(quizAnswersByLevel).reduce(
    (sum, rec) => sum + Object.values(rec).filter((a) => a.isCorrect).length,
    0,
  );
  const allQuizIncorrect = Object.values(quizAnswersByLevel).reduce(
    (sum, rec) => sum + Object.values(rec).filter((a) => !a.isCorrect).length,
    0,
  );

  const totalCorrectAnswers = challengeCorrectCount + allQuizCorrect;
  const totalIncorrectAnswers = challengeIncorrectCount + allQuizIncorrect;

  const levelChallenges = CHALLENGES.filter((c) => c.level === selectedLevel);
  const levelCompletedChallenges = levelChallenges.filter((c) =>
    completedChallengeIds.includes(c.id),
  ).length;

  // Global completion percent (matching ProgressPanel)
  const totalTrackableSteps =
    7 + CHALLENGES.length + currentLevelQuizQuestions.length;
  const completedSteps =
    exploredIds.length + completedChallengeIds.length + quizAnsweredCount;
  const globalCompletionPercent = Math.round(
    (completedSteps / totalTrackableSteps) * 100,
  );

  const handleFinishQuiz = () => {
    if (quizAnsweredCount < currentLevelQuizQuestions.length) return;
    setQuizCompletedByLevel((prev) => ({ ...prev, [selectedLevel]: true }));
    setIsEvalModalOpen(true);
  };

  const handleRestartQuiz = () => {
    setQuizAnswersByLevel((prev) => ({
      ...prev,
      [selectedLevel]: {},
    }));
    setQuizCompletedByLevel((prev) => ({
      ...prev,
      [selectedLevel]: false,
    }));
  };

  const handleRepeatChallengesFromModal = () => {
    setIsEvalModalOpen(false);
    // Reset current level challenges & quiz so student can replay and improve
    const currentLevelChallengeIds = new Set(levelChallenges.map((c) => c.id));
    setCompletedChallengeIds((prev) =>
      prev.filter((id) => !currentLevelChallengeIds.has(id)),
    );
    handleRestartQuiz();
    setActivePhase('desafios');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Station Header & Phase Tabs */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            Estação 01 · 5.º e 6.º anos
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Por Dentro do Computador
          </h1>
        </div>

        {/* 3-Stage Segmented Tabs + Modo Professor */}
        <div className="flex flex-wrap items-center gap-2.5">
          <nav
            aria-label="Etapas da estação"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1627] p-1.5"
          >
            <button
              type="button"
              onClick={() => setActivePhase('exploracao')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
                activePhase === 'exploracao'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>1. Exploração</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePhase('desafios')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
                activePhase === 'desafios'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>2. Desafios</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePhase('questionario')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${
                activePhase === 'questionario'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>3. Questionário</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={onOpenTeacherMode}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0D1627] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-cyan-300 cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
          >
            <GraduationCap className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
            <span>Modo Professor</span>
          </button>
        </div>
      </div>

      {/* Permanent Visual Progress Panel */}
      <ProgressPanel
        exploredIds={exploredIds}
        identifiedIds={identifiedIds}
        completedChallengeIds={completedChallengeIds}
        totalChallenges={CHALLENGES.length}
        levelCompletedChallenges={levelCompletedChallenges}
        levelTotalChallenges={levelChallenges.length}
        selectedLevel={selectedLevel}
        quizAnsweredCount={quizAnsweredCount}
        quizTotalQuestions={currentLevelQuizQuestions.length}
        quizCompleted={isCurrentQuizCompleted}
        totalCorrectAnswers={totalCorrectAnswers}
        totalIncorrectAnswers={totalIncorrectAnswers}
        activePhase={activePhase}
      />

      {/* Active Phase Content */}
      {activePhase === 'exploracao' && (
        <ExplorationStage
          selectedComponentId={selectedExploreComponentId}
          exploredIds={exploredIds}
          onSelectComponent={handleSelectExploreComponent}
          onGoToChallenges={() => setActivePhase('desafios')}
        />
      )}

      {activePhase === 'desafios' && (
        <ChallengesStage
          selectedLevel={selectedLevel}
          onSelectLevel={onSelectLevel}
          completedChallengeIds={completedChallengeIds}
          onRecordChallengeResult={handleRecordChallengeResult}
          onGoToQuiz={() => setActivePhase('questionario')}
          customChallenges={customChallenges}
        />
      )}

      {activePhase === 'questionario' && (
        <QuizStage
          selectedLevel={selectedLevel}
          quizAnswers={currentLevelQuizAnswers}
          quizCompleted={isCurrentQuizCompleted}
          onRecordQuizAnswer={handleRecordQuizAnswer}
          onFinishQuiz={handleFinishQuiz}
          onOpenEvaluationModal={() => setIsEvalModalOpen(true)}
          onRestartQuiz={handleRestartQuiz}
        />
      )}

      {/* Final Evaluation Pop-Up Modal */}
      <EvaluationModal
        isOpen={isEvalModalOpen}
        quizCorrectCount={quizCorrectCount}
        quizIncorrectCount={quizIncorrectCount}
        quizTotalQuestions={currentLevelQuizQuestions.length}
        globalCompletionPercent={globalCompletionPercent}
        onRepeatChallenges={handleRepeatChallengesFromModal}
        onMainMenu={() => {
          setIsEvalModalOpen(false);
          onExitToMenu();
        }}
        onClose={() => setIsEvalModalOpen(false)}
      />
    </main>
  );
};
