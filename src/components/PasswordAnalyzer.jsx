import { useState, useMemo, useRef } from 'react';
import {
  SearchCheck,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzePassword } from '../utils/passwordAnalyzer';
import StrengthMeter from './StrengthMeter';

export default function PasswordAnalyzer({ currentGeneratedPassword }) {
  const { t, incrementStat } = useApp();
  const [input, setInput] = useState('');
  const [showText, setShowText] = useState(false);
  const countedRef = useRef(false);

  const analysis = useMemo(() => analyzePassword(input), [input]);

  const handleChange = (val) => {
    setInput(val);
    if (val.trim().length > 0 && !countedRef.current) {
      countedRef.current = true;
      incrementStat('analyzed', 1);
    }
    if (val.trim().length === 0) {
      countedRef.current = false;
    }
  };

  const handleUseGenerated = () => {
    if (!currentGeneratedPassword) return;
    handleChange(currentGeneratedPassword);
    setShowText(true);
  };

  const badges = [
    { label: 'A–Z', active: analysis.hasUpper },
    { label: 'a–z', active: analysis.hasLower },
    { label: '0–9', active: analysis.hasNumbers },
    { label: '!@#$', active: analysis.hasSymbols },
  ];

  return (
    <section className="kv-surface rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 14%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            <SearchCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold sm:text-lg">{t.analyzer.title}</h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.analyzer.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentGeneratedPassword && (
            <button
              type="button"
              onClick={handleUseGenerated}
              className="kv-elevated kv-interactive inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
              style={{ color: 'var(--accent-secondary)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.analyzer.useGenerated}
            </button>
          )}
          {input && (
            <button
              type="button"
              onClick={() => handleChange('')}
              className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold hover:border-red-400/40 hover:text-red-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.analyzer.clear}
            </button>
          )}
        </div>
      </div>

      <div className="relative mb-4">
        <input
          type={showText ? 'text' : 'password'}
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={t.analyzer.placeholder}
          autoComplete="off"
          spellCheck="false"
          className="kv-elevated font-mono-code w-full rounded-xl py-3.5 pr-12 pl-4 text-sm outline-none sm:text-base"
          style={{ color: 'var(--text-primary)' }}
        />
        <button
          type="button"
          onClick={() => setShowText((v) => !v)}
          aria-label="Toggle visibility"
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {showText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {!input ? (
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {t.analyzer.emptyHint}
        </p>
      ) : (
        <div className="space-y-4">
          <StrengthMeter analysis={analysis} />

          <div className="flex flex-wrap items-center gap-2">
            {badges.map((b) => (
              <span
                key={b.label}
                className="font-mono-code rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all"
                style={{
                  borderColor: b.active
                    ? 'color-mix(in srgb, var(--accent-primary) 45%, transparent)'
                    : 'var(--border-subtle)',
                  backgroundColor: b.active
                    ? 'color-mix(in srgb, var(--accent-primary) 12%, transparent)'
                    : 'var(--bg-elevated)',
                  color: b.active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {b.label}
              </span>
            ))}
            <span
              className="font-mono-code ml-auto rounded-lg px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
            >
              {input.length} {t.history.chars}
            </span>
          </div>

          {analysis.warnings.length === 0 ? (
            <div
              className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent-primary) 35%, transparent)',
                backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                color: 'var(--accent-primary)',
              }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {t.analyzer.noWarnings}
            </div>
          ) : (
            <div
              className="space-y-2 rounded-xl border p-3.5"
              style={{
                borderColor: 'rgba(249, 115, 22, 0.28)',
                backgroundColor: 'rgba(249, 115, 22, 0.06)',
              }}
            >
              <p className="text-xs font-semibold text-amber-400">{t.analyzer.warningsTitle}</p>
              <ul className="space-y-1.5">
                {analysis.warnings.map((code) => (
                  <li
                    key={code}
                    className="flex items-start gap-2 text-xs"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{t.analyzer.warnings[code]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
