import React from 'react';
import { ComputerComponentId } from '../types/lab';

interface ComponentIllustrationProps {
  componentId: ComputerComponentId;
  className?: string;
}

/**
 * Ilustração vetorial isolada de cada componente, propositadamente SEM texto nem legendas,
 * para poder ser usada tanto no painel informativo como nos desafios de identificação visual.
 */
export const ComponentIllustration: React.FC<ComponentIllustrationProps> = ({
  componentId,
  className = 'w-full h-44',
}) => {
  switch (componentId) {
    case 'cpu':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de componente de processamento">
          <defs>
            <linearGradient id="cpuLid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="50%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <rect x="42" y="16" width="156" height="138" rx="14" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* Green/teal PCB substrate */}
          <rect x="58" y="28" width="124" height="114" rx="8" fill="#0D4A4E" stroke="#00E5FF" strokeWidth="1.5" />
          {/* Gold contact pins around edges */}
          {Array.from({ length: 10 }).map((_, idx) => (
            <React.Fragment key={idx}>
              <rect x={68 + idx * 10.5} y="22" width="5" height="6" rx="1" fill="#FBBF24" />
              <rect x={68 + idx * 10.5} y="142" width="5" height="6" rx="1" fill="#FBBF24" />
            </React.Fragment>
          ))}
          {Array.from({ length: 8 }).map((_, idx) => (
            <React.Fragment key={idx}>
              <rect x="52" y={40 + idx * 11.5} width="6" height="5" rx="1" fill="#FBBF24" />
              <rect x="182" y={40 + idx * 11.5} width="6" height="5" rx="1" fill="#FBBF24" />
            </React.Fragment>
          ))}
          {/* Heat spreader */}
          <rect x="74" y="42" width="92" height="86" rx="8" fill="url(#cpuLid)" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="86" y="54" width="68" height="62" rx="4" fill="#1E293B" fillOpacity="0.16" stroke="#334155" strokeWidth="1" />
          {/* Core circuit glyph */}
          <path d="M106 85 H134 M120 71 V99" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="120" cy="85" r="9" fill="none" stroke="#00E5FF" strokeWidth="2" />
          <polygon points="64,136 74,136 64,126" fill="#FBBF24" />
        </svg>
      );

    case 'ram':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de memória em barras">
          <rect x="16" y="20" width="208" height="130" rx="12" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* Stick 1 */}
          <g transform="translate(26, 42)">
            <rect x="0" y="0" width="188" height="36" rx="4" fill="#0F293A" stroke="#00E5FF" strokeWidth="1.4" />
            <rect x="6" y="4" width="176" height="4" rx="2" fill="#00E5FF" fillOpacity="0.65" />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={10 + i * 21.5} y="12" width="16" height="14" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            ))}
            {/* Gold teeth */}
            <rect x="8" y="32" width="76" height="6" rx="1" fill="#FBBF24" />
            <rect x="94" y="32" width="86" height="6" rx="1" fill="#FBBF24" />
          </g>
          {/* Stick 2 */}
          <g transform="translate(26, 94)">
            <rect x="0" y="0" width="188" height="36" rx="4" fill="#0F293A" stroke="#10B981" strokeWidth="1.4" />
            <rect x="6" y="4" width="176" height="4" rx="2" fill="#10B981" fillOpacity="0.65" />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={10 + i * 21.5} y="12" width="16" height="14" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            ))}
            <rect x="8" y="32" width="76" height="6" rx="1" fill="#FBBF24" />
            <rect x="94" y="32" width="86" height="6" rx="1" fill="#FBBF24" />
          </g>
        </svg>
      );

    case 'motherboard':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de placa principal de circuitos">
          <rect x="30" y="14" width="180" height="142" rx="10" fill="#0D192B" stroke="#00E5FF" strokeWidth="1.8" />
          {/* Copper traces */}
          <path d="M55 45 H110 V75 M110 75 H155 M55 110 H95 V85 M145 45 V125" stroke="#1E4E68" strokeWidth="2" fill="none" />
          {/* I/O shield */}
          <rect x="38" y="24" width="18" height="58" rx="3" fill="#334155" stroke="#64748B" />
          {/* CPU Socket */}
          <rect x="84" y="42" width="44" height="44" rx="4" fill="#162A45" stroke="#00E5FF" strokeWidth="1.5" />
          <rect x="93" y="51" width="26" height="26" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
          {/* RAM Slots */}
          {[148, 158, 168, 178].map((x) => (
            <rect key={x} x={x} y="32" width="5" height="62" rx="1" fill="#10B981" fillOpacity="0.8" />
          ))}
          {/* PCIe Slots */}
          <rect x="64" y="106" width="94" height="8" rx="2" fill="#00E5FF" fillOpacity="0.7" />
          <rect x="64" y="122" width="76" height="7" rx="2" fill="#475569" />
          {/* Chipset heatsink */}
          <rect x="150" y="108" width="38" height="32" rx="4" fill="#1E293B" stroke="#64748B" />
          {/* CMOS Battery */}
          <circle cx="54" cy="128" r="9" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
        </svg>
      );

    case 'gpu':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de placa de processamento de vídeo">
          <rect x="16" y="22" width="208" height="126" rx="12" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* Bracket */}
          <rect x="28" y="42" width="10" height="92" rx="2" fill="#94A3B8" />
          <rect x="24" y="42" width="16" height="7" rx="1" fill="#CBD5E1" />
          {/* Shroud */}
          <rect x="38" y="48" width="170" height="68" rx="8" fill="#132238" stroke="#00E5FF" strokeWidth="1.8" />
          {/* Dual fans */}
          {[84, 156].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="82" r="24" fill="#09111E" stroke="#38BDF8" strokeWidth="1.5" />
              <circle cx={cx} cy="82" r="7" fill="#1E293B" stroke="#00E5FF" strokeWidth="1.2" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path
                  key={deg}
                  d={`M ${cx} 82 Q ${cx + 12} 66 ${cx + 20} 80`}
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  transform={`rotate(${deg} ${cx} 82)`}
                />
              ))}
            </g>
          ))}
          {/* PCIe connector */}
          <rect x="58" y="116" width="84" height="9" rx="2" fill="#FBBF24" />
          {/* Accent light strip */}
          <rect x="52" y="51" width="140" height="3" rx="1.5" fill="#00E5FF" />
        </svg>
      );

    case 'storage':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de unidade de armazenamento">
          <rect x="36" y="22" width="168" height="126" rx="12" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* SSD Body */}
          <rect x="56" y="34" width="128" height="92" rx="8" fill="#112236" stroke="#10B981" strokeWidth="1.8" />
          {/* Internal geometric motif */}
          <rect x="72" y="48" width="96" height="52" rx="5" fill="#0B1626" stroke="#1E3A5F" />
          <rect x="86" y="60" width="24" height="28" rx="3" fill="#1E293B" stroke="#00E5FF" strokeWidth="1.2" />
          <rect x="118" y="60" width="36" height="12" rx="2" fill="#10B981" fillOpacity="0.6" />
          <rect x="118" y="76" width="36" height="12" rx="2" fill="#334155" />
          {/* Screws */}
          <circle cx="65" cy="43" r="2.5" fill="#64748B" />
          <circle cx="175" cy="43" r="2.5" fill="#64748B" />
          <circle cx="65" cy="117" r="2.5" fill="#64748B" />
          <circle cx="175" cy="117" r="2.5" fill="#64748B" />
          {/* SATA / Data connectors */}
          <rect x="72" y="126" width="38" height="9" rx="1.5" fill="#FBBF24" />
          <rect x="122" y="126" width="24" height="9" rx="1.5" fill="#FBBF24" />
        </svg>
      );

    case 'psu':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de unidade de energia">
          <rect x="24" y="20" width="192" height="130" rx="12" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* Metal enclosure */}
          <rect x="38" y="36" width="126" height="98" rx="6" fill="#141F33" stroke="#00E5FF" strokeWidth="1.6" />
          {/* Fan grille */}
          <circle cx="101" cy="85" r="36" fill="#0A101D" stroke="#475569" strokeWidth="2" />
          <circle cx="101" cy="85" r="25" fill="none" stroke="#334155" strokeWidth="1.5" />
          <circle cx="101" cy="85" r="14" fill="#1E293B" stroke="#00E5FF" strokeWidth="1.5" />
          {/* Lightning bolt energy icon */}
          <path d="M104 74 L95 86 H102 L98 96 L108 83 H101 Z" fill="#00E5FF" />
          {/* Power cables exiting right */}
          <path d="M164 56 C188 56, 186 42, 206 42" stroke="#F59E0B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M164 76 C192 76, 188 76, 208 76" stroke="#00E5FF" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M164 96 C190 96, 190 110, 208 110" stroke="#EF4444" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M164 114 C184 114, 186 130, 204 130" stroke="#94A3B8" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'cooling':
      return (
        <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustração de sistema de arrefecimento">
          <rect x="30" y="18" width="180" height="134" rx="12" fill="#0B1324" stroke="#1E293B" strokeWidth="2" />
          {/* Heatsink fins */}
          <g>
            {Array.from({ length: 9 }).map((_, i) => (
              <rect
                key={i}
                x={128 + i * 7}
                y="34"
                width="3.5"
                height="102"
                rx="1"
                fill="#64748B"
              />
            ))}
            <path d="M140 136 V144 H176 V136" fill="none" stroke="#F59E0B" strokeWidth="3.5" />
          </g>
          {/* Fan frame */}
          <rect x="46" y="32" width="92" height="106" rx="10" fill="#132238" stroke="#00E5FF" strokeWidth="1.8" />
          <circle cx="92" cy="85" r="36" fill="#09111E" stroke="#38BDF8" strokeWidth="1.6" />
          <circle cx="92" cy="85" r="10" fill="#1E293B" stroke="#00E5FF" strokeWidth="1.5" />
          {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
            <path
              key={deg}
              d="M92 85 Q109 62 122 82"
              fill="none"
              stroke="#00E5FF"
              strokeOpacity="0.85"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${deg} 92 85)`}
            />
          ))}
        </svg>
      );
  }
};
