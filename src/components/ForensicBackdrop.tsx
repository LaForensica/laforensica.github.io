import { useMemo } from 'react';
import type { ThemeStyle } from '../types';

interface Ridge {
  d: string;
  dash?: string;
  opacity: number;
  width: number;
}

function buildFingerprintRidges(cx: number, cy: number, rings: number, seedOffset = 0): Ridge[] {
  const ridges: Ridge[] = [];
  for (let r = 1; r <= rings; r += 1) {
    const baseRx = r * 7.2;
    const baseRy = r * 10.6;
    const steps = 68;
    const points: string[] = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * Math.PI * 2;
      const pinch = 1 + 0.085 * Math.sin(t + 0.4 + seedOffset) - 0.06 * Math.cos(2 * t);
      const wave =
        Math.sin(t * 3 + r * 0.42 + seedOffset) * 1.45 +
        Math.cos(t * 5 - r * 0.25) * 0.85;
      const topTaper = Math.sin(t) < 0 ? 1 + 0.09 * Math.sin(t) : 1 - 0.04 * Math.sin(t);
      const rx = (baseRx + wave) * pinch * topTaper;
      const ry = (baseRy + wave * 1.15) * (1 + 0.04 * Math.sin(t * 2 + seedOffset));
      const x = cx + Math.cos(t) * rx;
      const y = cy + Math.sin(t) * ry;
      points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }

    const pattern = (r + seedOffset) % 5;
    const dash =
      pattern === 0
        ? `${24 + r * 3} ${6 + (r % 4) * 2}`
        : pattern === 2
          ? `${38 + r * 2} 5 ${16 + r} 4`
          : pattern === 4
            ? `${54 + r * 4} 7`
            : undefined;

    ridges.push({
      d: points.join(' '),
      dash,
      opacity: Math.max(0.18, 0.7 - r * 0.017),
      width: r < 6 ? 1.5 : r < 14 ? 1.25 : 1.0,
    });
  }
  return ridges;
}

function buildSplatterDrops(
  originX: number,
  originY: number,
  count: number,
  spread: number,
  seedInit: number
) {
  let s = seedInit >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const drops: {
    cx: number;
    cy: number;
    r: number;
    rx?: number;
    ry?: number;
    rot?: number;
    opacity: number;
  }[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 1.55) * spread;
    const r = i < 4 ? 7 + rand() * 14 : i < 14 ? 2.4 + rand() * 5.2 : 0.7 + rand() * 2.1;
    const stretched = i % 3 === 0 && r > 1.8;
    drops.push({
      cx: originX + Math.cos(angle) * dist,
      cy: originY + Math.sin(angle) * dist * 0.85,
      r,
      rx: stretched ? r * (1.2 + rand() * 0.7) : undefined,
      ry: stretched ? r * (0.65 + rand() * 0.25) : undefined,
      rot: stretched ? (angle * 180) / Math.PI : undefined,
      opacity: i < 4 ? 0.24 + rand() * 0.14 : 0.15 + rand() * 0.28,
    });
  }
  return drops;
}

interface ForensicBackdropProps {
  themeStyle: ThemeStyle;
}

export function ForensicBackdrop({ themeStyle }: ForensicBackdropProps) {
  const heroRidges = useMemo(() => buildFingerprintRidges(720, 215, 28, 0), []);
  const cornerRidges = useMemo(() => buildFingerprintRidges(1280, 760, 22, 2.3), []);
  const leftRidges = useMemo(() => buildFingerprintRidges(110, 610, 18, 1.1), []);

  const splatLeft = useMemo(() => buildSplatterDrops(128, 118, 42, 165, 4291), []);
  const splatRight = useMemo(() => buildSplatterDrops(1310, 185, 36, 150, 9183), []);
  const splatBottom = useMemo(() => buildSplatterDrops(185, 810, 30, 130, 7741), []);

  return (
    <div className={`forensic-backdrop backdrop-${themeStyle}`} aria-hidden="true">
      {themeStyle === 'modern' && <div className="modern-dot-grid" />}

      <svg
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMin slice"
        className="forensic-svg"
        fill="none"
      >
        <defs>
          <radialGradient id="print-fade-hero" cx="50%" cy="22%" r="34%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="0.6" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-mask">
            <rect width="1440" height="960" fill="url(#print-fade-hero)" />
          </mask>
        </defs>

        {themeStyle === 'vintage' ? (
          <>
            <g mask="url(#hero-mask)" className="fp-layer fp-hero" transform="rotate(-14 720 215)">
              {heroRidges.map((ridge, i) => (
                <path
                  key={`hr-${i}`}
                  d={ridge.d}
                  stroke="currentColor"
                  strokeWidth={ridge.width}
                  strokeDasharray={ridge.dash}
                  strokeLinecap="round"
                  opacity={ridge.opacity}
                />
              ))}
            </g>

            <g className="fp-layer fp-ambient" transform="rotate(24 1280 760)">
              {cornerRidges.map((ridge, i) => (
                <path
                  key={`cr-${i}`}
                  d={ridge.d}
                  stroke="currentColor"
                  strokeWidth={ridge.width * 0.9}
                  strokeDasharray={ridge.dash}
                  strokeLinecap="round"
                  opacity={ridge.opacity * 0.68}
                />
              ))}
            </g>

            <g className="fp-layer fp-ambient" transform="rotate(-28 110 610)">
              {leftRidges.map((ridge, i) => (
                <path
                  key={`lr-${i}`}
                  d={ridge.d}
                  stroke="currentColor"
                  strokeWidth={ridge.width * 0.85}
                  strokeDasharray={ridge.dash}
                  strokeLinecap="round"
                  opacity={ridge.opacity * 0.6}
                />
              ))}
            </g>

            <g className="splatter-layer">
              {[...splatLeft, ...splatRight, ...splatBottom].map((d, i) =>
                d.rx && d.ry ? (
                  <ellipse
                    key={`sp-${i}`}
                    cx={d.cx}
                    cy={d.cy}
                    rx={d.rx}
                    ry={d.ry}
                    transform={`rotate(${d.rot ?? 0} ${d.cx} ${d.cy})`}
                    fill="currentColor"
                    opacity={d.opacity}
                  />
                ) : (
                  <circle
                    key={`sp-${i}`}
                    cx={d.cx}
                    cy={d.cy}
                    r={d.r}
                    fill="currentColor"
                    opacity={d.opacity}
                  />
                )
              )}
              <path
                d="M42 36 C 95 72, 145 104, 198 132"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeDasharray="10 8 4 12"
                strokeLinecap="round"
                opacity="0.2"
              />
              <path
                d="M1395 112 C 1345 148, 1295 178, 1255 215"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="8 10 3 9"
                strokeLinecap="round"
                opacity="0.18"
              />
            </g>
          </>
        ) : (
          <g className="modern-lab-layer">
            {/* Precision forensic calibration reticle & ruler lines */}
            <circle cx="720" cy="176" r="142" stroke="currentColor" strokeWidth="1" opacity="0.22" />
            <circle
              cx="720"
              cy="176"
              r="214"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="4 8"
              opacity="0.18"
            />
            <circle cx="720" cy="176" r="306" stroke="currentColor" strokeWidth="0.7" opacity="0.1" />
            <line x1="0" y1="176" x2="1440" y2="176" stroke="currentColor" strokeWidth="0.7" opacity="0.12" />
            <line x1="720" y1="0" x2="720" y2="960" stroke="currentColor" strokeWidth="0.7" opacity="0.08" />

            {/* Subtle technical print crosshairs on left/right margins */}
            <g className="modern-accent-ticks">
              <path d="M52 176h18M61 167v18" stroke="currentColor" strokeWidth="1.3" />
              <path d="M1370 176h18M1379 167v18" stroke="currentColor" strokeWidth="1.3" />
              <path d="M52 740h14M59 733v14" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
              <path d="M1374 740h14M1381 733v14" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
              <line x1="720" y1="18" x2="720" y2="30" stroke="currentColor" strokeWidth="1.3" opacity="0.6" />
              <line x1="720" y1="322" x2="720" y2="334" stroke="currentColor" strokeWidth="1.3" opacity="0.6" />
            </g>

            {/* Horizontal measurement ticks along the header axis */}
            {Array.from({ length: 29 }, (_, idx) => {
              const x = 160 + idx * 40;
              const tall = idx % 4 === 0;
              return (
                <line
                  key={`tk-${idx}`}
                  x1={x}
                  y1={tall ? 170 : 173}
                  x2={x}
                  y2={tall ? 182 : 179}
                  stroke="currentColor"
                  strokeWidth="0.8"
                  opacity={tall ? 0.24 : 0.12}
                />
              );
            })}
          </g>
        )}
      </svg>

      {themeStyle === 'vintage' && <div className="vintage-paper-grain" />}
    </div>
  );
}
