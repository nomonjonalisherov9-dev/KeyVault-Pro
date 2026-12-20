import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Shuffle,
  BookOpen,
  Hash,
  Code2,
  Layers,
  RefreshCw,
  Copy,
  Check,
  QrCode,
  Wifi,
  Download,
  ClipboardX,
  Keyboard,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  generateRandomPassword,
  generatePassphrase,
  generatePin,
  generateDeveloperKey,
  getRandomScrambleChar,
} from '../utils/cryptoGenerator';
import { analyzePassword } from '../utils/passwordAnalyzer';
import HighlightedPassword from './HighlightedPassword';
import StrengthMeter from './StrengthMeter';

const MODE_TABS = [
  { id: 'random', icon: Shuffle },
  { id: 'passphrase', icon: BookOpen },
  { id: 'pin', icon: Hash },
  { id: 'developer', icon: Code2 },
  { id: 'bulk', icon: Layers },
];

const LENGTH_PRESETS = [12, 16, 24, 32];
const BULK_COUNTS = [5, 10, 20, 50];
const SEPARATORS = [
  { val: '-', label: '-' },
  { val: '_', label: '_' },
  { val: '.', label: '.' },
  { val: ',', label: ',' },
  { val: ' ', labelKey: 'space' },
];

function SwitchRow({ label, checked, onChange }) {
  return (
    <label
      className="kv-elevated kv-interactive flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium sm:text-sm"
      style={{ color: 'var(--text-primary)' }}
    >
      <span className="leading-snug">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors"
        style={{
          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <span
          className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(18px)' : 'translateX(3px)' }}
        />
      </button>
    </label>
  );
}

export default function PasswordGenerator({
  onPasswordChange,
  onCopy,
  onOpenQr,
  clipboardCountdown,
  onClearClipboard,
}) {
  const { t, generatorConfig, incrementStat, addHistoryEntry, showToast } = useApp();

  const [mode, setMode] = useState(generatorConfig.defaultMode || 'random');
  const [length, setLength] = useState(generatorConfig.defaultLength || 16);
  const [uppercase, setUppercase] = useState(generatorConfig.uppercase ?? true);
  const [lowercase, setLowercase] = useState(generatorConfig.lowercase ?? true);
  const [numbers, setNumbers] = useState(generatorConfig.numbers ?? true);
  const [symbols, setSymbols] = useState(generatorConfig.symbols ?? true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(
    generatorConfig.excludeAmbiguous ?? false
  );
  const [noDuplicates, setNoDuplicates] = useState(generatorConfig.noDuplicates ?? false);
  const [customSymbols, setCustomSymbols] = useState(
    generatorConfig.customSymbols || '!@#$%^&*()-_=+[]{}|;:,.<>?'
  );

  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [dictionary, setDictionary] = useState('uz');
  const [capitalize, setCapitalize] = useState(false);
  const [includeNumber, setIncludeNumber] = useState(true);
  const [includeSymbol, setIncludeSymbol] = useState(false);

  const [pinLength, setPinLength] = useState(6);
  const [avoidSequential, setAvoidSequential] = useState(true);

  const [devFormat, setDevFormat] = useState('uuid');

  const [bulkCount, setBulkCount] = useState(10);
  const [bulkSource, setBulkSource] = useState('random');
  const [bulkList, setBulkList] = useState([]);

  const [password, setPassword] = useState('');
  const [displayPassword, setDisplayPassword] = useState('');
  const [justCopied, setJustCopied] = useState(false);

  const scrambleRafRef = useRef(0);
  const isFirstMount = useRef(true);

  const maxLength = Math.max(16, Math.min(128, Number(generatorConfig.maxLength) || 64));

  useEffect(() => {
    if (length > maxLength) {
      setLength(maxLength);
    }
  }, [length, maxLength]);

  const produceSingle = useCallback(
    (targetMode) => {
      if (targetMode === 'random') {
        return generateRandomPassword({
          length,
          uppercase,
          lowercase,
          numbers,
          symbols,
          excludeAmbiguous,
          noDuplicates,
          customSymbols,
        });
      }
      if (targetMode === 'passphrase') {
        return generatePassphrase({
          wordCount,
          separator,
          dictionary,
          capitalize,
          includeNumber,
          includeSymbol,
        });
      }
      if (targetMode === 'pin') {
        return generatePin({ length: pinLength, avoidSequential });
      }
      return generateDeveloperKey(devFormat);
    },
    [
      length,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeAmbiguous,
      noDuplicates,
      customSymbols,
      wordCount,
      separator,
      dictionary,
      capitalize,
      includeNumber,
      includeSymbol,
      pinLength,
      avoidSequential,
      devFormat,
    ]
  );

  const runScramble = useCallback((finalValue) => {
    cancelAnimationFrame(scrambleRafRef.current);
    const totalFrames = 10;
    let frame = 0;

    const step = () => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * finalValue.length);
      let scrambled = '';
      for (let i = 0; i < finalValue.length; i += 1) {
        if (i < revealCount || finalValue[i] === ' ') {
          scrambled += finalValue[i];
        } else {
          scrambled += getRandomScrambleChar();
        }
      }
      setDisplayPassword(scrambled);
      if (frame < totalFrames) {
        scrambleRafRef.current = requestAnimationFrame(step);
      } else {
        setDisplayPassword(finalValue);
      }
    };

    scrambleRafRef.current = requestAnimationFrame(step);
  }, []);

  const handleGenerate = useCallback(
    (recordHistory = true) => {
      if (mode === 'bulk') {
        const items = [];
        for (let i = 0; i < bulkCount; i += 1) {
          items.push(produceSingle(bulkSource));
        }
        setBulkList(items);
        if (items[0]) {
          setPassword(items[0]);
          setDisplayPassword(items[0]);
          onPasswordChange(items[0]);
        }
        if (recordHistory) {
          incrementStat('generated', bulkCount);
        }
        return;
      }

      const next = produceSingle(mode);
      setPassword(next);
      onPasswordChange(next);
      runScramble(next);
      if (recordHistory) {
        incrementStat('generated', 1);
        addHistoryEntry(next, mode);
      }
    },
    [
      mode,
      bulkCount,
      bulkSource,
      produceSingle,
      onPasswordChange,
      runScramble,
      incrementStat,
      addHistoryEntry,
    ]
  );

  useEffect(() => {
    const shouldRecord = !isFirstMount.current;
    isFirstMount.current = false;
    handleGenerate(shouldRecord);
    return () => cancelAnimationFrame(scrambleRafRef.current);
  }, [handleGenerate]);

  const handleCopyCurrent = useCallback(async () => {
    if (!password) return;
    const ok = await onCopy(password);
    if (ok) {
      setJustCopied(true);
      setTimeout(() => setJustCopied(false), 1600);
    }
  }, [password, onCopy]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleGenerate(true);
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyCurrent();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGenerate, handleCopyCurrent]);

  const handleToggleGroup = (group, nextVal) => {
    const nextState = {
      uppercase: group === 'uppercase' ? nextVal : uppercase,
      lowercase: group === 'lowercase' ? nextVal : lowercase,
      numbers: group === 'numbers' ? nextVal : numbers,
      symbols: group === 'symbols' ? nextVal : symbols,
    };
    if (
      !nextState.uppercase &&
      !nextState.lowercase &&
      !nextState.numbers &&
      !nextState.symbols
    ) {
      showToast(t.randomSettings.minOneWarning, 'info');
      return;
    }
    if (group === 'uppercase') setUppercase(nextVal);
    if (group === 'lowercase') setLowercase(nextVal);
    if (group === 'numbers') setNumbers(nextVal);
    if (group === 'symbols') setSymbols(nextVal);
  };

  const downloadBulkFile = (type) => {
    if (bulkList.length === 0) return;
    const content =
      type === 'csv'
        ? ['index,password,length', ...bulkList.map((p, idx) => `${idx + 1},"${p.replace(/"/g, '""')}",${p.length}`)].join('\n')
        : bulkList.join('\n');
    const blob = new Blob([content], {
      type: type === 'csv' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `keyvault-passwords-${bulkList.length}.${type}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const sliderFill = (val, min, max) => {
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    return {
      background: `linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) ${pct}%, var(--bg-surface) ${pct}%)`,
    };
  };

  const analysis = useMemo(() => analyzePassword(password), [password]);

  return (
    <section className="kv-surface relative overflow-hidden rounded-2xl p-5 sm:p-7">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent-primary) 30%, var(--accent-secondary) 70%, transparent 100%)',
        }}
      />
      <div
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 sm:grid-cols-5"
        style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
        role="tablist"
      >
        {MODE_TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(tab.id)}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                idx === MODE_TABS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              } ${active ? '' : 'hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}`}
              style={{
                background: active
                  ? 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)'
                  : 'transparent',
                color: active ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: active
                  ? '0 6px 18px -6px color-mix(in srgb, var(--accent-primary) 55%, transparent)'
                  : 'none',
              }}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.modes[tab.id]}</span>
            </button>
          );
        })}
      </div>

      {mode !== 'bulk' && (
        <div className="mb-6 space-y-4">
          <div className="kv-password-box relative overflow-hidden rounded-2xl p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="min-h-[2.25rem] text-xl leading-relaxed font-semibold tracking-wide select-all sm:text-2xl md:text-[1.7rem]">
                  <HighlightedPassword value={displayPassword} />
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  title={t.actions.generate}
                  className="kv-surface kv-icon-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl active:rotate-90"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <RefreshCw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenQr('password', password)}
                  title={t.actions.qrCode}
                  className="kv-surface kv-icon-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  <QrCode className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenQr('wifi', password)}
                  title={t.actions.wifiQr}
                  className="kv-surface kv-icon-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <Wifi className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyCurrent}
                  className="kv-btn-primary inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-semibold"
                >
                  {justCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{justCopied ? t.actions.copied : t.actions.copy}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5" />
                {t.actions.shortcutsHint}
              </span>

              {clipboardCountdown > 0 && (
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--accent-secondary)' }}>
                    {t.actions.autoClearActive.replace('{sec}', String(clipboardCountdown))}
                  </span>
                  <button
                    type="button"
                    onClick={onClearClipboard}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <ClipboardX className="h-3 w-3" />
                    {t.actions.clearClipboard}
                  </button>
                </div>
              )}
            </div>
          </div>

          <StrengthMeter analysis={analysis} />
        </div>
      )}

      {mode === 'random' && (
        <div className="space-y-5">
          <div className="kv-elevated rounded-2xl p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{t.randomSettings.length}</span>
                <span
                  className="font-mono-code rounded-lg px-2.5 py-0.5 text-sm font-bold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, transparent)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  {length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {LENGTH_PRESETS.filter((p) => p <= maxLength).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLength(preset)}
                    className="font-mono-code cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
                    style={{
                      backgroundColor:
                        length === preset ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: length === preset ? '#ffffff' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="range"
              min={4}
              max={maxLength}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              style={sliderFill(length, 4, maxLength)}
              className="kv-slider w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <SwitchRow
              label={t.randomSettings.uppercase}
              checked={uppercase}
              onChange={(v) => handleToggleGroup('uppercase', v)}
            />
            <SwitchRow
              label={t.randomSettings.lowercase}
              checked={lowercase}
              onChange={(v) => handleToggleGroup('lowercase', v)}
            />
            <SwitchRow
              label={t.randomSettings.numbers}
              checked={numbers}
              onChange={(v) => handleToggleGroup('numbers', v)}
            />
            <SwitchRow
              label={t.randomSettings.symbols}
              checked={symbols}
              onChange={(v) => handleToggleGroup('symbols', v)}
            />
            <SwitchRow
              label={t.randomSettings.excludeAmbiguous}
              checked={excludeAmbiguous}
              onChange={setExcludeAmbiguous}
            />
            <SwitchRow
              label={t.randomSettings.noDuplicates}
              checked={noDuplicates}
              onChange={setNoDuplicates}
            />
          </div>

          {symbols && (
            <div>
              <label
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.randomSettings.customSymbolsLabel}
              </label>
              <input
                type="text"
                value={customSymbols}
                onChange={(e) => setCustomSymbols(e.target.value)}
                spellCheck="false"
                className="kv-elevated font-mono-code w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>
          )}
        </div>
      )}

      {mode === 'passphrase' && (
        <div className="space-y-4">
          <div className="kv-elevated rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">{t.passphraseSettings.wordCount}</span>
              <span
                className="font-mono-code rounded-lg px-2.5 py-0.5 text-sm font-bold"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, transparent)',
                  color: 'var(--accent-secondary)',
                }}
              >
                {wordCount}
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={8}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              style={sliderFill(wordCount, 3, 8)}
              className="kv-slider w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="kv-elevated rounded-2xl p-4">
              <p className="mb-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.passphraseSettings.separator}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SEPARATORS.map((sep) => (
                  <button
                    key={sep.val}
                    type="button"
                    onClick={() => setSeparator(sep.val)}
                    className="font-mono-code cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                    style={{
                      backgroundColor:
                        separator === sep.val ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: separator === sep.val ? '#ffffff' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {sep.labelKey ? t.passphraseSettings[sep.labelKey] : sep.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="kv-elevated rounded-2xl p-4">
              <p className="mb-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.passphraseSettings.dictionary}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'uz', label: t.passphraseSettings.uzbek },
                  { id: 'en', label: t.passphraseSettings.english },
                ].map((dict) => (
                  <button
                    key={dict.id}
                    type="button"
                    onClick={() => setDictionary(dict.id)}
                    className="cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all"
                    style={{
                      backgroundColor:
                        dictionary === dict.id ? 'var(--accent-secondary)' : 'var(--bg-surface)',
                      color: dictionary === dict.id ? '#ffffff' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {dict.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <SwitchRow
              label={t.passphraseSettings.capitalize}
              checked={capitalize}
              onChange={setCapitalize}
            />
            <SwitchRow
              label={t.passphraseSettings.includeNumber}
              checked={includeNumber}
              onChange={setIncludeNumber}
            />
            <SwitchRow
              label={t.passphraseSettings.includeSymbol}
              checked={includeSymbol}
              onChange={setIncludeSymbol}
            />
          </div>
        </div>
      )}

      {mode === 'pin' && (
        <div className="space-y-4">
          <div className="kv-elevated rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">{t.pinSettings.length}</span>
              <span
                className="font-mono-code rounded-lg px-2.5 py-0.5 text-sm font-bold"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, transparent)',
                  color: 'var(--accent-secondary)',
                }}
              >
                {pinLength}
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={16}
              value={pinLength}
              onChange={(e) => setPinLength(Number(e.target.value))}
              style={sliderFill(pinLength, 4, 16)}
              className="kv-slider w-full"
            />
          </div>

          <SwitchRow
            label={t.pinSettings.avoidSequential}
            checked={avoidSequential}
            onChange={setAvoidSequential}
          />
        </div>
      )}

      {mode === 'developer' && (
        <div className="space-y-3">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t.devSettings.format}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { id: 'uuid', label: t.devSettings.uuid, sample: '550e8400-e29b-41d4-...' },
              { id: 'hex256', label: t.devSettings.hex256, sample: '64 hex chars (256-bit)' },
              { id: 'base64', label: t.devSettings.base64, sample: '44 chars Base64 secret' },
              { id: 'wpa3', label: t.devSettings.wpa3, sample: '32-char high-entropy key' },
            ].map((item) => {
              const active = devFormat === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDevFormat(item.id)}
                  className="kv-elevated flex cursor-pointer flex-col items-start rounded-xl p-3.5 text-left transition-all"
                  style={{
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-elevated))'
                      : 'var(--bg-elevated)',
                  }}
                >
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.label}
                  </span>
                  <span className="font-mono-code mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {item.sample}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'bulk' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="kv-elevated rounded-2xl p-4">
              <p className="mb-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.bulkSettings.count}
              </p>
              <div className="flex flex-wrap gap-2">
                {BULK_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setBulkCount(cnt)}
                    className="font-mono-code cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all"
                    style={{
                      backgroundColor:
                        bulkCount === cnt ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: bulkCount === cnt ? '#ffffff' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div className="kv-elevated rounded-2xl p-4">
              <p className="mb-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.bulkSettings.sourceType}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['random', 'passphrase', 'pin', 'developer'].map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setBulkSource(src)}
                    className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                    style={{
                      backgroundColor:
                        bulkSource === src ? 'var(--accent-secondary)' : 'var(--bg-surface)',
                      color: bulkSource === src ? '#ffffff' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {t.modes[src]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {t.bulkSettings.generatedCount.replace('{count}', String(bulkList.length))}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.bulkSettings.regenerateAll}
              </button>
              <button
                type="button"
                onClick={() => onCopy(bulkList.join('\n'))}
                className="kv-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <Copy className="h-3.5 w-3.5" />
                {t.actions.copyAll}
              </button>
              <button
                type="button"
                onClick={() => downloadBulkFile('txt')}
                className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                style={{ color: 'var(--accent-secondary)' }}
              >
                <Download className="h-3.5 w-3.5" />
                {t.actions.downloadTxt}
              </button>
              <button
                type="button"
                onClick={() => downloadBulkFile('csv')}
                className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                style={{ color: 'var(--accent-primary)' }}
              >
                <Download className="h-3.5 w-3.5" />
                {t.actions.downloadCsv}
              </button>
            </div>
          </div>

          <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
            {bulkList.map((item, idx) => (
              <div
                key={`${idx}-${item.slice(0, 8)}`}
                className="kv-elevated flex items-center justify-between gap-3 rounded-xl px-3.5 py-2"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="font-mono-code w-6 shrink-0 text-right text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {idx + 1}.
                  </span>
                  <HighlightedPassword value={item} className="text-xs sm:text-sm" />
                </div>
                <button
                  type="button"
                  onClick={() => onCopy(item)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
