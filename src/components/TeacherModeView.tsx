import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Edit3,
  GraduationCap,
  Minus,
  Play,
  Plus,
  Save,
  Trash2,
  Wand2,
} from 'lucide-react';
import { COMPONENT_MAP, COMPUTER_COMPONENTS } from '../data/computerComponents';
import {
  ComputerComponentId,
  CustomChallenge,
  CustomChallengeQuestion,
  CustomQuestionType,
  DifficultyLevel,
} from '../types/lab';
import {
  convertQuestionType,
  createBlankQuestion,
  createDefaultOptionsForComponent,
  createId,
  generateSuggestedQuestions,
  LEVEL_DESCRIPTIONS,
  LEVEL_LABELS,
  QUESTION_TYPE_LABELS,
  validateCustomChallenge,
} from '../utils/customChallenges';
import { CustomChallengeRunner } from './CustomChallengeRunner';

interface TeacherModeViewProps {
  customChallenges: CustomChallenge[];
  onSaveChallenges: (next: CustomChallenge[]) => void;
  onExitTeacherMode: () => void;
}

const MIN_QUESTIONS = 1;
const MAX_QUESTIONS = 20;
const PRESET_COUNTS = [3, 5, 8, 10];

export const TeacherModeView: React.FC<TeacherModeViewProps> = ({
  customChallenges,
  onSaveChallenges,
  onExitTeacherMode,
}) => {
  // Se o professor clicar em "Iniciar desafio" para testar/aplicar, abre o executor
  const [testingChallenge, setTestingChallenge] = useState<CustomChallenge | null>(null);

  // Estado do editor
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('Desafio Personalizado — Computador por Dentro');
  const [level, setLevel] = useState<DifficultyLevel>('base');
  const [questionCount, setQuestionCount] = useState<number>(4);
  const [questions, setQuestions] = useState<CustomChallengeQuestion[]>(() =>
    generateSuggestedQuestions('base', 4),
  );
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // Feedback do formulário e confirmação inline de eliminação
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (testingChallenge) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        <CustomChallengeRunner
          challenge={testingChallenge}
          onExit={() => setTestingChallenge(null)}
          exitLabel="Voltar ao Modo Professor"
        />
      </main>
    );
  }

  const clampCount = (n: number) => Math.max(MIN_QUESTIONS, Math.min(MAX_QUESTIONS, n));

  const handleChangeQuestionCount = (nextRaw: number) => {
    const nextCount = clampCount(nextRaw);
    setQuestionCount(nextCount);
    setFormError(null);
    setFormSuccess(null);

    setQuestions((prev) => {
      if (nextCount === prev.length) return prev;
      if (nextCount < prev.length) {
        return prev.slice(0, nextCount);
      }
      const additions: CustomChallengeQuestion[] = [];
      for (let i = prev.length; i < nextCount; i++) {
        additions.push(createBlankQuestion(i, level, 'multiple_choice'));
      }
      return [...prev, ...additions];
    });

    setActiveQuestionIndex((idx) => Math.min(idx, nextCount - 1));
  };

  const handleChangeLevel = (nextLevel: DifficultyLevel) => {
    setLevel(nextLevel);
    setFormError(null);
    setFormSuccess(null);
  };

  const handleGenerateSuggestions = () => {
    const suggested = generateSuggestedQuestions(level, questionCount);
    setQuestions(suggested);
    setActiveQuestionIndex(0);
    setFormError(null);
    setFormSuccess(
      `Foram preenchidas ${questionCount} perguntas sugeridas para o nível ${LEVEL_LABELS[level]}. Podes personalizá-las livremente antes de guardar.`,
    );
  };

  const handleResetEditor = () => {
    setEditingId(null);
    setTitle('Desafio Personalizado — Computador por Dentro');
    setLevel('base');
    setQuestionCount(4);
    setQuestions(generateSuggestedQuestions('base', 4));
    setActiveQuestionIndex(0);
    setFormError(null);
    setFormSuccess(null);
  };

  const updateActiveQuestion = (
    updater: (prev: CustomChallengeQuestion) => CustomChallengeQuestion,
  ) => {
    setFormError(null);
    setFormSuccess(null);
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === activeQuestionIndex ? updater(q) : q)),
    );
  };

  const activeQuestion = questions[activeQuestionIndex] || questions[0];

  const handleSaveChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const validation = validateCustomChallenge(title, questions);
    if (!validation.valid) {
      setFormError(validation.error || 'Verifica os campos do desafio.');
      if (typeof validation.invalidQuestionIndex === 'number') {
        setActiveQuestionIndex(validation.invalidQuestionIndex);
      }
      return;
    }

    const now = new Date().toISOString();
    const cleanedQuestions = questions.map((q) => ({
      ...q,
      prompt: q.prompt.trim(),
      simpleContext: q.simpleContext?.trim() || undefined,
      clue: level === 'aprofundamento' ? undefined : q.clue?.trim() || undefined,
      feedbackCorrect: q.feedbackCorrect?.trim() || undefined,
      feedbackIncorrect: q.feedbackIncorrect?.trim() || undefined,
    }));

    if (editingId) {
      const updated = customChallenges.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: title.trim(),
              level,
              questionCount: cleanedQuestions.length,
              questions: cleanedQuestions,
              updatedAt: now,
            }
          : item,
      );
      onSaveChallenges(updated);
      setFormSuccess(`Alterações guardadas em «${title.trim()}».`);
      setEditingId(null);
    } else {
      const created: CustomChallenge = {
        id: createId('desafio'),
        title: title.trim(),
        level,
        questionCount: cleanedQuestions.length,
        questions: cleanedQuestions,
        createdAt: now,
        updatedAt: now,
      };
      onSaveChallenges([created, ...customChallenges]);
      setFormSuccess(
        `Desafio «${created.title}» criado com ${created.questionCount} perguntas (Nível ${LEVEL_LABELS[created.level]}).`,
      );
    }
  };

  const handleLoadForEdit = (item: CustomChallenge) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLevel(item.level);
    setQuestionCount(item.questions.length);
    setQuestions(item.questions.map((q) => ({ ...q })));
    setActiveQuestionIndex(0);
    setFormError(null);
    setFormSuccess(null);
  };

  const handleDuplicate = (item: CustomChallenge) => {
    const now = new Date().toISOString();
    const copy: CustomChallenge = {
      ...item,
      id: createId('desafio'),
      title: `${item.title} (Cópia)`,
      questions: item.questions.map((q) => ({ ...q, id: createId('q') })),
      createdAt: now,
      updatedAt: now,
    };
    onSaveChallenges([copy, ...customChallenges]);
    setFormSuccess(`Desafio duplicado como «${copy.title}».`);
  };

  const handleDelete = (id: string) => {
    onSaveChallenges(customChallenges.filter((item) => item.id !== id));
    if (editingId === id) {
      handleResetEditor();
    }
    setConfirmDeleteId(null);
  };

  const isQuestionValid = (q: CustomChallengeQuestion) => {
    if (!q.prompt.trim()) return false;
    if (q.type === 'multiple_choice' || q.type === 'image_choice') {
      const opts = q.options ?? [];
      return opts.length >= 2 && opts.every((o) => o.label.trim().length > 0);
    }
    if (q.type === 'fill_blank') {
      return Boolean(q.correctWord?.trim()) && Boolean(q.sentenceBefore?.trim() || q.sentenceAfter?.trim());
    }
    return true;
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Cabeçalho do Modo Professor */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Estação 01 · Por Dentro do Computador</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Modo Professor — Desafios Personalizados
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Define o número de perguntas e o grau de dificuldade para criar desafios adaptados à tua turma. Os desafios guardados ficam disponíveis para iniciar de imediato ou na etapa de Desafios.
          </p>
        </div>

        <button
          type="button"
          onClick={onExitTeacherMode}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#09111E] px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/60 hover:text-cyan-300 cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Voltar ao modo aluno</span>
        </button>
      </div>

      {/* Layout principal em 2 colunas: Editor à esquerda, Lista guardada à direita */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Coluna Esquerda: Criador / Editor de Desafio Personalizado */}
        <form
          onSubmit={handleSaveChallenge}
          className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 space-y-6 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {editingId ? 'Editar desafio personalizado' : 'Criar novo desafio personalizado'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Configura os parâmetros gerais e personaliza cada pergunta.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateSuggestions}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 cursor-pointer min-h-[40px]"
              >
                <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Gerar perguntas sugeridas</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleResetEditor}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer min-h-[40px]"
                >
                  <span>Cancelar edição</span>
                </button>
              )}
            </div>
          </div>

          {/* 1. Título do Desafio */}
          <div>
            <label htmlFor="custom-challenge-title" className="block text-sm font-semibold text-slate-200">
              Título do desafio
            </label>
            <input
              id="custom-challenge-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setFormError(null);
                setFormSuccess(null);
              }}
              placeholder="Ex.: Revisão 5.º B — Hardware Interno"
              className="mt-2 w-full rounded-xl border border-slate-800 bg-[#09111E] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none min-h-[44px]"
            />
          </div>

          {/* 2. Grau de dificuldade e Número de perguntas */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Grau de dificuldade */}
            <div className="md:col-span-7">
              <span className="block text-sm font-semibold text-slate-200">
                Grau de dificuldade
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(['apoio', 'base', 'aprofundamento'] as DifficultyLevel[]).map((lvl) => {
                  const isActive = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleChangeLevel(lvl)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors cursor-pointer min-h-[44px] ${
                        isActive
                          ? 'border-cyan-400 bg-cyan-400/15 text-slate-50'
                          : 'border-slate-800 bg-[#09111E] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className={`text-xs font-bold ${isActive ? 'text-cyan-300' : 'text-slate-100'}`}>
                        {LEVEL_LABELS[lvl]}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-slate-400">
                        {LEVEL_DESCRIPTIONS[lvl]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Número de perguntas */}
            <div className="md:col-span-5">
              <label htmlFor="question-count-input" className="block text-sm font-semibold text-slate-200">
                Número de perguntas (1 a {MAX_QUESTIONS})
              </label>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleChangeQuestionCount(questionCount - 1)}
                  disabled={questionCount <= MIN_QUESTIONS}
                  aria-label="Diminuir número de perguntas"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-[#09111E] text-slate-200 hover:border-cyan-400/60 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>

                <input
                  id="question-count-input"
                  type="number"
                  min={MIN_QUESTIONS}
                  max={MAX_QUESTIONS}
                  value={questionCount}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) {
                      handleChangeQuestionCount(parsed);
                    }
                  }}
                  className="h-11 w-full rounded-xl border border-slate-800 bg-[#09111E] px-3 text-center font-mono text-base font-bold text-cyan-300 tabular-nums focus:border-cyan-400 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => handleChangeQuestionCount(questionCount + 1)}
                  disabled={questionCount >= MAX_QUESTIONS}
                  aria-label="Aumentar número de perguntas"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-[#09111E] text-slate-200 hover:border-cyan-400/60 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {PRESET_COUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleChangeQuestionCount(preset)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                      questionCount === preset
                        ? 'border-cyan-400 bg-cyan-400/15 text-cyan-300'
                        : 'border-slate-800 bg-[#09111E] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {preset} perguntas
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Seletor de perguntas (1..N) */}
          <div className="border-t border-slate-800/80 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-100">
                Editor de perguntas ({questions.length} no total)
              </h3>
              <span className="text-xs text-slate-400">
                Seleciona um número para editar a respetiva pergunta
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {questions.map((q, idx) => {
                const isActive = idx === activeQuestionIndex;
                const valid = isQuestionValid(q);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQuestionIndex(idx)}
                    className={`h-10 min-w-[42px] rounded-lg border px-2.5 font-mono text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      isActive
                        ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200'
                        : valid
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400'
                    }`}
                  >
                    P{idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Editor da pergunta selecionada */}
            {activeQuestion && (
              <div className="rounded-xl border border-slate-800 bg-[#09111E] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-300">
                    Pergunta {activeQuestionIndex + 1} de {questions.length}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeQuestionIndex === 0}
                      onClick={() => setActiveQuestionIndex((i) => Math.max(0, i - 1))}
                      className="rounded-lg border border-slate-800 bg-[#0D1627] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 disabled:opacity-40 cursor-pointer"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={activeQuestionIndex >= questions.length - 1}
                      onClick={() =>
                        setActiveQuestionIndex((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="rounded-lg border border-slate-800 bg-[#0D1627] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 disabled:opacity-40 cursor-pointer"
                    >
                      Seguinte
                    </button>
                  </div>
                </div>

                {/* Tipo de pergunta e Componente associado */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="q-type-select"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      Tipo de pergunta
                    </label>
                    <select
                      id="q-type-select"
                      value={activeQuestion.type}
                      onChange={(e) => {
                        const nextType = e.target.value as CustomQuestionType;
                        updateActiveQuestion((prev) =>
                          convertQuestionType(prev, nextType, level),
                        );
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none min-h-[44px]"
                    >
                      {(Object.keys(QUESTION_TYPE_LABELS) as CustomQuestionType[]).map((qt) => (
                        <option key={qt} value={qt}>
                          {QUESTION_TYPE_LABELS[qt]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="q-component-select"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      {activeQuestion.type === 'diagram_click' || activeQuestion.type === 'image_choice'
                        ? 'Componente correto (alvo)'
                        : 'Componente relacionado'}
                    </label>
                    <select
                      id="q-component-select"
                      value={activeQuestion.targetComponentId}
                      onChange={(e) => {
                        const nextCompId = e.target.value as ComputerComponentId;
                        updateActiveQuestion((prev) => {
                          if (prev.type === 'image_choice') {
                            return {
                              ...prev,
                              targetComponentId: nextCompId,
                              options: createDefaultOptionsForComponent(nextCompId),
                              correctOptionId: nextCompId,
                            };
                          }
                          return {
                            ...prev,
                            targetComponentId: nextCompId,
                          };
                        });
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none min-h-[44px]"
                    >
                      {COMPUTER_COMPONENTS.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                          {comp.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Enunciado */}
                <div>
                  <label htmlFor="q-prompt-input" className="block text-xs font-semibold text-slate-300">
                    Enunciado da pergunta
                  </label>
                  <textarea
                    id="q-prompt-input"
                    rows={2}
                    value={activeQuestion.prompt}
                    onChange={(e) =>
                      updateActiveQuestion((prev) => ({ ...prev, prompt: e.target.value }))
                    }
                    placeholder="Escreve a pergunta que o aluno vai responder..."
                    className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* Campos específicos para Escolha múltipla e Identificação pela imagem */}
                {(activeQuestion.type === 'multiple_choice' ||
                  activeQuestion.type === 'image_choice') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">
                        Opções de resposta (seleciona a correta)
                      </span>
                      {activeQuestion.type === 'image_choice' && (
                        <span className="text-slate-400">
                          Imagem mostrada: {COMPONENT_MAP[activeQuestion.targetComponentId].shortName} (sem legenda)
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(activeQuestion.options ?? []).map((opt, oIdx) => {
                        const isCorrectOpt = activeQuestion.correctOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className={`flex items-center gap-2 rounded-xl border p-2 ${
                              isCorrectOpt
                                ? 'border-emerald-400/60 bg-emerald-500/10'
                                : 'border-slate-800 bg-[#0D1627]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveQuestion((prev) => ({
                                  ...prev,
                                  correctOptionId: opt.id,
                                }))
                              }
                              aria-label={`Marcar opção ${oIdx + 1} como correta`}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold cursor-pointer shrink-0 ${
                                isCorrectOpt
                                  ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                              }`}
                            >
                              {isCorrectOpt ? '✓' : oIdx + 1}
                            </button>
                            <input
                              type="text"
                              value={opt.label}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateActiveQuestion((prev) => ({
                                  ...prev,
                                  options: (prev.options ?? []).map((item) =>
                                    item.id === opt.id ? { ...item, label: val } : item,
                                  ),
                                }));
                              }}
                              placeholder={`Opção ${oIdx + 1}`}
                              className="w-full bg-transparent px-1 py-1 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Campos específicos para Verdadeiro ou falso */}
                {activeQuestion.type === 'true_false' && (
                  <div>
                    <span className="block text-xs font-semibold text-slate-300">
                      Resposta correta
                    </span>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {[
                        { id: 'true', label: 'Verdadeiro' },
                        { id: 'false', label: 'Falso' },
                      ].map((tf) => {
                        const isPicked = activeQuestion.correctOptionId === tf.id;
                        return (
                          <button
                            key={tf.id}
                            type="button"
                            onClick={() =>
                              updateActiveQuestion((prev) => ({
                                ...prev,
                                correctOptionId: tf.id,
                              }))
                            }
                            className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
                              isPicked
                                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                                : 'border-slate-800 bg-[#0D1627] text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {tf.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Campos específicos para Identificação no diagrama */}
                {activeQuestion.type === 'diagram_click' && (
                  <div className="rounded-xl border border-slate-800 bg-[#0D1627] p-3.5 text-xs text-slate-300">
                    O aluno verá o diagrama completo do interior do computador sem legendas e terá de clicar em{' '}
                    <strong className="text-cyan-300">
                      {COMPONENT_MAP[activeQuestion.targetComponentId].name}
                    </strong>
                    .
                  </div>
                )}

                {/* Campos específicos para Preenchimento de espaços */}
                {activeQuestion.type === 'fill_blank' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300">
                          Texto antes do espaço
                        </label>
                        <input
                          type="text"
                          value={activeQuestion.sentenceBefore ?? ''}
                          onChange={(e) =>
                            updateActiveQuestion((prev) => ({
                              ...prev,
                              sentenceBefore: e.target.value,
                            }))
                          }
                          placeholder="Ex.: O cérebro do PC é o "
                          className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-emerald-300">
                          Palavra correta (no espaço)
                        </label>
                        <input
                          type="text"
                          value={activeQuestion.correctWord ?? ''}
                          onChange={(e) => {
                            const nextCorrect = e.target.value;
                            updateActiveQuestion((prev) => {
                              const prevDistractors = (prev.wordBank ?? []).filter(
                                (w) => w !== prev.correctWord,
                              );
                              return {
                                ...prev,
                                correctWord: nextCorrect,
                                wordBank: [nextCorrect, ...prevDistractors.slice(0, 3)],
                              };
                            });
                          }}
                          placeholder="Ex.: Processador"
                          className="mt-1.5 w-full rounded-xl border border-emerald-500/50 bg-[#0D1627] px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none min-h-[42px]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300">
                          Texto depois do espaço
                        </label>
                        <input
                          type="text"
                          value={activeQuestion.sentenceAfter ?? ''}
                          onChange={(e) =>
                            updateActiveQuestion((prev) => ({
                              ...prev,
                              sentenceAfter: e.target.value,
                            }))
                          }
                          placeholder="Ex.: ."
                          className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Outras palavras do banco de opções (separadas por vírgula)
                      </label>
                      <input
                        type="text"
                        value={(activeQuestion.wordBank ?? [])
                          .filter((w) => w !== activeQuestion.correctWord)
                          .join(', ')}
                        onChange={(e) => {
                          const distractors = e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          updateActiveQuestion((prev) => ({
                            ...prev,
                            wordBank: [
                              ...(prev.correctWord ? [prev.correctWord] : []),
                              ...distractors,
                            ],
                          }));
                        }}
                        placeholder="Memória RAM, Disco SSD, Fonte de Alimentação"
                        className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                      />
                    </div>
                  </div>
                )}

                {/* Nota simples e Pista (para Apoio / Base) */}
                {level !== 'aprofundamento' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Nota simples (opcional)
                      </label>
                      <input
                        type="text"
                        value={activeQuestion.simpleContext ?? ''}
                        onChange={(e) =>
                          updateActiveQuestion((prev) => ({
                            ...prev,
                            simpleContext: e.target.value,
                          }))
                        }
                        placeholder="Pequena ajuda apresentada ao aluno..."
                        className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Pista opcional (botão «Ver pista»)
                      </label>
                      <input
                        type="text"
                        value={activeQuestion.clue ?? ''}
                        onChange={(e) =>
                          updateActiveQuestion((prev) => ({ ...prev, clue: e.target.value }))
                        }
                        placeholder="Pista discreta caso o aluno peça ajuda..."
                        className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                      />
                    </div>
                  </div>
                )}

                {/* Mensagens de feedback opcionais */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Feedback se acertar (opcional)
                    </label>
                    <input
                      type="text"
                      value={activeQuestion.feedbackCorrect ?? ''}
                      onChange={(e) =>
                        updateActiveQuestion((prev) => ({
                          ...prev,
                          feedbackCorrect: e.target.value,
                        }))
                      }
                      placeholder="Explicação automática se ficar vazio"
                      className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Feedback se errar (opcional)
                    </label>
                    <input
                      type="text"
                      value={activeQuestion.feedbackIncorrect ?? ''}
                      onChange={(e) =>
                        updateActiveQuestion((prev) => ({
                          ...prev,
                          feedbackIncorrect: e.target.value,
                        }))
                      }
                      placeholder="Explicação automática se ficar vazio"
                      className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#0D1627] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none min-h-[42px]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Alertas de erro ou sucesso */}
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-400/50 bg-amber-500/10 p-3.5 text-sm text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-3.5 text-sm text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{formSuccess}</span>
            </div>
          )}

          {/* Botão guardar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
            <span className="text-xs text-slate-400">
              {questionCount} {questionCount === 1 ? 'pergunta' : 'perguntas'} · Nível {LEVEL_LABELS[level]}
            </span>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer min-h-[44px]"
            >
              <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{editingId ? 'Guardar alterações' : 'Guardar desafio personalizado'}</span>
            </button>
          </div>
        </form>

        {/* Coluna Direita: Lista de Desafios Personalizados Criados */}
        <aside className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 space-y-4 lg:col-span-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Desafios criados
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Testa de imediato ou disponibiliza aos alunos.
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-cyan-300 tabular-nums">
              {customChallenges.length}
            </span>
          </div>

          {customChallenges.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#09111E] p-6 text-center">
              <p className="text-sm font-semibold text-slate-200">
                Ainda não criaste desafios personalizados
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Define o número de perguntas e o grau de dificuldade no formulário ao lado e clica em «Guardar desafio personalizado».
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {customChallenges.map((item) => {
                const isDeleting = confirmDeleteId === item.id;
                const isEditingThis = editingId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      isEditingThis
                        ? 'border-cyan-400 bg-cyan-400/5'
                        : 'border-slate-800 bg-[#09111E]'
                    }`}
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>Nível {LEVEL_LABELS[item.level]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {item.questions.length}{' '}
                          {item.questions.length === 1 ? 'pergunta' : 'perguntas'}
                        </span>
                      </div>
                    </div>

                    {isDeleting ? (
                      <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 space-y-2">
                        <p className="text-xs font-medium text-amber-200">
                          Eliminar este desafio personalizado?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 bg-[#0D1627] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTestingChallenge(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300 cursor-pointer min-h-[36px]"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Iniciar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleLoadForEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0D1627] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 cursor-pointer min-h-[36px]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDuplicate(item)}
                          aria-label={`Duplicar ${item.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0D1627] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer min-h-[36px]"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Eliminar ${item.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0D1627] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-400/60 hover:text-amber-300 cursor-pointer min-h-[36px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
};
