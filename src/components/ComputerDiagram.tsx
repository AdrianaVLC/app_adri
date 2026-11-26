import React, { useState } from 'react';
import { COMPUTER_COMPONENTS } from '../data/computerComponents';
import { ComputerComponentId } from '../types/lab';

interface ComputerDiagramProps {
  selectedId?: ComputerComponentId | null;
  exploredIds?: ComputerComponentId[];
  onSelectComponent: (id: ComputerComponentId) => void;
  /** When true, hides all component names and hover tooltips (used in Apoio & Quiz image_identify) */
  unlabeled?: boolean;
  /** Optional semantic highlight for quiz/challenge feedback */
  correctHighlightId?: ComputerComponentId | null;
  incorrectHighlightId?: ComputerComponentId | null;
  disabled?: boolean;
}

/**
 * Diagrama vetorial interativo do interior de uma torre de computador.
 * Cada peça é clicável (com área de toque confortável) e ilumina o seu contorno exato ao ser selecionada.
 */
export const ComputerDiagram: React.FC<ComputerDiagramProps> = ({
  selectedId = null,
  exploredIds = [],
  onSelectComponent,
  unlabeled = false,
  correctHighlightId = null,
  incorrectHighlightId = null,
  disabled = false,
}) => {
  const [hoveredId, setHoveredId] = useState<ComputerComponentId | null>(null);

  const getHighlightState = (id: ComputerComponentId) => {
    if (correctHighlightId === id) {
      return {
        stroke: '#10B981',
        strokeWidth: 3.5,
        fillOpacity: 0.24,
        glowClass: '',
        filter: 'drop-shadow(0 0 12px rgba(16, 185, 129, 0.85))',
      };
    }
    if (incorrectHighlightId === id) {
      return {
        stroke: '#FF9100',
        strokeWidth: 3.5,
        fillOpacity: 0.24,
        glowClass: '',
        filter: 'drop-shadow(0 0 12px rgba(255, 145, 0, 0.85))',
      };
    }
    if (selectedId === id) {
      return {
        stroke: '#00E5FF',
        strokeWidth: 3.2,
        fillOpacity: 0.22,
        glowClass: 'diagram-component-active',
        filter: undefined,
      };
    }
    if (hoveredId === id) {
      return {
        stroke: '#38BDF8',
        strokeWidth: 2.5,
        fillOpacity: 0.14,
        glowClass: '',
        filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.55))',
      };
    }
    return {
      stroke: undefined,
      strokeWidth: undefined,
      fillOpacity: 0,
      glowClass: '',
      filter: undefined,
    };
  };

  const handleClick = (id: ComputerComponentId) => {
    if (!disabled) {
      onSelectComponent(id);
    }
  };

  const hoveredComponent = hoveredId
    ? COMPUTER_COMPONENTS.find((c) => c.id === hoveredId)
    : null;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox="0 0 800 520"
        className="w-full h-auto rounded-xl bg-[#070E1A] border border-slate-800/90 shadow-lg"
        role="group"
        aria-label="Diagrama interativo do interior do computador"
      >
        <defs>
          <pattern id="labGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
          <linearGradient id="caseMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#172235" />
            <stop offset="100%" stopColor="#0C1422" />
          </linearGradient>
        </defs>

        {/* Subtle technical grid */}
        <rect width="800" height="520" fill="url(#labGrid)" />

        {/* Desktop PC Case Chassis */}
        <rect x="44" y="28" width="712" height="464" rx="18" fill="url(#caseMetal)" stroke="#334155" strokeWidth="2.5" />
        <rect x="60" y="44" width="680" height="432" rx="12" fill="#09111E" stroke="#1E293B" strokeWidth="1.5" />
        {/* Case Drive Bay Divider & Feet */}
        <line x1="560" y1="44" x2="560" y2="476" stroke="#1E293B" strokeWidth="2" />
        <rect x="84" y="492" width="46" height="12" rx="4" fill="#1E293B" />
        <rect x="670" y="492" width="46" height="12" rx="4" fill="#1E293B" />
        {/* Front panel airflow vents */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="742" y={80 + i * 28} width="8" height="14" rx="2" fill="#1E293B" />
        ))}

        {/* ================================================================
            1. PLACA-MÃE (MOTHERBOARD)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('motherboard');
          return (
            <g
              onClick={() => handleClick('motherboard')}
              onMouseEnter={() => setHoveredId('motherboard')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 1' : 'Placa-Mãe (Motherboard)'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('motherboard');
                }
              }}
            >
              <rect
                x="130"
                y="68"
                width="395"
                height="378"
                rx="12"
                fill="#0D1F34"
                stroke={hs.stroke || '#1E4A6E'}
                strokeWidth={hs.strokeWidth || 2}
              />
              {/* Circuit trace pathways */}
              <path
                d="M168 110 H270 V165 M360 190 H445 M215 265 V380 H390 M360 235 V288 M440 265 H505"
                fill="none"
                stroke="#1E4B6E"
                strokeWidth="2.2"
              />
              {/* Rear I/O block */}
              <rect x="138" y="84" width="32" height="118" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
              {/* VRM Heatsinks */}
              <rect x="200" y="82" width="160" height="24" rx="4" fill="#162A44" stroke="#334155" />
              {/* Chipset */}
              <rect x="405" y="352" width="84" height="62" rx="6" fill="#162A44" stroke="#38BDF8" strokeOpacity="0.4" />
              {/* CMOS Battery */}
              <circle cx="204" cy="396" r="15" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
              {/* Selection tint overlay */}
              {hs.fillOpacity > 0 && (
                <rect x="130" y="68" width="395" height="378" rx="12" fill={hs.stroke} fillOpacity={hs.fillOpacity * 0.45} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            DATA & POWER CABLES (Background visual connectors)
           ================================================================ */}
        <path d="M518 220 C560 220, 565 235, 595 235" fill="none" stroke="#0EA5E9" strokeWidth="3.5" strokeOpacity="0.6" />
        <path d="M578 395 C552 395, 550 375, 515 375" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeOpacity="0.65" />
        <path d="M578 415 C540 415, 535 280, 515 280" fill="none" stroke="#94A3B8" strokeWidth="3" strokeOpacity="0.5" />

        {/* ================================================================
            2. PROCESSADOR (CPU)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('cpu');
          return (
            <g
              onClick={() => handleClick('cpu')}
              onMouseEnter={() => setHoveredId('cpu')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 2' : 'Processador (CPU)'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('cpu');
                }
              }}
            >
              {/* Socket frame */}
              <rect
                x="252"
                y="138"
                width="124"
                height="124"
                rx="10"
                fill="#112D3C"
                stroke={hs.stroke || '#38BDF8'}
                strokeWidth={hs.strokeWidth || 2}
              />
              {/* CPU metal heatspreader */}
              <rect x="270" y="156" width="88" height="88" rx="8" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
              <rect x="284" y="170" width="60" height="60" rx="5" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
              <circle cx="314" cy="200" r="14" fill="#0F172A" fillOpacity="0.22" stroke="#0284C7" strokeWidth="2" />
              {hs.fillOpacity > 0 && (
                <rect x="252" y="138" width="124" height="124" rx="10" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            3. MEMÓRIA RAM
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('ram');
          return (
            <g
              onClick={() => handleClick('ram')}
              onMouseEnter={() => setHoveredId('ram')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 3' : 'Memória RAM'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('ram');
                }
              }}
            >
              {/* Hit container */}
              <rect
                x="422"
                y="108"
                width="84"
                height="152"
                rx="8"
                fill="#091526"
                stroke={hs.stroke || '#1E3A5F'}
                strokeWidth={hs.strokeWidth || 1.5}
              />
              {/* 4 RAM sticks */}
              {[432, 450, 468, 486].map((x, idx) => (
                <g key={x}>
                  <rect x={x} y="118" width="11" height="132" rx="2.5" fill="#132B42" stroke="#38BDF8" strokeWidth="1" />
                  <rect x={x + 2} y="124" width="7" height="18" rx="1" fill={idx % 2 === 0 ? '#00E5FF' : '#10B981'} fillOpacity="0.7" />
                  <rect x={x + 2} y="150" width="7" height="22" rx="1" fill="#0F172A" />
                  <rect x={x + 2} y="178" width="7" height="22" rx="1" fill="#0F172A" />
                  <rect x={x + 2} y="206" width="7" height="22" rx="1" fill="#0F172A" />
                </g>
              ))}
              {hs.fillOpacity > 0 && (
                <rect x="422" y="108" width="84" height="152" rx="8" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            4. PLACA GRÁFICA (GPU)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('gpu');
          return (
            <g
              onClick={() => handleClick('gpu')}
              onMouseEnter={() => setHoveredId('gpu')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 4' : 'Placa Gráfica (GPU)'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('gpu');
                }
              }}
            >
              {/* PCIe Slot backing */}
              <rect x="190" y="286" width="190" height="10" rx="2" fill="#334155" />
              {/* GPU Card Body */}
              <rect
                x="150"
                y="296"
                width="332"
                height="74"
                rx="10"
                fill="#142338"
                stroke={hs.stroke || '#38BDF8'}
                strokeWidth={hs.strokeWidth || 2}
              />
              {/* Top glowing accent */}
              <rect x="172" y="302" width="286" height="4" rx="2" fill="#00E5FF" fillOpacity="0.75" />
              {/* Two GPU fans */}
              {[238, 396].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="336" r="26" fill="#09111E" stroke="#475569" strokeWidth="1.5" />
                  <circle cx={cx} cy="336" r="7" fill="#1E293B" stroke="#00E5FF" strokeWidth="1" />
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <path
                      key={deg}
                      d={`M ${cx} 336 Q ${cx + 12} 319 ${cx + 21} 334`}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="3"
                      strokeLinecap="round"
                      transform={`rotate(${deg} ${cx} 336)`}
                    />
                  ))}
                </g>
              ))}
              {hs.fillOpacity > 0 && (
                <rect x="150" y="296" width="332" height="74" rx="10" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            5. SISTEMA DE ARREFECIMENTO (VENTOINHA + DISSIPADOR)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('cooling');
          return (
            <g
              onClick={() => handleClick('cooling')}
              onMouseEnter={() => setHoveredId('cooling')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 5' : 'Sistema de Arrefecimento'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('cooling');
                }
              }}
            >
              {/* Rear case exhaust fan */}
              <rect
                x="72"
                y="112"
                width="82"
                height="112"
                rx="10"
                fill="#111F33"
                stroke={hs.stroke || '#38BDF8'}
                strokeWidth={hs.strokeWidth || 2}
              />
              <circle cx="113" cy="168" r="35" fill="#09111E" stroke="#38BDF8" strokeWidth="1.5" />
              <circle cx="113" cy="168" r="9" fill="#1E293B" stroke="#00E5FF" strokeWidth="1.5" />
              {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
                <path
                  key={deg}
                  d="M113 168 Q128 147 141 165"
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.85"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 113 168)`}
                />
              ))}
              {/* Heatsink airflow indicator fins on left of fan */}
              {[136, 152, 168, 184, 200].map((y) => (
                <line key={y} x1="76" y1={y} x2="84" y2={y} stroke="#475569" strokeWidth="2" />
              ))}
              {hs.fillOpacity > 0 && (
                <rect x="72" y="112" width="82" height="112" rx="10" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            6. ARMAZENAMENTO (SSD / DISCO)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('storage');
          return (
            <g
              onClick={() => handleClick('storage')}
              onMouseEnter={() => setHoveredId('storage')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 6' : 'Armazenamento (SSD / Disco)'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('storage');
                }
              }}
            >
              {/* Drive bay mounting plate */}
              <rect
                x="588"
                y="168"
                width="126"
                height="152"
                rx="10"
                fill="#112236"
                stroke={hs.stroke || '#10B981'}
                strokeWidth={hs.strokeWidth || 2}
              />
              {/* SSD visual housing */}
              <rect x="602" y="182" width="98" height="124" rx="6" fill="#0B1726" stroke="#1E3A5F" strokeWidth="1.5" />
              <rect x="616" y="198" width="70" height="44" rx="4" fill="#132942" stroke="#10B981" strokeOpacity="0.6" />
              <rect x="616" y="254" width="44" height="12" rx="2" fill="#1E293B" />
              <rect x="616" y="274" width="70" height="12" rx="2" fill="#1E293B" />
              {/* Connector tabs */}
              <rect x="582" y="226" width="8" height="22" rx="1" fill="#FBBF24" />
              {hs.fillOpacity > 0 && (
                <rect x="588" y="168" width="126" height="152" rx="10" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            7. FONTE DE ALIMENTAÇÃO (PSU)
           ================================================================ */}
        {(() => {
          const hs = getHighlightState('psu');
          return (
            <g
              onClick={() => handleClick('psu')}
              onMouseEnter={() => setHoveredId('psu')}
              onMouseLeave={() => setHoveredId(null)}
              className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hs.glowClass}`}
              style={{ filter: hs.filter }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={unlabeled ? 'Componente 7' : 'Fonte de Alimentação (PSU)'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick('psu');
                }
              }}
            >
              <rect
                x="574"
                y="358"
                width="150"
                height="104"
                rx="10"
                fill="#142034"
                stroke={hs.stroke || '#F59E0B'}
                strokeWidth={hs.strokeWidth || 2}
              />
              {/* Fan intake grill */}
              <circle cx="649" cy="410" r="34" fill="#09111E" stroke="#475569" strokeWidth="2" />
              <circle cx="649" cy="410" r="22" fill="none" stroke="#334155" strokeWidth="1.5" />
              <path d="M652 397 L642 411 H650 L646 423 L657 408 H649 Z" fill="#F59E0B" />
              {/* AC plug */}
              <rect x="716" y="394" width="12" height="32" rx="2" fill="#334155" />
              {hs.fillOpacity > 0 && (
                <rect x="574" y="358" width="150" height="104" rx="10" fill={hs.stroke} fillOpacity={hs.fillOpacity} pointerEvents="none" />
              )}
            </g>
          );
        })()}

        {/* ================================================================
            INTERACTIVE HOTSPOT PINS
           ================================================================ */}
        {COMPUTER_COMPONENTS.map((comp, index) => {
          const isSelected = selectedId === comp.id;
          const isExplored = exploredIds.includes(comp.id);
          const isCorrect = correctHighlightId === comp.id;
          const isIncorrect = incorrectHighlightId === comp.id;

          let pinFill = '#0F172A';
          let pinStroke = '#00E5FF';
          let textColor = '#E2E8F0';

          if (isCorrect) {
            pinFill = '#059669';
            pinStroke = '#34D399';
            textColor = '#FFFFFF';
          } else if (isIncorrect) {
            pinFill = '#D97706';
            pinStroke = '#FF9100';
            textColor = '#FFFFFF';
          } else if (isSelected) {
            pinFill = '#00E5FF';
            pinStroke = '#FFFFFF';
            textColor = '#04101E';
          } else if (!unlabeled && isExplored) {
            pinFill = '#064E3B';
            pinStroke = '#10B981';
            textColor = '#6EE7B7';
          }

          return (
            <g
              key={comp.id}
              transform={`translate(${comp.pinX}, ${comp.pinY})`}
              onClick={() => handleClick(comp.id)}
              onMouseEnter={() => setHoveredId(comp.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={disabled ? 'cursor-default' : 'cursor-pointer'}
              pointerEvents={disabled ? 'none' : 'all'}
            >
              {/* Invisible generous touch hit area (>=44px equivalent) */}
              <circle r="24" fill="transparent" />
              {/* Outer subtle ring when selected */}
              {isSelected && (
                <circle r="20" fill="none" stroke="#00E5FF" strokeWidth="1.5" strokeOpacity="0.6" />
              )}
              <circle
                r="14"
                fill={pinFill}
                stroke={pinStroke}
                strokeWidth="2.2"
              />
              {!unlabeled && isExplored && !isSelected && !isCorrect && !isIncorrect ? (
                <path
                  d="M-5 0 L-1.5 3.5 L5.5 -4"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={textColor}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {unlabeled ? '?' : index + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Hover label shown ONLY when labeled mode is active */}
      {!unlabeled && hoveredComponent && (
        <div
          className="pointer-events-none mt-2 flex items-center justify-between rounded-lg border border-slate-800 bg-[#0F172A]/95 px-3 py-2 text-xs text-slate-200"
          aria-live="polite"
        >
          <span className="font-semibold text-cyan-300">{hoveredComponent.name}</span>
          <span className="text-slate-400">Clica para abrir a explicação</span>
        </div>
      )}
    </div>
  );
};
