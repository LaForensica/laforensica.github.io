import { useEffect, useRef, useState } from 'react';
import { Cloud, CloudRain, CloudSnow, Sparkles, Sun, X } from 'lucide-react';
import type { ColorMode } from '../types';

export type WeatherKind = 'snow' | 'rain' | 'sunshine' | 'stars' | 'clouds' | 'off';
export type WeatherPref = 'auto' | 'snow' | 'rain' | 'sunshine' | 'stars' | 'off';

export interface WeatherState {
  kind: WeatherKind;
  tempC: number | null;
  label: string;
}

const CACHE_KEY = 'la-forensica-weather-cache-v1';
const PREF_KEY = 'la-forensica-weather-pref-v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

interface CachedWeather {
  fetchedAt: number;
  kind: WeatherKind;
  tempC: number | null;
  label: string;
}

function clockFallback(): WeatherState {
  const hour = new Date().getHours();
  if (hour >= 19 || hour < 6) {
    return { kind: 'stars', tempC: null, label: 'Night' };
  }
  return { kind: 'sunshine', tempC: null, label: 'Daylight' };
}

function mapWmoToWeather(code: number, isDay: number, tempC: number): Omit<CachedWeather, 'fetchedAt'> {
  if ((code >= 71 && code <= 77) || code === 85 || code === 86 || (tempC <= 1 && code >= 51)) {
    return { kind: 'snow', tempC, label: 'Snow' };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) {
    return { kind: 'rain', tempC, label: code >= 95 ? 'Storm' : code < 60 ? 'Drizzle' : 'Rain' };
  }
  if (isDay === 0) {
    return { kind: 'stars', tempC, label: code <= 1 ? 'Clear' : 'Night' };
  }
  if (code === 2 || code === 3 || code === 45 || code === 48) {
    return { kind: 'clouds', tempC, label: code >= 45 ? 'Mist' : 'Cloudy' };
  }
  return { kind: 'sunshine', tempC, label: tempC >= 28 ? 'Sunny' : 'Clear' };
}

export function loadWeatherPref(): WeatherPref {
  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (raw && ['auto', 'snow', 'rain', 'sunshine', 'stars', 'off'].includes(raw)) {
      return raw as WeatherPref;
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'auto';
}

export function saveWeatherPref(pref: WeatherPref): void {
  try {
    window.localStorage.setItem(PREF_KEY, pref);
  } catch {
    // Ignore storage access errors.
  }
}

export function useLiveWeather(pref: WeatherPref): WeatherState {
  const [autoState, setAutoState] = useState<WeatherState>(() => {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CachedWeather;
        if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS && parsed.kind) {
          return { kind: parsed.kind, tempC: parsed.tempC, label: parsed.label };
        }
      }
    } catch {
      // Ignore invalid cache.
    }
    return clockFallback();
  });

  useEffect(() => {
    if (pref !== 'auto') return;

    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CachedWeather;
        if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) return;
      }
    } catch {
      // Proceed to fetch.
    }

    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);

    const starter = window.setTimeout(async () => {
      try {
        const geoRes = await fetch('https://get.geojs.io/v1/ip/geo.json', {
          signal: controller.signal,
        });
        if (!geoRes.ok) return;
        const geo = (await geoRes.json()) as { latitude?: string; longitude?: string };
        const lat = Number(geo.latitude);
        const lon = Number(geo.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        const wxRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,weather_code,is_day`,
          { signal: controller.signal }
        );
        if (!wxRes.ok) return;
        const wx = (await wxRes.json()) as {
          current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
        };
        const code = wx.current?.weather_code;
        const isDay = wx.current?.is_day ?? 1;
        const tempC =
          typeof wx.current?.temperature_2m === 'number' ? Math.round(wx.current.temperature_2m) : null;
        if (typeof code !== 'number' || cancelled) return;

        const mapped = mapWmoToWeather(code, isDay, tempC ?? 20);
        const next: CachedWeather = { ...mapped, tempC, fetchedAt: Date.now() };
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors.
        }
        if (!cancelled) {
          setAutoState({ kind: next.kind, tempC: next.tempC, label: next.label });
        }
      } catch {
        // Silent fallback to local-clock atmosphere when blocked or offline.
      }
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(starter);
      controller.abort();
    };
  }, [pref]);

  if (pref === 'off') return { kind: 'off', tempC: autoState.tempC, label: 'Off' };
  if (pref !== 'auto') {
    const labels: Record<Exclude<WeatherPref, 'auto' | 'off'>, string> = {
      snow: 'Snow',
      rain: 'Rain',
      sunshine: 'Sun',
      stars: 'Stars',
    };
    return { kind: pref, tempC: autoState.tempC, label: labels[pref] };
  }
  return autoState;
}

export function WeatherIcon({ kind, size = 12 }: { kind: WeatherKind; size?: number }) {
  switch (kind) {
    case 'snow':
      return <CloudSnow size={size} aria-hidden="true" />;
    case 'rain':
      return <CloudRain size={size} aria-hidden="true" />;
    case 'sunshine':
      return <Sun size={size} aria-hidden="true" />;
    case 'clouds':
      return <Cloud size={size} aria-hidden="true" />;
    case 'stars':
      return <Sparkles size={size} aria-hidden="true" />;
    default:
      return <X size={size} aria-hidden="true" />;
  }
}

interface Ledge {
  left: number;
  right: number;
  top: number;
  el: Element;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
  depth: number; // 0 = background, 1 = interactive foreground
  tint: number;
}

interface SnowPuff {
  xOffset: number; // relative to ledge left so it tracks smooth scrolls
  ledgeIdx: number;
  r: number;
  life: number;
  maxLife: number;
  alpha: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
}

interface Ripple {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface WeatherEffectsProps {
  kind: WeatherKind;
  colorMode: ColorMode;
}

const LEDGE_SELECTOR =
  '.overview-tile, .spotlight-card, .activity-panel, .toolbar, .sidebar, .shelf-plank, .book-card, .table-wrap, .recent-strip';

export function WeatherEffects({ kind, colorMode }: WeatherEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || kind === 'off' || kind === 'clouds') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let ledges: Ledge[] = [];
    let ledgesDirty = true;
    let lastLedgeMeasure = 0;
    let puffs: SnowPuff[] = [];
    let splashes: SplashDrop[] = [];
    let ripples: Ripple[] = [];
    let shooter: ShootingStar | null = null;
    let nextShooterAt = 4.5 + Math.random() * 4;

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    const measureLedges = () => {
      const nodes = document.querySelectorAll(LEDGE_SELECTOR);
      const next: Ledge[] = [];
      for (const el of nodes) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 90 || rect.top < 12 || rect.top > height - 8) continue;
        const inset = el.classList.contains('shelf-plank') ? 10 : 22;
        next.push({ left: rect.left + inset, right: rect.right - inset, top: rect.top, el });
      }
      ledges = next;
      // Drop puffs whose ledge index shifted or disappeared on layout change.
      puffs = puffs.filter((p) => p.ledgeIdx < ledges.length);
      ledgesDirty = false;
      lastLedgeMeasure = performance.now();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isNarrow = width < 640;
      const count =
        kind === 'snow'
          ? isNarrow ? 34 : 62
          : kind === 'rain'
            ? isNarrow ? 32 : 58
            : kind === 'stars'
              ? isNarrow ? 40 : 76
              : isNarrow ? 18 : 30;

      particles = Array.from({ length: count }, (_, i) => {
        const depth = i % 3 === 0 ? 0 : 1; // ~2/3 interact with cards
        return {
          x: Math.random() * width,
          y: Math.random() * (kind === 'stars' ? height * 0.8 : height),
          r:
            kind === 'snow'
              ? depth ? 2.1 + Math.random() * 2.4 : 1.1 + Math.random() * 1.1
              : kind === 'rain'
                ? depth ? 15 + Math.random() * 16 : 9 + Math.random() * 8
                : kind === 'stars'
                  ? 0.8 + Math.random() * (i < 10 ? 1.85 : 1.35)
                  : 1.8 + Math.random() * 3.4,
          vx:
            kind === 'snow'
              ? (Math.random() - 0.5) * 0.35
              : kind === 'rain'
                ? depth ? -2.1 : -1.2
                : (Math.random() - 0.5) * 0.18,
          vy:
            kind === 'snow'
              ? depth ? 0.65 + Math.random() * 0.95 : 0.32 + Math.random() * 0.45
              : kind === 'rain'
                ? depth ? 8.2 + Math.random() * 4.5 : 5.2 + Math.random() * 2.6
                : kind === 'stars'
                  ? 0
                  : -0.14 - Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          alpha: depth ? 0.46 + Math.random() * 0.46 : 0.22 + Math.random() * 0.28,
          depth,
          tint: Math.random(),
        };
      });

      puffs = [];
      splashes = [];
      ripples = [];
      ledgesDirty = true;
    };

    const markDirty = () => {
      ledgesDirty = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointer.active) {
        pointer.vx = Math.max(-18, Math.min(18, e.clientX - pointer.x));
        pointer.vy = Math.max(-18, Math.min(18, e.clientY - pointer.y));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    resize();
    measureLedges();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', markDirty, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let t = 0;
    const isLight = colorMode === 'day';

    const draw = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      const now = performance.now();
      if (ledgesDirty || now - lastLedgeMeasure > 1400) {
        measureLedges();
      }

      t += 0.016;
      pointer.vx *= 0.86;
      pointer.vy *= 0.86;
      ctx.clearRect(0, 0, width, height);

      if (kind === 'snow') {
        const rgb = isLight ? '94, 114, 142' : '240, 245, 255';
        const rimHighlight = isLight ? 'rgba(120, 146, 180, 0.55)' : 'rgba(235, 243, 255, 0.72)';

        for (const p of particles) {
          const prevY = p.y;
          let gust = 0;
          if (pointer.active && p.depth) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 11000 && d2 > 4) {
              const force = (1 - Math.sqrt(d2) / 105) * 0.85;
              gust = (dx / Math.sqrt(d2)) * force + pointer.vx * force * 0.16;
              p.vy = Math.max(0.25, p.vy - (dy < 0 ? force * 0.04 : 0));
            }
          }

          p.x += p.vx + Math.sin(t * 0.95 + p.phase) * 0.42 + gust;
          p.y += p.vy;

          // Check soft landing along visible card/shelf top edges.
          if (p.depth && p.y > 40 && puffs.length < 130) {
            let landed = false;
            for (let i = 0; i < ledges.length; i += 1) {
              const l = ledges[i];
              if (prevY <= l.top + 1 && p.y >= l.top && p.x >= l.left && p.x <= l.right) {
                if (Math.random() < 0.36) {
                  puffs.push({
                    xOffset: p.x - l.left,
                    ledgeIdx: i,
                    r: p.r * (1.25 + Math.random() * 0.65),
                    life: 0,
                    maxLife: 10 + Math.random() * 8,
                    alpha: Math.min(0.82, p.alpha + 0.18),
                  });
                  p.y = -8;
                  p.x = Math.random() * width;
                  landed = true;
                  break;
                }
              }
            }
            if (landed) continue;
          }

          if (p.y > height + 8) {
            p.y = -8;
            p.x = Math.random() * width;
          }
          if (p.x > width + 8) p.x = -8;
          if (p.x < -8) p.x = width + 8;

          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
          const a = isLight ? p.alpha * 0.62 : p.alpha * 0.8;
          glow.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
          glow.addColorStop(0.55, `rgba(${rgb}, ${(a * 0.45).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Render settled snow puffs hugging card/shelf top rims.
        for (let i = puffs.length - 1; i >= 0; i -= 1) {
          const puff = puffs[i];
          const l = ledges[puff.ledgeIdx];
          if (!l) {
            puffs.splice(i, 1);
            continue;
          }
          puff.life += 0.016;
          const px = l.left + puff.xOffset;
          const py = l.top + 0.5;
          if (pointer.active && Math.hypot(px - pointer.x, py - pointer.y) < 42) {
            puff.life += 0.35; // brushing cursor melts/sweeps flakes gently
          }
          if (puff.life >= puff.maxLife) {
            puffs.splice(i, 1);
            continue;
          }
          const fade =
            puff.life < 0.6
              ? puff.life / 0.6
              : puff.life > puff.maxLife - 2.2
                ? (puff.maxLife - puff.life) / 2.2
                : 1;
          ctx.fillStyle = rimHighlight;
          ctx.globalAlpha = Math.max(0, Math.min(1, fade * puff.alpha));
          ctx.beginPath();
          ctx.ellipse(px, py, puff.r * 1.9, puff.r * 0.62, 0, Math.PI, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (kind === 'rain') {
        const rgb = isLight ? '68, 86, 114' : '190, 214, 242';
        ctx.lineCap = 'round';

        for (const p of particles) {
          const prevY = p.y + p.r;
          const windX = pointer.active && p.depth ? pointer.vx * 0.12 : 0;
          p.x += p.vx + windX;
          p.y += p.vy;
          const tipY = p.y + p.r;

          if (p.depth && tipY > 30) {
            let hit = false;
            for (let i = 0; i < ledges.length; i += 1) {
              const l = ledges[i];
              if (prevY <= l.top + 2 && tipY >= l.top && p.x >= l.left && p.x <= l.right) {
                if (splashes.length < 90 && Math.random() < 0.62) {
                  const n = Math.random() < 0.5 ? 2 : 3;
                  for (let k = 0; k < n; k += 1) {
                    splashes.push({
                      x: p.x,
                      y: l.top,
                      vx: (Math.random() - 0.5) * 2.2,
                      vy: -(1.1 + Math.random() * 1.6),
                      life: 0,
                      maxLife: 0.34 + Math.random() * 0.16,
                      r: 0.9 + Math.random() * 0.7,
                    });
                  }
                  ripples.push({ x: p.x, y: l.top, life: 0, maxLife: 0.32 });
                }
                p.y = -p.r - Math.random() * 35;
                p.x = Math.random() * (width + 110);
                hit = true;
                break;
              }
            }
            if (hit) continue;
          }

          if (p.y > height + p.r || p.x < -30) {
            p.y = -p.r - Math.random() * 45;
            p.x = Math.random() * (width + 110);
          }

          ctx.lineWidth = p.depth ? 1.25 : 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.r * 0.24, p.y + p.r);
          const a = isLight ? p.alpha * 0.44 : p.alpha * 0.52;
          ctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
          ctx.stroke();
        }

        // Tiny bouncing splash droplets on card top edges
        for (let i = splashes.length - 1; i >= 0; i -= 1) {
          const s = splashes[i];
          s.life += 0.016;
          if (s.life >= s.maxLife) {
            splashes.splice(i, 1);
            continue;
          }
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.13;
          const a = (1 - s.life / s.maxLife) * (isLight ? 0.55 : 0.72);
          ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Delicate horizontal impact ripple along card top edge
        ctx.lineWidth = 1;
        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          const rp = ripples[i];
          rp.life += 0.016;
          if (rp.life >= rp.maxLife) {
            ripples.splice(i, 1);
            continue;
          }
          const prog = rp.life / rp.maxLife;
          const halfW = 3 + prog * 12;
          ctx.strokeStyle = `rgba(${rgb}, ${((1 - prog) * (isLight ? 0.42 : 0.55)).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(rp.x - halfW, rp.y);
          ctx.lineTo(rp.x + halfW, rp.y);
          ctx.stroke();
        }
      } else if (kind === 'stars') {
        const pxShift = pointer.active ? (pointer.x / width - 0.5) * -14 : 0;
        const pyShift = pointer.active ? (pointer.y / height - 0.5) * -8 : 0;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.2 + p.tint * 1.4) + p.phase));
          const sx = p.x + pxShift * (p.depth ? 1 : 0.4);
          const sy = p.y + pyShift * (p.depth ? 1 : 0.4);
          const color = isLight
            ? '142, 102, 56'
            : p.tint > 0.72
              ? '255, 226, 178'
              : p.tint < 0.25
                ? '196, 218, 255'
                : '255, 248, 232';
          const a = isLight ? p.alpha * twinkle * 0.35 : p.alpha * twinkle * 0.92;

          ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
          ctx.fill();

          // Soft 4-point cross sparkle on the brightest hero stars
          if (!isLight && i < 10 && twinkle > 0.72) {
            const sp = p.r * 3.1 * twinkle;
            ctx.strokeStyle = `rgba(${color}, ${(a * 0.55).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(sx - sp, sy);
            ctx.lineTo(sx + sp, sy);
            ctx.moveTo(sx, sy - sp);
            ctx.lineTo(sx, sy + sp);
            ctx.stroke();
          }
        }

        // Occasional graceful shooting star across the upper sky
        if (!shooter && t >= nextShooterAt && !isLight) {
          shooter = {
            x: width * (0.18 + Math.random() * 0.55),
            y: height * (0.04 + Math.random() * 0.16),
            vx: 6.5 + Math.random() * 3.5,
            vy: 2.2 + Math.random() * 1.4,
            len: 95 + Math.random() * 55,
            life: 0,
            maxLife: 0.78,
          };
          nextShooterAt = t + 6.5 + Math.random() * 5;
        }

        if (shooter) {
          shooter.life += 0.016;
          shooter.x += shooter.vx;
          shooter.y += shooter.vy;
          const prog = shooter.life / shooter.maxLife;
          const alpha = Math.sin(prog * Math.PI) * 0.85;
          const tailX = shooter.x - shooter.vx * (shooter.len / 8);
          const tailY = shooter.y - shooter.vy * (shooter.len / 8);
          const grad = ctx.createLinearGradient(shooter.x, shooter.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 250, 236, ${alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 250, 236, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(shooter.x, shooter.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          if (shooter.life >= shooter.maxLife) shooter = null;
        }
      } else if (kind === 'sunshine') {
        const rgb = isLight ? '218, 152, 48' : '248, 202, 118';
        for (const p of particles) {
          let driftX = 0;
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 9000 && d2 > 4) {
              driftX = (dx / Math.sqrt(d2)) * 0.6;
            }
          }
          p.x += p.vx + Math.sin(t * 0.8 + p.phase) * 0.24 + driftX;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          const pulse = 0.55 + 0.45 * Math.sin(t * 1.1 + p.phase);
          const a = isLight ? p.alpha * pulse * 0.52 : p.alpha * pulse * 0.42;
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
          glow.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
          glow.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', markDirty);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [kind, colorMode]);

  if (kind === 'off') return null;

  return (
    <div className={`weather-layer weather-${kind}`} aria-hidden="true">
      {kind === 'sunshine' && (
        <>
          <div className="weather-sun-bloom" />
          <div className="weather-sun-rays" />
        </>
      )}
      {kind === 'stars' && (
        <>
          <div className="weather-moon-bloom" />
          <div className="weather-moon-crescent" />
        </>
      )}
      {kind === 'clouds' && (
        <>
          <div className="weather-mist-band mist-1" />
          <div className="weather-mist-band mist-2" />
        </>
      )}
      {kind !== 'clouds' && <canvas ref={canvasRef} className="weather-canvas" />}
    </div>
  );
}
