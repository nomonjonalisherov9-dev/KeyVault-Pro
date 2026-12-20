import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const icon =
    toast.type === 'error' ? (
      <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
    ) : toast.type === 'info' ? (
      <Info className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
    ) : (
      <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
    );

  return (
    <div className="pointer-events-none fixed right-4 bottom-5 z-50 flex justify-end sm:right-6">
      <div
        key={toast.id}
        className="kv-surface flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-2xl"
        style={{
          borderColor:
            toast.type === 'error'
              ? 'rgba(239, 68, 68, 0.4)'
              : 'color-mix(in srgb, var(--accent-primary) 40%, var(--border-subtle))',
        }}
      >
        {icon}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
