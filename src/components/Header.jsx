import { ShieldCheck, Sun, Moon, MousePointer2, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

const LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
];

export default function Header() {
  const {
    lang,
    setLang,
    t,
    themeMode,
    toggleTheme,
    customCursorEnabled,
    setCustomCursorEnabled,
  } = useApp();

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-main) 82%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg"
            style={{
              background:
                'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            }}
          >
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight sm:text-lg">KeyVault Pro</span>
              <span
                className="hidden items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium md:inline-flex"
                style={{
                  borderColor: 'color-mix(in srgb, var(--accent-primary) 35%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                  color: 'var(--accent-primary)',
                }}
              >
                <WifiOff className="h-3 w-3" />
                {t.offlineBadge}
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.brandSub}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-xl border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Language"
          >
            {LANGS.map((item) => {
              const isActive = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    isActive ? '' : 'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'var(--accent-primary)' : 'transparent',
                    color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCustomCursorEnabled((v) => !v)}
            title={customCursorEnabled ? t.cursorOn : t.cursorOff}
            className="kv-icon-btn hidden cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium sm:inline-flex"
            style={{
              backgroundColor: customCursorEnabled
                ? 'color-mix(in srgb, var(--accent-secondary) 14%, var(--bg-surface))'
                : 'var(--bg-surface)',
              borderColor: customCursorEnabled
                ? 'color-mix(in srgb, var(--accent-secondary) 45%, transparent)'
                : 'var(--border-subtle)',
              color: customCursorEnabled ? 'var(--accent-secondary)' : 'var(--text-secondary)',
            }}
          >
            <MousePointer2 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">
              {customCursorEnabled ? t.cursorOn : t.cursorOff}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={themeMode === 'dark' ? t.themeLight : t.themeDark}
            aria-label={themeMode === 'dark' ? t.themeLight : t.themeDark}
            className="kv-icon-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-sky-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
