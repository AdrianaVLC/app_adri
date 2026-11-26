import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  FileText,
  HelpCircle,
  Info,
  Layers,
  Printer,
  RefreshCw,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';

interface BinaryDecimalStationWorkspaceProps {
  onExitToMenu: () => void;
}

type StationTab = 'treino' | 'verificar' | 'teoria';
type Difficulty = 'facil' | 'medio' | 'avancado';

interface TrainingExercise {
  binary: string;
  decimal: number;
  bits: number;
  type?: 'binToDec' | 'decToBin';
}

export const BinaryDecimalStationWorkspace: React.FC<BinaryDecimalStationWorkspaceProps> = ({
  onExitToMenu,
}) => {
  const [activeTab, setActiveTab] = useState<StationTab>('treino');
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');

  // Training state
  const [exercise, setExercise] = useState<TrainingExercise>(() => generateExercise('facil'));
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [stats, setStats] = useState({ total: 0, correct: 0, streak: 0 });
  const [showStepModal, setShowStepModal] = useState<boolean>(false);
  const [showWorksheetModal, setShowWorksheetModal] = useState<boolean>(false);
  const [worksheetExercises, setWorksheetExercises] = useState<TrainingExercise[]>([]);

  const handleOpenWorksheet = () => {
    const list: TrainingExercise[] = [];
    for (let i = 0; i < 5; i++) {
      const ex = generateExercise(difficulty);
      list.push({ ...ex, type: 'binToDec' });
    }
    for (let i = 0; i < 5; i++) {
      const ex = generateExercise(difficulty);
      list.push({ ...ex, type: 'decToBin' });
    }
    list.sort(() => Math.random() - 0.5);
    setWorksheetExercises(list);
    setShowWorksheetModal(true);
  };

  const handleDownloadWordDoc = () => {
    let exercises = worksheetExercises;
    if (exercises.length !== 10) {
      const list: TrainingExercise[] = [];
      for (let i = 0; i < 5; i++) {
        const ex = generateExercise(difficulty);
        list.push({ ...ex, type: 'binToDec' });
      }
      for (let i = 0; i < 5; i++) {
        const ex = generateExercise(difficulty);
        list.push({ ...ex, type: 'decToBin' });
      }
      list.sort(() => Math.random() - 0.5);
      exercises = list;
      setWorksheetExercises(list);
    }

    let exercisesHtml = '';
    for (let i = 0; i < exercises.length; i += 2) {
      const ex1 = exercises[i];
      const ex2 = exercises[i + 1];

      const renderExBox = (ex: TrainingExercise, num: number) => {
        const isDecToBin = ex.type === 'decToBin';
        const title = isDecToBin ? `${num}. Converter para Binário:` : `${num}. Converter para Decimal:`;
        const statement = isDecToBin ? `${ex.decimal}₁₀ = _________________ ₂` : `${ex.binary}₂ = _________________ ₁₀`;
        const color = isDecToBin ? '#198754' : '#0056b3';
        return `
          <td width="50%" style="border:1px solid #cbd5e1; padding:16px; vertical-align:top; background:#f8fafc;">
            <div style="font-size:13px; font-weight:bold; color:#1e293b; margin-bottom:6px;">${title}</div>
            <div style="font-size:16px; font-family:monospace; color:${color}; font-weight:bold; margin-bottom:12px;">${statement}</div>
            <div style="font-size:11px; color:#64748b; margin-top:10px;">Espaço para cálculos:</div>
            <div style="height:65px; border-bottom:1px dotted #94a3b8; margin-top:5px;"></div>
          </td>
        `;
      };

      exercisesHtml += `
        <tr>
          ${renderExBox(ex1, i + 1)}
          ${ex2 ? renderExBox(ex2, i + 2) : '<td width="50%" style="border:1px solid #cbd5e1; padding:16px;"></td>'}
        </tr>
      `;
    }

    let solutionsRows = '';
    exercises.forEach((ex, idx) => {
      const isDecToBin = ex.type === 'decToBin';
      solutionsRows += `
        <tr>
          <td style="border:1px solid #475569; padding:8px 12px; text-align:center; font-weight:bold;">${idx + 1}</td>
          <td style="border:1px solid #475569; padding:8px 12px;">${isDecToBin ? 'Decimal → Binário' : 'Binário → Decimal'}</td>
          <td style="border:1px solid #475569; padding:8px 12px; font-weight:bold;">${isDecToBin ? `${ex.decimal}₁₀` : `${ex.binary}₂`}</td>
          <td style="border:1px solid #475569; padding:8px 12px; text-align:right; font-weight:bold; color:#15803d;">${isDecToBin ? `${ex.binary}₂` : `${ex.decimal}₁₀`}</td>
        </tr>
      `;
    });

    const levelName = difficulty === 'facil' ? 'Fácil (4 bits)' : difficulty === 'medio' ? 'Médio (8 bits)' : 'Avançado (12 bits)';

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
      <meta charset="utf-8">
      <title>Ficha de Trabalho - Conversão Numérica</title>
      <style>
        body { font-family: Arial, sans-serif; color: #1e293b; margin: 30px; }
        .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { font-size: 18px; margin: 0; text-transform: uppercase; color: #0f172a; }
        .header h2 { font-size: 15px; margin: 4px 0; color: #334155; }
        .instructions { font-size: 12px; margin: 15px 0 20px 0; line-height: 1.4; background: #f1f5f9; padding: 12px; border-left: 4px solid #0284c7; }
        .page-break { page-break-before: always; mso-special-character: line-break; }
      </style>
      </head>
      <body>
        <div class="header">
          <h1>Laboratório de Informática · TIC</h1>
          <h2>Ficha de Trabalho: Conversão Numérica (Binário ⇄ Decimal)</h2>
          <div style="font-size: 11px; color: #64748b; margin-top: 3px;">Nível: ${levelName} · 10 Exercícios</div>
          <table width="100%" style="margin-top:14px; font-size:12px; font-weight:bold;">
            <tr>
              <td>Nome: __________________________________________________</td>
              <td style="text-align:right;">Turma: ______ Data: ____/____/202___</td>
            </tr>
          </table>
        </div>

        <div class="instructions">
          <b>Instruções:</b> Resolve os 10 exercícios propostos (5 de conversão de binário para decimal e 5 de conversão de decimal para binário). Apresenta todos os cálculos efetuados nos espaços indicados.
        </div>

        <table width="100%" cellpadding="8" cellspacing="8" style="border-collapse:collapse;">
          ${exercisesHtml}
        </table>

        <br clear="all" style="page-break-before:always">

        <div style="text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 15px; margin-bottom: 20px;">
          <h1 style="font-size: 18px; margin: 0; text-transform: uppercase; color: #0f172a;">Laboratório de Informática · TIC</h1>
          <h2 style="font-size: 15px; margin: 4px 0; color: #334155;">Soluções da Ficha de Trabalho (Para Uso do Professor)</h2>
          <div style="font-size: 11px; color: #64748b; margin-top: 3px;">Nível: ${levelName} · 10 Exercícios</div>
        </div>

        <table width="100%" style="border-collapse: collapse; font-family: monospace; font-size: 12px;">
          <thead>
            <tr style="background-color: #e2e8f0;">
              <th style="border: 1px solid #475569; padding: 8px; text-align: center; width: 40px;">N.º</th>
              <th style="border: 1px solid #475569; padding: 8px; text-align: left;">Tipo de Conversão</th>
              <th style="border: 1px solid #475569; padding: 8px; text-align: left;">Enunciado</th>
              <th style="border: 1px solid #475569; padding: 8px; text-align: right;">Solução Correta</th>
            </tr>
          </thead>
          <tbody>
            ${solutionsRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/msword',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ficha_Trabalho_Conversao_Binario_Decimal_${difficulty}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Verification state
  const [verifyInput, setVerifyInput] = useState<string>('11010110');
  const [verifyMode, setVerifyMode] = useState<'binToDec' | 'decToBin'>('binToDec');
  const [decInput, setDecInput] = useState<string>('214');

  function generateExercise(diff: Difficulty): TrainingExercise {
    let minBits = 4;
    let maxBits = 4;
    if (diff === 'facil') {
      minBits = 4;
      maxBits = 4;
    } else if (diff === 'medio') {
      minBits = 8;
      maxBits = 8;
    } else {
      minBits = 10;
      maxBits = 12;
    }

    const bitsCount = Math.floor(Math.random() * (maxBits - minBits + 1)) + minBits;
    // Ensure the most significant bit is 1 so it has full length
    let binStr = '1';
    for (let i = 1; i < bitsCount; i++) {
      binStr += Math.random() < 0.5 ? '0' : '1';
    }

    const decimalVal = parseInt(binStr, 2);
    return {
      binary: binStr,
      decimal: decimalVal,
      bits: bitsCount,
    };
  }

  const handleNewExercise = (diff: Difficulty = difficulty) => {
    setExercise(generateExercise(diff));
    setUserAnswer('');
    setFeedback(null);
    setShowStepModal(false);
  };

  const handleDifficultyChange = (diff: Difficulty) => {
    setDifficulty(diff);
    handleNewExercise(diff);
  };

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = userAnswer.trim();
    if (!trimmed) {
      setFeedback({
        isCorrect: false,
        message: 'Por favor, insira um número para converter.',
      });
      return;
    }

    const parsed = parseInt(trimmed, 10);
    const isCorrect = parsed === exercise.decimal;

    setFeedback({
      isCorrect,
      message: isCorrect
        ? 'Excelente! Resposta correta.'
        : `Incorreto. O valor decimal correto para o binário ${exercise.binary} é ${exercise.decimal}.`,
    });

    setStats((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      streak: isCorrect ? prev.streak + 1 : 0,
    }));
  };

  // Helper to compute step-by-step breakdown for any binary string
  const getStepBreakdown = (binStr: string) => {
    const clean = binStr.replace(/[^01]/g, '') || '0';
    const len = clean.length;
    let sum = 0;
    const steps: { position: number; power: number; bit: number; product: number }[] = [];

    for (let i = 0; i < len; i++) {
      const bitChar = clean[len - 1 - i]; // from right to left
      const bit = parseInt(bitChar, 10);
      const power = Math.pow(2, i);
      const product = bit * power;
      sum += product;
      steps.push({
        position: i,
        power,
        bit,
        product,
      });
    }

    return { clean, len, sum, steps: steps.reverse() }; // Display from MSB to LSB
  };

  const getDecToBinSteps = (val: number) => {
    if (isNaN(val) || val <= 0) {
      return [{ num: 0, quotient: 0, remainder: 0 }];
    }
    const steps: { num: number; quotient: number; remainder: number }[] = [];
    let current = val;
    while (current > 0) {
      const quotient = Math.floor(current / 2);
      const remainder = current % 2;
      steps.push({ num: current, quotient, remainder });
      current = quotient;
    }
    return steps;
  };

  const currentBreakdown = getStepBreakdown(exercise.binary);
  const verifyBreakdown = getStepBreakdown(verifyInput);

  return (
    <div className="min-h-screen bg-[#070C17] text-slate-100 flex flex-col">
      {/* Station Header Bar */}
      <header className="border-b border-slate-800 bg-[#0D1627] px-3 py-3 sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <button
              type="button"
              onClick={onExitToMenu}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#09111E] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 cursor-pointer min-h-[40px] shrink-0"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Voltar ao Menu</span>
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-cyan-300">
                <span className="font-semibold">Estação 03 · 10.º ano</span>
                <span aria-hidden="true">·</span>
                <span>Aritmética Computacional</span>
              </div>
              <h1 className="text-lg font-bold text-slate-50 sm:text-2xl truncate">
                Conversão Binário para Decimal
              </h1>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex overflow-x-auto max-w-full rounded-xl border border-slate-800 bg-[#09111E] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('treino')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'treino'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-slate-50'
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Modo Treino</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verificar')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'verificar'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-slate-50'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Modo Verificar</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('teoria')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'teoria'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-slate-50'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Teoria & Explicação</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl flex-1 px-4 py-8 sm:px-6 w-full">
        {activeTab === 'treino' && (
          <div className="space-y-6">
            {/* Difficulty Bar & Stats */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-6">
              <div>
                <span className="text-xs font-semibold text-slate-400">Nível de Dificuldade</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { id: 'facil', label: 'Fácil (4 bits)', desc: '0 a 15' },
                    { id: 'medio', label: 'Médio (8 bits)', desc: '0 a 255' },
                    { id: 'avancado', label: 'Avançado (12 bits)', desc: '0 a 4095' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleDifficultyChange(d.id as Difficulty)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        difficulty === d.id
                          ? 'border-cyan-400 bg-cyan-400/10 text-cyan-300'
                          : 'border-slate-800 bg-[#09111E] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>{d.label}</div>
                      <div className="text-[10px] font-normal text-slate-400">{d.desc}</div>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleOpenWorksheet}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 cursor-pointer min-h-[46px]"
                  >
                    <FileText className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    <span>Folha de Exercícios</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t border-slate-800/80 pt-3 sm:border-t-0 sm:pt-0">
                <div className="rounded-xl border border-slate-800 bg-[#09111E] px-4 py-2.5 text-center">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Acertos</div>
                  <div className="text-lg font-bold text-emerald-400 tabular-nums">
                    {stats.correct} / {stats.total}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#09111E] px-4 py-2.5 text-center">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Sequência</div>
                  <div className="text-lg font-bold text-cyan-400 tabular-nums">
                    🔥 {stats.streak}
                  </div>
                </div>
              </div>
            </div>

            {/* Exercise Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-6 sm:p-8 text-center shadow-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-400/30">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Exercício de Conversão Binária
              </span>

              <h2 className="mt-4 text-sm text-slate-300">
                Qual é o valor decimal equivalente ao seguinte número binário?
              </h2>

              <div className="my-6 inline-flex rounded-2xl border border-cyan-400/40 bg-[#09111E] px-8 py-5 shadow-inner">
                <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-wider text-cyan-300">
                  {exercise.binary}
                  <span className="ml-1 text-lg text-slate-500">₂</span>
                </span>
              </div>

              <form onSubmit={handleCheckAnswer} className="mx-auto max-w-md space-y-4">
                <div className="flex gap-3">
                  <input
                    type="number"
                    min="0"
                    placeholder="Introduz o valor decimal..."
                    value={userAnswer}
                    onChange={(e) => {
                      setUserAnswer(e.target.value);
                      if (feedback) {
                        setFeedback(null);
                      }
                    }}
                    className="flex-1 rounded-xl border border-slate-700 bg-[#09111E] px-4 py-3 text-center text-lg font-mono text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 cursor-pointer whitespace-nowrap min-h-[48px]"
                  >
                    Verificar
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStepModal(!showStepModal)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#09111E] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    <span>{showStepModal ? 'Ocultar Passo a Passo' : 'Ver Passo a Passo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNewExercise()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#09111E] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:text-slate-50 cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Novo Exercício</span>
                  </button>
                </div>
              </form>

              {/* Feedback Banner */}
              {feedback && (
                <div
                  className={`mt-6 rounded-xl border p-4 text-left transition-all ${
                    feedback.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {feedback.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <HelpCircle className="h-5 w-5 text-rose-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                  {feedback.isCorrect && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleNewExercise()}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 cursor-pointer"
                      >
                        <span>Seguinte exercício</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step by Step Breakdown Panel */}
              {showStepModal && (
                <div className="mt-6 rounded-2xl border border-slate-800 bg-[#09111E] p-6 text-left">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-cyan-400" />
                    <span>Resolução Passo a Passo para {exercise.binary}₂</span>
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Multiplica cada bit (da direita para a esquerda) pela respetiva potência de 2 e soma todos os resultados:
                  </p>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="pb-2 font-mono">Posição (2ⁿ)</th>
                          <th className="pb-2 font-mono">Valor da Potência</th>
                          <th className="pb-2 font-mono">Bit</th>
                          <th className="pb-2 font-mono">Cálculo (Bit × Potência)</th>
                          <th className="pb-2 font-mono text-right">Resultado Parcial</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        {currentBreakdown.steps.map((step) => (
                          <tr key={step.position} className="hover:bg-slate-900/50">
                            <td className="py-2.5 text-cyan-300">2^{step.position}</td>
                            <td className="py-2.5 text-slate-300">{step.power}</td>
                            <td className="py-2.5 font-bold text-slate-100">{step.bit}</td>
                            <td className="py-2.5 text-slate-300">
                              {step.bit} × {step.power}
                            </td>
                            <td className="py-2.5 text-right font-semibold text-emerald-400">
                              {step.product}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-400/5 p-4 text-sm font-mono">
                    <span className="text-slate-300 font-sans font-semibold">Soma Total:</span>
                    <span className="text-cyan-300 font-bold text-base">
                      {currentBreakdown.steps.map((s) => s.product).join(' + ')} ={' '}
                      <span className="text-emerald-400 text-lg">{currentBreakdown.sum}₁₀</span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Printable Worksheet Modal */}
            {showWorksheetModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
                <div className="relative w-full max-w-4xl rounded-2xl border border-slate-700 bg-white text-slate-900 p-6 sm:p-10 shadow-2xl max-h-[90vh] overflow-y-auto print:border-none print:shadow-none print:p-0">
                  {/* Modal Control Bar (hidden on print) */}
                  <div className="flex items-center justify-between pb-6 border-b border-slate-200 print:hidden">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Folha de Exercícios · Conversão Binário para Decimal
                      </h3>
                      <p className="text-xs text-slate-500">
                        Nível: {difficulty === 'facil' ? 'Fácil (4 bits)' : difficulty === 'medio' ? 'Médio (8 bits)' : 'Avançado (12 bits)'} · 10 Exercícios (5 Bin→Dec, 5 Dec→Bin)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadWordDoc}
                        className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-700 cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        <span>Descarregar para Word (DOC)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowWorksheetModal(false)}
                        className="rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>

                  {/* Printable Content */}
                  <div className="mt-6 space-y-10 text-slate-900 font-sans">
                    {/* Page 1: Exercises */}
                    <section>
                      <div className="text-center pb-4 border-b-2 border-slate-900">
                        <h1 className="text-xl font-bold uppercase tracking-wide">Laboratório de Informática · TIC</h1>
                        <h2 className="text-lg font-semibold mt-1">Ficha de Trabalho: Conversão Numérica</h2>
                        <div className="mt-3 flex justify-between text-sm font-medium px-4">
                          <span>Nome: __________________________________________________</span>
                          <span>Turma: ______ Data: ____/____/202___</span>
                        </div>
                      </div>

                      <div className="mt-6">
                        <p className="text-sm font-medium text-slate-700 mb-4">
                          Instruções: Resolve os 10 exercícios propostos (5 de conversão de binário para decimal e 5 de conversão de decimal para binário). Mostra os cálculos no verso ou espaço livre se necessário.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                          {worksheetExercises.map((ex, idx) => {
                            const isDecToBin = ex.type === 'decToBin';
                            return (
                              <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-300 p-4 bg-slate-50">
                                <span className="font-mono text-base font-bold">
                                  {idx + 1}.{' '}
                                  {isDecToBin ? (
                                    <span className="text-emerald-700">{ex.decimal}₁₀</span>
                                  ) : (
                                    <span className="text-cyan-700">{ex.binary}₂</span>
                                  )}{' '}
                                  =
                                </span>
                                <div className="w-32 border-b-2 border-slate-400 h-8 flex items-end justify-center font-mono text-sm text-slate-400 pb-1">
                                  {isDecToBin ? '_______________ ₂' : '_______________ ₁₀'}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </section>

                    {/* Page Break for Solutions */}
                    <section className="page-break-before pt-8 border-t-2 border-dashed border-slate-400 print:pt-0">
                      <div className="text-center pb-4 border-b-2 border-slate-900">
                        <h1 className="text-xl font-bold uppercase tracking-wide">Laboratório de Informática · TIC</h1>
                        <h2 className="text-lg font-semibold mt-1">Soluções da Ficha de Trabalho (Para Uso do Professor)</h2>
                        <p className="text-xs text-slate-600 mt-1">Nível: {difficulty.toUpperCase()} · 10 Exercícios</p>
                      </div>

                      <div className="mt-6">
                        <table className="w-full border-collapse border border-slate-400 text-sm font-mono">
                          <thead>
                            <tr className="bg-slate-200">
                              <th className="border border-slate-400 p-2 text-center w-16">N.º</th>
                              <th className="border border-slate-400 p-2 text-left">Tipo de Conversão</th>
                              <th className="border border-slate-400 p-2 text-left">Enunciado</th>
                              <th className="border border-slate-400 p-2 text-right">Solução Correta</th>
                            </tr>
                          </thead>
                          <tbody>
                            {worksheetExercises.map((ex, idx) => {
                              const isDecToBin = ex.type === 'decToBin';
                              return (
                                <tr key={idx} className="odd:bg-white even:bg-slate-50">
                                  <td className="border border-slate-400 p-2 text-center font-bold">{idx + 1}</td>
                                  <td className="border border-slate-400 p-2 text-xs font-sans font-medium text-slate-700">
                                    {isDecToBin ? 'Decimal → Binário' : 'Binário → Decimal'}
                                  </td>
                                  <td className="border border-slate-400 p-2 font-bold">
                                    {isDecToBin ? `${ex.decimal}₁₀` : `${ex.binary}₂`}
                                  </td>
                                  <td className="border border-slate-400 p-2 text-right font-bold text-emerald-700">
                                    {isDecToBin ? `${ex.binary}₂` : `${ex.decimal}₁₀`}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'verificar' && (
          <div className="space-y-6">
            {/* Verification Tool Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Conversor Interativo de Números</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Introduz qualquer número binário para ver instantaneamente o seu valor decimal e a tabela completa de cálculos.
                  </p>
                </div>

                <div className="flex rounded-xl border border-slate-800 bg-[#09111E] p-1">
                  <button
                    type="button"
                    onClick={() => setVerifyMode('binToDec')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      verifyMode === 'binToDec' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    Binário → Decimal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyMode('decToBin');
                      setDecInput(String(parseInt(verifyInput.replace(/[^01]/g, ''), 2) || 42));
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      verifyMode === 'decToBin' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    Decimal → Binário
                  </button>
                </div>
              </div>

              {verifyMode === 'binToDec' ? (
                <div className="mt-6 space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">
                      Número Binário (ex: 11010110)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={verifyInput}
                        onChange={(e) => setVerifyInput(e.target.value.replace(/[^01]/g, ''))}
                        placeholder="Introduz apenas 0s e 1s..."
                        className="w-full rounded-xl border border-slate-700 bg-[#09111E] px-4 py-3.5 font-mono text-xl text-cyan-300 placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                      />
                      <span className="absolute right-4 top-3.5 text-xs font-mono text-slate-500">
                        ({verifyInput.length} bits)
                      </span>
                    </div>
                  </div>

                  {/* Result Box */}
                  <div className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 p-5 text-center shadow-md">
                    <span className="text-xs font-semibold text-cyan-300 block mb-1 uppercase tracking-wider">
                      Resultado da Conversão
                    </span>
                    <div className="font-mono text-xl sm:text-2xl font-bold text-slate-100">
                      <span className="text-cyan-300">{verifyBreakdown.clean || '0'}</span> (base 2) ={' '}
                      <span className="text-emerald-400">{verifyBreakdown.sum}</span> (base 10)
                    </div>
                  </div>

                  {/* Complete Step-by-Step Table */}
                  <div className="rounded-xl border border-slate-800 bg-[#09111E] p-6">
                    <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
                      <Layers className="h-4 w-4 text-cyan-400" />
                      <span>Tabela de Conversão Passo a Passo</span>
                    </h3>

                    {verifyBreakdown.clean.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">
                        Introduz um número binário válido acima para ver os cálculos.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="pb-2">Posição</th>
                              <th className="pb-2">Potência de 2 (2ⁿ)</th>
                              <th className="pb-2">Bit</th>
                              <th className="pb-2">Cálculo</th>
                              <th className="pb-2 text-right">Valor</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {verifyBreakdown.steps.map((st) => (
                              <tr key={st.position} className="hover:bg-slate-900/40">
                                <td className="py-2 text-slate-400">n = {st.position}</td>
                                <td className="py-2 text-cyan-300">2^{st.position} = {st.power}</td>
                                <td className="py-2 font-bold text-slate-100">{st.bit}</td>
                                <td className="py-2 text-slate-300">{st.bit} × {st.power}</td>
                                <td className="py-2 text-right font-semibold text-emerald-400">
                                  {st.product}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">
                      Número Decimal (ex: 214)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={decInput}
                      onChange={(e) => setDecInput(e.target.value)}
                      placeholder="Introduz um número decimal..."
                      className="w-full rounded-xl border border-slate-700 bg-[#09111E] px-4 py-3.5 font-mono text-xl text-cyan-300 placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  {(() => {
                    const decVal = parseInt(decInput, 10) || 0;
                    const binResult = decVal.toString(2);
                    const decSteps = getDecToBinSteps(decVal);
                    return (
                      <div className="space-y-6">
                        <div className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 p-5 text-center shadow-md">
                          <span className="text-xs font-semibold text-cyan-300 block mb-1 uppercase tracking-wider">
                            Resultado da Conversão
                          </span>
                          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-100">
                            <span className="text-emerald-400">{decVal}</span> (base 10) ={' '}
                            <span className="text-cyan-300">{binResult}</span> (base 2)
                          </div>
                        </div>

                        {/* Step by Step Table */}
                        <div className="rounded-xl border border-slate-800 bg-[#09111E] p-6">
                          <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
                            <Layers className="h-4 w-4 text-cyan-400" />
                            <span>Tabela de Conversão Passo a Passo (Divisões Sucessivas por 2)</span>
                          </h3>

                          {decVal === 0 ? (
                            <p className="text-xs text-slate-400 py-4 text-center font-mono">
                              0 ÷ 2 = 0 (Resto: 0) → 0₂
                            </p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs font-mono">
                                <thead>
                                  <tr className="border-b border-slate-800 text-slate-400">
                                    <th className="pb-2">Divisão</th>
                                    <th className="pb-2">Quociente</th>
                                    <th className="pb-2 text-right">Resto (Bit)</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60">
                                  {decSteps.map((st, idx) => (
                                    <tr key={idx} className="hover:bg-slate-900/40">
                                      <td className="py-2 text-slate-300">{st.num} ÷ 2</td>
                                      <td className="py-2 text-cyan-300">{st.quotient}</td>
                                      <td className="py-2 text-right font-bold text-emerald-400">
                                        {st.remainder}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                              <div className="mt-3 text-xs text-slate-400 text-center font-sans">
                                Lê os restos de baixo para cima para obter o número binário:{' '}
                                <span className="font-mono font-bold text-cyan-300">
                                  {binResult}₂
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'teoria' && (
          <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-6 sm:p-8 space-y-6">
            <div>
              <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                Fundamentos Teóricos
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-50">
                Como Funciona a Aritmética Binária?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Os computadores utilizam o sistema binário (base 2) porque os circuitos eletrónicos internos funcionam essencialmente com dois estados de tensão elétrica: ligado (1) e desligado (0).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#09111E] p-5 space-y-3">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>Sistema Decimal (Base 10)</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  No nosso dia a dia usámos a base 10 (algarismos de 0 a 9). Cada posição da direita para a esquerda representa potências de 10: 10⁰ (unidades), 10¹ (dezenas), 10² (centenas), etc.
                </p>
                <div className="rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-300">
                  Ex: 345 = (3 × 10²) + (4 × 10¹) + (5 × 10⁰)
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#09111E] p-5 space-y-3">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>Sistema Binário (Base 2)</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  No sistema binário, cada posição representa potências de 2 (da direita para a esquerda): 2⁰ (1), 2¹ (2), 2² (4), 2³ (8), 2⁴ (16), 2⁵ (32), etc.
                </p>
                <div className="rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-300">
                  Ex: 1011₂ = (1×2³) + (0×2²) + (1×2¹) + (1×2⁰) = 8 + 0 + 2 + 1 = 11₁₀
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <h3 className="text-sm font-bold text-slate-100">Dica Prática para o 10.º Ano</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Memoriza as primeiras potências de 2 para ganhares agilidade mental nos cálculos:
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2⁰ = </span>
                  <span className="text-cyan-300 font-bold">1</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2¹ = </span>
                  <span className="text-cyan-300 font-bold">2</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2² = </span>
                  <span className="text-cyan-300 font-bold">4</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2³ = </span>
                  <span className="text-cyan-300 font-bold">8</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2⁴ = </span>
                  <span className="text-cyan-300 font-bold">16</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2⁵ = </span>
                  <span className="text-cyan-300 font-bold">32</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2⁶ = </span>
                  <span className="text-cyan-300 font-bold">64</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#09111E] p-3 text-center">
                  <span className="text-slate-400">2⁷ = </span>
                  <span className="text-cyan-300 font-bold">128</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 bg-[#070C17] py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        Laboratório de Informática · Estação de Aritmética Computacional · 10.º ano
      </footer>
    </div>
  );
};
