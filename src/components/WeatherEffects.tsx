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

    // Skip fetching if fresh cache already exists.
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

    // Fetch lazily after initial paint so first load stays instant.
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
        const tempC = typeof wx.current?.temperature_2m === 'number' ? Math.round(wx.current.temperature_2m) : null;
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

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
}

interface WeatherEffectsProps {
  kind: WeatherKind;
  colorMode: ColorMode;
}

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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
          ? isNarrow ? 22 : 38
          : kind === 'rain'
            ? isNarrow ? 20 : 34
            : kind === 'stars'
              ? isNarrow ? 24 : 42
              : isNarrow ? 12 : 18;

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * (kind === 'stars' ? height * 0.72 : height),
        r:
          kind === 'snow'
            ? 1.4 + Math.random() * 2.4
            : kind === 'rain'
              ? 10 + Math.random() * 14
              : kind === 'stars'
                ? 0.7 + Math.random() * 1.45
                : 1.5 + Math.random() * 2.6,
        vx:
          kind === 'snow'
            ? (Math.random() - 0.5) * 0.25
            : kind === 'rain'
              ? -1.4
              : (Math.random() - 0.5) * 0.14,
        vy:
          kind === 'snow'
            ? 0.35 + Math.random() * 0.7
            : kind === 'rain'
              ? 5.2 + Math.random() * 3.8
              : kind === 'stars'
                ? 0
                : -0.08 - Math.random() * 0.12,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let t = 0;
    const isLight = colorMode === 'day';

    const draw = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      if (kind === 'snow') {
        const rgb = isLight ? '100, 116, 139' : '240, 244, 252';
        for (const p of particles) {
          p.x += p.vx + Math.sin(t + p.phase) * 0.28;
          p.y += p.vy;
          if (p.y > height + 6) {
            p.y = -6;
            p.x = Math.random() * width;
          }
          if (p.x > width + 6) p.x = -6;
          if (p.x < -6) p.x = width + 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(isLight ? p.alpha * 0.5 : p.alpha * 0.62).toFixed(3)})`;
          ctx.fill();
        }
      } else if (kind === 'rain') {
        const rgb = isLight ? '71, 85, 105' : '186, 206, 232';
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > height + p.r) {
            p.y = -p.r - Math.random() * 40;
            p.x = Math.random() * (width + 80);
          }
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.r * 0.24, p.y + p.r);
          ctx.strokeStyle = `rgba(${rgb}, ${(isLight ? p.alpha * 0.28 : p.alpha * 0.34).toFixed(3)})`;
          ctx.stroke();
        }
      } else if (kind === 'stars') {
        const rgb = isLight ? '139, 100, 56' : '255, 245, 224';
        for (const p of particles) {
          const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(isLight ? p.alpha * twinkle * 0.22 : p.alpha * twinkle * 0.72).toFixed(3)})`;
          ctx.fill();
        }
      } else if (kind === 'sunshine') {
        const rgb = isLight ? '217, 155, 62' : '245, 198, 120';
        for (const p of particles) {
          p.x += p.vx + Math.sin(t * 0.7 + p.phase) * 0.16;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          const pulse = 0.55 + 0.45 * Math.sin(t * 0.9 + p.phase);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(isLight ? p.alpha * pulse * 0.3 : p.alpha * pulse * 0.24).toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [kind, colorMode]);

  if (kind === 'off') return null;

  return (
    <div className={`weather-layer weather-${kind}`} aria-hidden="true">
      {kind === 'sunshine' && <div className="weather-sun-bloom" />}
      {kind === 'stars' && <div className="weather-moon-bloom" />}
      {kind === 'clouds' && <div className="weather-mist-band" />}
      {kind !== 'clouds' && <canvas ref={canvasRef} className="weather-canvas" />}
    </div>
  );
}
