import React, { useState } from 'react';
import { Monitor } from 'lucide-react';
import { PERIPHERALS, PERIPHERALS_BOARD_IMAGE } from '../data/peripherals';
import { PeripheralId } from '../types/lab';

interface PeripheralsBoardProps {
  selectedId?: PeripheralId | null;
  exploredIds?: PeripheralId[];
  onSelectPeripheral: (id: PeripheralId) => void;
  /** Quando true, oculta os nomes ao passar o rato (usado no questionário) */
  unlabeled?: boolean;
  correctHighlightId?: PeripheralId | null;
  incorrectHighlightId?: PeripheralId | null;
  disabled?: boolean;
}

export const PeripheralsBoard: React.FC<PeripheralsBoardProps> = ({
  selectedId = null,
  exploredIds = [],
  onSelectPeripheral,
  unlabeled = false,
  correctHighlightId = null,
  incorrectHighlightId = null,
  disabled = false,
}) => {
  const [hoveredId, setHoveredId] = useState<PeripheralId | null>(null);
  const [imageError, setImageError] = useState(false);

  const hoveredItem = hoveredId ? PERIPHERALS.find((p) => p.id === hoveredId) : null;

  return (
    <div className="space-y-2.5 select-none">
      <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-[#09111E] shadow-lg aspect-video">
        {!imageError ? (
          <img
            src={PERIPHERALS_BOARD_IMAGE}
            alt="Quadro interativo com monitor, teclado, rato, impressora, auscultadores, microfone e webcam"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover block"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0E1A2F] to-[#080F1D] p-6 text-center">
            <Monitor className="h-10 w-10 text-cyan-400" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-200">
              Quadro Interativo de Periféricos
            </span>
            <span className="text-xs text-slate-400">
              Utiliza os botões abaixo para selecionar cada periférico.
            </span>
          </div>
        )}

        {/* Zonas clicáveis posicionadas sobre cada periférico da imagem */}
        {PERIPHERALS.map((item, index) => {
          const isSelected = selectedId === item.id;
          const isExplored = exploredIds.includes(item.id);
          const isHovered = hoveredId === item.id;
          const isCorrect = correctHighlightId === item.id;
          const isIncorrect = incorrectHighlightId === item.id;

          let zoneStyle =
            'border-transparent bg-transparent hover:border-cyan-300/80 hover:bg-cyan-400/10';
          let badgeStyle = 'border-cyan-400/80 bg-[#070C17]/90 text-slate-100';

          if (isCorrect) {
            zoneStyle = 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_18px_rgba(16,185,129,0.45)]';
            badgeStyle = 'border-emerald-300 bg-emerald-600 text-white';
          } else if (isIncorrect) {
            zoneStyle = 'border-amber-400 bg-amber-500/20 shadow-[0_0_18px_rgba(245,158,11,0.45)]';
            badgeStyle = 'border-amber-300 bg-amber-600 text-white';
          } else if (isSelected) {
            zoneStyle = 'border-cyan-400 bg-cyan-400/15 shadow-[0_0_20px_rgba(0,229,255,0.45)]';
            badgeStyle = 'border-white bg-cyan-400 text-slate-950';
          } else if (isHovered && !disabled) {
            zoneStyle = 'border-cyan-300/80 bg-cyan-400/10';
            badgeStyle = 'border-cyan-300 bg-cyan-400/20 text-cyan-200';
          } else if (!unlabeled && isExplored) {
            zoneStyle = 'border-emerald-400/40 bg-emerald-500/5 hover:border-cyan-300/80';
            badgeStyle = 'border-emerald-400 bg-emerald-950/90 text-emerald-300';
          }

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPeripheral(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={unlabeled ? `Zona interativa ${index + 1}` : `Selecionar ${item.name}`}
              style={{
                left: `${item.hotspot.x}%`,
                top: `${item.hotspot.y}%`,
                width: `${item.hotspot.width}%`,
                height: `${item.hotspot.height}%`,
              }}
              className={`group absolute rounded-xl border-2 transition-all duration-150 ${
                disabled ? 'cursor-default' : 'cursor-pointer'
              } ${zoneStyle}`}
            >
              {/* Marcador numérico ou de visto discreto no canto superior da zona */}
              <span
                className={`pointer-events-none absolute -top-2.5 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border font-mono text-[11px] font-bold shadow-md transition-transform group-hover:scale-110 ${badgeStyle}`}
              >
                {unlabeled
                  ? '?'
                  : isExplored && !isSelected && !isCorrect && !isIncorrect
                    ? '✓'
                    : index + 1}
              </span>
            </button>
          );
        })}
      </div>

      {/* Etiqueta contextual ao passar o rato no modo de exploração */}
      {!unlabeled && hoveredItem && (
        <div
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0F172A]/95 px-3.5 py-2 text-xs text-slate-200"
          aria-live="polite"
        >
          <span className="font-semibold text-cyan-300">
            {hoveredItem.name} · {hoveredItem.category}
          </span>
          <span className="text-slate-400">Clica para ler e ouvir a explicação</span>
        </div>
      )}
    </div>
  );
};
