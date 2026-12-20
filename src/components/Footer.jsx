import { ShieldCheck, Send, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer({ onOpenAdmin }) {
  const { t } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative z-10 mt-14 border-t"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 72%, transparent)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
              <span className="text-base font-bold">KeyVault Pro</span>
            </div>
            <p className="max-w-md text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t.footer.privacyNote}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.footer.authorLabel}:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Nomonjon Alisherov</strong>
            </div>
            <a
              href="https://t.me/nomonjon_alisherov"
              target="_blank"
              rel="noopener noreferrer"
              className="kv-elevated kv-interactive inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold hover:-translate-y-0.5"
              style={{ color: 'var(--accent-secondary)' }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>@nomonjon_alisherov</span>
            </a>
          </div>
        </div>

        <div
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[11px]"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span>
            © {year} KeyVault Pro · Nomonjon Alisherov. {t.footer.rights}
          </span>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1 text-[11px] font-medium opacity-75 transition-all hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] hover:opacity-100"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Settings className="h-3 w-3" />
            <span>{t.footer.adminButton}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
