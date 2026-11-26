import React from 'react';
import { Cpu, Home } from 'lucide-react';

interface TopBarProps {
  activeStationTitle: string | null;
  onGoHome: () => void;
  onOpenActiveStation: () => void;
  onOpenStation: (stationId: string) => void;
}

/**
 * Barra superior com exatamente 3 zonas:
 * [Título da marca] — [Ligações simples de navegação] — [1 Ação principal]
 */
export const TopBar: React.FC<TopBarProps> = ({
  activeStationTitle,
  onGoHome,
  onOpenActiveStation,
  onOpenStation,
}) => {
  return (
    <header className="border-b border-slate-800/80 bg-[#080F1D]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-8 px-3 sm:px-6 py-3">
        {/* Zona 1: Marca (1 linha, sem badges ou subtítulos adjacentes) */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left text-sm sm:text-lg font-bold tracking-tight text-slate-50 transition-colors hover:text-cyan-300 whitespace-nowrap min-w-0 cursor-pointer"
        >
          <Cpu className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
          <span className="truncate">Laboratório de Informática</span>
        </button>

        {/* Zona 2: Navegação simples */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300" aria-label="Navegação principal">
          <button
            type="button"
            onClick={onGoHome}
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Estações
          </button>
          <button
            type="button"
            onClick={() => onOpenStation('por-dentro-do-computador')}
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Por Dentro do Computador
          </button>
          <button
            type="button"
            onClick={() => onOpenStation('conhece-os-perifericos')}
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Conhece os Periféricos
          </button>
        </nav>

        {/* Zona 3: 1 Ação principal */}
        <div className="flex items-center shrink-0">
          {activeStationTitle ? (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs sm:text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Menu de estações</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenActiveStation}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <span>Iniciar estação</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
