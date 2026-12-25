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
      opacity: Math.max(0.18, 0.68 - r * 0.017),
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
      opacity: i < 4 ? 0.22 + rand() * 0.14 : 0.14 + rand() * 0.26,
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

  const splatLeft = useMemo(() => buildSplatterDrops(128, 118, 40, 165, 4291), []);
  const splatRight = useMemo(() => buildSplatterDrops(1310, 185, 34, 150, 9183), []);
  const splatBottom = useMemo(() => buildSplatterDrops(185, 810, 28, 130, 7741), []);

  return (
    <div className={`forensic-backdrop backdrop-${themeStyle}`} aria-hidden="true">
      {themeStyle === 'modern' && (
        <>
          <div className="modern-orb orb-a" />
          <div className="modern-orb orb-b" />
        </>
      )}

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
                  opacity={ridge.opacity * 0.65}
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
                  opacity={ridge.opacity * 0.58}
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
            </g>
          </>
        ) : (
          <g className="modern-wave-layer">
            {/* Soft, fluid organic contour waves echoing latent print ridges */}
            <path
              d="M-60 220 C 210 90, 480 340, 760 210 S 1260 60, 1500 190"
              stroke="currentColor"
              strokeWidth="1.25"
              opacity="0.34"
            />
            <path
              d="M-60 258 C 225 128, 495 376, 775 248 S 1270 100, 1500 228"
              stroke="currentColor"
              strokeWidth="1.05"
              opacity="0.24"
            />
            <path
              d="M-60 296 C 240 166, 510 412, 790 286 S 1280 140, 1500 266"
              stroke="currentColor"
              strokeWidth="0.9"
              opacity="0.16"
            />
            <path
              d="M-80 790 C 240 660, 560 900, 920 755 S 1320 640, 1520 740"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.26"
            />
            <path
              d="M-80 828 C 260 698, 580 936, 940 792 S 1335 678, 1520 778"
              stroke="currentColor"
              strokeWidth="0.95"
              opacity="0.16"
            />
          </g>
        )}
      </svg>

      {themeStyle === 'vintage' && <div className="vintage-paper-grain" />}
    </div>
  );
}
