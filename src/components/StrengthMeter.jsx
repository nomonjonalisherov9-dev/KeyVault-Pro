import { ShieldAlert, Shield, ShieldCheck, Cpu, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCrackTime } from '../utils/passwordAnalyzer';

const LEVEL_COLORS = ['#EF4444', '#F97316', '#EAB308', '#10B981', '#06B6D4'];

export default function StrengthMeter({ analysis, compact = false }) {
  const { t } = useApp();
  const s = t.strength;

  if (!analysis) return null;

  const activeSegments = analysis.entropy === 0 ? 0 : analysis.score + 1;
  const label = s[analysis.levelKey] || s.veryWeak;
  const crackTime = formatCrackTime(analysis.effectiveEntropy, s);

  const Icon =
    analysis.score >= 3 ? ShieldCheck : analysis.score >= 2 ? Shield : ShieldAlert;

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3.5'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 shrink-0" style={{ color: analysis.color }} />
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {s.label}:
          </span>
          <span
            className="rounded-md px-2 py-0.5 text-xs font-bold"
            style={{
              backgroundColor: `${analysis.color}1F`,
              color: analysis.color,
            }}
          >
            {label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
            <Cpu className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>{s.entropy}:</span>
            <strong className="font-mono-code" style={{ color: 'var(--text-primary)' }}>
              {analysis.effectiveEntropy} {s.bits}
            </strong>
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={s.gpuNote}
            style={{ color: 'var(--text-secondary)' }}
          >
            <Clock className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>{s.crackTime}:</span>
            <strong style={{ color: 'var(--text-primary)' }}>{crackTime}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {LEVEL_COLORS.map((segColor, idx) => {
          const filled = idx < activeSegments;
          return (
            <div
              key={segColor}
              className="h-2 overflow-hidden rounded-full transition-all duration-300"
              style={{
                backgroundColor: filled ? analysis.color : 'var(--bg-elevated)',
                boxShadow: filled ? `0 0 10px ${analysis.color}55` : 'none',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
