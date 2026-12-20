import { useState } from 'react';
import { History, Eye, EyeOff, Copy, Trash2, ShieldOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import HighlightedPassword from './HighlightedPassword';

export default function HistoryPanel({ onCopy }) {
  const {
    t,
    history,
    removeHistoryEntry,
    clearHistory,
    saveHistory,
    setSaveHistory,
  } = useApp();
  const [revealedIds, setRevealedIds] = useState({});

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <section className="kv-surface rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <History className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold sm:text-lg">{t.history.title}</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.history.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            <span>{t.history.incognito}</span>
            <button
              type="button"
              role="switch"
              aria-checked={saveHistory}
              onClick={() => setSaveHistory((v) => !v)}
              className="relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition-colors"
              style={{
                backgroundColor: saveHistory ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span
                className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
                style={{ transform: saveHistory ? 'translateX(18px)' : 'translateX(3px)' }}
              />
            </button>
          </label>

          {history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-400 transition-all hover:brightness-110"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.history.clearAll}
            </button>
          )}
        </div>
      </div>

      {!saveHistory && (
        <div
          className="mb-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent-secondary) 35%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 10%, transparent)',
            color: 'var(--accent-secondary)',
          }}
        >
          <ShieldOff className="h-4 w-4 shrink-0" />
          {t.history.incognitoActive}
        </div>
      )}

      {history.length === 0 ? (
        <div
          className="rounded-xl border border-dashed py-8 text-center text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          {t.history.empty}
        </div>
      ) : (
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {history.map((item) => {
            const isRevealed = Boolean(revealedIds[item.id]);
            return (
              <div
                key={item.id}
                className="kv-elevated kv-interactive flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm">
                    {isRevealed ? (
                      <HighlightedPassword value={item.password} />
                    ) : (
                      <span
                        className="font-mono-code tracking-widest select-none"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {'••••••••••••'}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <span
                      className="rounded-md px-1.5 py-0.5 font-medium"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-secondary)' }}
                    >
                      {t.modes[item.mode] || item.mode}
                    </span>
                    <span>
                      {item.length} {t.history.chars}
                    </span>
                    <span>· {formatTime(item.createdAt)}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleReveal(item.id)}
                    className="kv-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent hover:text-[var(--text-primary)]"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                  >
                    {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(item.password)}
                    className="kv-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHistoryEntry(item.id)}
                    className="kv-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-red-400 hover:border-red-400/40"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
