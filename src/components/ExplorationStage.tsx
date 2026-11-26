import React from 'react';
import { ArrowRight, CheckCircle2, Compass, Lightbulb } from 'lucide-react';
import { COMPUTER_COMPONENTS, COMPONENT_MAP } from '../data/computerComponents';
import { ComputerComponentId } from '../types/lab';
import { ComponentIllustration } from './ComponentIllustration';
import { ComputerDiagram } from './ComputerDiagram';

interface ExplorationStageProps {
  selectedComponentId: ComputerComponentId | null;
  exploredIds: ComputerComponentId[];
  onSelectComponent: (id: ComputerComponentId) => void;
  onGoToChallenges: () => void;
}

export const ExplorationStage: React.FC<ExplorationStageProps> = ({
  selectedComponentId,
  exploredIds,
  onSelectComponent,
  onGoToChallenges,
}) => {
  const activeComponent = selectedComponentId ? COMPONENT_MAP[selectedComponentId] : null;
  const allExplored = exploredIds.length >= COMPUTER_COMPONENTS.length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left/Center Zone: Interactive Computer Interior Diagram */}
      <div className="rounded-2xl border border-slate-800 bg-[#0D1627] p-4 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-50">
              Observa o interior do computador
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
              Clica ou toca nos pontos numerados da imagem para descobrir o nome e a função de cada componente.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
            {exploredIds.length}/{COMPUTER_COMPONENTS.length} consultados
          </span>
        </div>

        <ComputerDiagram
          selectedId={selectedComponentId}
          exploredIds={exploredIds}
          onSelectComponent={onSelectComponent}
          unlabeled={false}
        />

        {/* Quick component selector strip for accessibility / easy navigation */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium text-slate-400">
            Lista de componentes (o registo é automático ao consultar):
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {COMPUTER_COMPONENTS.map((comp, idx) => {
              const isExplored = exploredIds.includes(comp.id);
              const isSelected = selectedComponentId === comp.id;

              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onSelectComponent(comp.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer min-h-[40px] ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                      : isExplored
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/70'
                        : 'border-slate-800 bg-[#09111E] text-slate-300 hover:border-slate-700 hover:text-slate-100'
                  }`}
                >
                  <span className="truncate">
                    {idx + 1}. {comp.shortName}
                  </span>
                  {isExplored && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Zone: Component Information Panel */}
      <aside className="rounded-2xl border border-slate-800 bg-[#0D1627] p-5 sm:p-6 lg:col-span-5">
        {activeComponent ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-cyan-300">
                {activeComponent.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Componente consultado
              </span>
            </div>

            <h3 className="mt-2 text-2xl font-bold text-slate-50">
              {activeComponent.name}
            </h3>

            {/* Visual highlight miniature of the selected component */}
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#080F1D] p-3">
              <ComponentIllustration componentId={activeComponent.id} className="h-40 w-full" />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-xs font-semibold tracking-wide text-slate-400">
                  Qual é a sua função?
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                  {activeComponent.simpleExplanation}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#09111E] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                  <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Para recordar facilmente</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  {activeComponent.analogy}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#09111E] p-3.5 text-xs text-slate-300">
                <strong className="text-slate-100">Como reconhecer na imagem: </strong>
                {activeComponent.keyTip}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <Compass className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-100">
              Seleciona um componente na imagem
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Clica em qualquer ponto interativo do computador ao lado para veres o destaque da peça e uma explicação simples sobre o que ela faz.
            </p>
          </div>
        )}

        {/* Next Step CTA */}
        <div className="mt-6 border-t border-slate-800/80 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              {allExplored
                ? 'Já exploraste todos os 7 componentes! Estás pronto para os desafios.'
                : `Explora os restantes ${COMPUTER_COMPONENTS.length - exploredIds.length} componentes antes ou avança quando quiseres.`}
            </p>
            <button
              type="button"
              onClick={onGoToChallenges}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] whitespace-nowrap shrink-0 ${
                allExplored
                  ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                  : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
              }`}
            >
              <span>Ir para os desafios</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
