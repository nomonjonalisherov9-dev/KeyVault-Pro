import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  BookOpen,
  KeyRound,
  AlertTriangle,
  Lock,
  ClipboardCheck,
  Wifi,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ICON_MAP = {
  ShieldCheck,
  BookOpen,
  KeyRound,
  AlertTriangle,
  Lock,
  ClipboardCheck,
  Wifi,
  Sparkles,
};

export default function SecurityTipsSlider() {
  const { tips, lang, t, visualConfig } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);

  const count = tips.length;
  const intervalMs = Math.max(2, Number(visualConfig.sliderAutoPlaySeconds) || 6) * 1000;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  const goNext = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((prev) => (prev + 1) % count);
    setProgress(0);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
    setProgress(0);
  }, [count]);

  useEffect(() => {
    if (!isPlaying || isHovered || count <= 1) return undefined;
    const tick = 50;
    const step = (tick / intervalMs) * 100;
    const id = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIndex((idx) => (idx + 1) % count);
          return 0;
        }
        return prev + step;
      });
    }, tick);
    return () => clearInterval(id);
  }, [isPlaying, isHovered, count, intervalMs]);

  if (count === 0) return null;

  const currentTip = tips[activeIndex] || tips[0];
  const Icon = ICON_MAP[currentTip.icon] || ShieldCheck;

  const getLocalized = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.uz || obj.en || '';
  };

  return (
    <section
      className="kv-surface overflow-hidden rounded-2xl p-5 sm:p-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold sm:text-lg">{t.tips.sectionTitle}</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t.tips.sectionSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            title={isPlaying ? t.tips.pause : t.tips.play}
            className="kv-elevated kv-icon-btn inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
            style={{ color: isPlaying ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isPlaying ? t.tips.pause : t.tips.play}</span>
          </button>

          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous tip"
            className="kv-elevated kv-icon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
            style={{ color: 'var(--text-primary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next tip"
            className="kv-elevated kv-icon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
            style={{ color: 'var(--text-primary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="kv-elevated relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          key={currentTip.id}
          className="flex flex-col gap-4 sm:flex-row sm:items-start"
        >
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
            style={{
              background:
                'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            }}
          >
            <Icon className="h-6 w-6" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, transparent)',
                  color: 'var(--accent-secondary)',
                }}
              >
                {getLocalized(currentTip.tag)}
              </span>
              <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
            </div>

            <h3 className="text-base font-bold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
              {getLocalized(currentTip.title)}
            </h3>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {getLocalized(currentTip.description)}
            </p>
          </div>
        </div>

        <div
          className="mt-5 h-1 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-75 ease-linear"
            style={{
              width: `${progress}%`,
              background:
                'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {tips.map((tip, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={tip.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => {
                setActiveIndex(idx);
                setProgress(0);
              }}
              className="h-2 cursor-pointer rounded-full transition-all duration-300"
              style={{
                width: active ? '26px' : '8px',
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
