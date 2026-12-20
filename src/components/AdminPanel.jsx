import { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Palette,
  Sliders,
  BookOpen,
  BarChart3,
  RotateCcw,
  Save,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_THEMES,
  DEFAULT_GENERATOR_CONFIG,
  DEFAULT_VISUAL_CONFIG,
  DEFAULT_STATS,
} from '../data/themes';
import { DEFAULT_TIPS } from '../data/tips';

const ADMIN_SECRET = ['nomonjon', 'alisherov'].join('_');

const COLOR_KEYS = [
  '--bg-main',
  '--bg-surface',
  '--bg-elevated',
  '--text-primary',
  '--text-secondary',
  '--accent-primary',
  '--accent-secondary',
  '--glow-1',
  '--glow-2',
];

const TIP_ICONS = [
  'ShieldCheck',
  'BookOpen',
  'KeyRound',
  'AlertTriangle',
  'Lock',
  'ClipboardCheck',
  'Wifi',
  'Sparkles',
];

const EMPTY_TIP = {
  id: '',
  icon: 'ShieldCheck',
  tag: { uz: '', en: '', ru: '' },
  title: { uz: '', en: '', ru: '' },
  description: { uz: '', en: '', ru: '' },
};

export default function AdminPanel({ isOpen, onClose }) {
  const {
    t,
    lang,
    customThemes,
    setCustomThemes,
    generatorConfig,
    setGeneratorConfig,
    visualConfig,
    setVisualConfig,
    setCustomCursorEnabled,
    tips,
    setTips,
    stats,
    setStats,
    showToast,
  } = useApp();

  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');

  const [editThemeMode, setEditThemeMode] = useState('dark');
  const [draftThemes, setDraftThemes] = useState(customThemes);
  const [draftGen, setDraftGen] = useState(generatorConfig);
  const [editingTip, setEditingTip] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setDraftThemes(customThemes);
    setDraftGen(generatorConfig);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, customThemes, generatorConfig]);

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_SECRET) {
      setAuthenticated(true);
      setLoginError(false);
      setPasswordInput('');
      setDraftThemes(customThemes);
      setDraftGen(generatorConfig);
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setPasswordInput('');
    setLoginError(false);
    onClose();
  };

  const handleColorChange = (cssVar, hexVal) => {
    const next = {
      ...draftThemes,
      [editThemeMode]: {
        ...(draftThemes[editThemeMode] || DEFAULT_THEMES[editThemeMode]),
        [cssVar]: hexVal,
      },
    };
    setDraftThemes(next);
    setCustomThemes(next);
  };

  const handleSaveTheme = () => {
    setCustomThemes(draftThemes);
    showToast(t.admin.themeEditor.savedToast);
  };

  const handleResetTheme = () => {
    const next = {
      ...draftThemes,
      [editThemeMode]: { ...DEFAULT_THEMES[editThemeMode] },
    };
    setDraftThemes(next);
    setCustomThemes(next);
    showToast(t.admin.themeEditor.resetToast, 'info');
  };

  const handleSaveGen = () => {
    setGeneratorConfig(draftGen);
    showToast(t.admin.genDefaults.savedToast);
  };

  const handleResetGen = () => {
    setDraftGen(DEFAULT_GENERATOR_CONFIG);
    setGeneratorConfig(DEFAULT_GENERATOR_CONFIG);
    showToast(t.admin.genDefaults.savedToast, 'info');
  };

  const handleSaveTip = (e) => {
    e.preventDefault();
    if (!editingTip) return;
    if (!editingTip.title.uz.trim() && !editingTip.title.en.trim()) return;

    if (editingTip.id) {
      setTips((prev) => prev.map((item) => (item.id === editingTip.id ? editingTip : item)));
    } else {
      const created = {
        ...editingTip,
        id: `tip-${Date.now()}`,
      };
      setTips((prev) => [...prev, created]);
    }
    setEditingTip(null);
  };

  const handleDeleteTip = (id) => {
    setTips((prev) => prev.filter((item) => item.id !== id));
  };

  if (!authenticated) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(2, 6, 23, 0.78)' }}
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          className="kv-surface w-full max-w-sm rounded-2xl p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold">{t.admin.loginTitle}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {t.admin.loginSubtitle}
          </p>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (loginError) setLoginError(false);
              }}
              placeholder={t.admin.passwordPlaceholder}
              autoFocus
              className="kv-elevated w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />

            {loginError && (
              <div className="flex items-center gap-1.5 text-xs text-red-400">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>{t.admin.wrongPassword}</span>
              </div>
            )}

            <button
              type="submit"
              className="kv-btn-primary w-full cursor-pointer rounded-xl py-2.5 text-sm font-semibold"
            >
              {t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentColors = draftThemes[editThemeMode] || DEFAULT_THEMES[editThemeMode];

  const tabs = [
    { id: 'theme', label: t.admin.tabs.theme, icon: Palette },
    { id: 'generator', label: t.admin.tabs.generator, icon: Sliders },
    { id: 'tips', label: t.admin.tabs.tips, icon: BookOpen },
    { id: 'effects', label: t.admin.tabs.effects, icon: BarChart3 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-sm sm:p-6"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.8)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="kv-surface flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-base font-bold sm:text-lg">{t.admin.panelTitle}</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.admin.panelSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.admin.logout}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className="grid grid-cols-2 gap-1.5 border-b px-5 py-3 sm:grid-cols-4"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                  active ? '' : 'hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'theme' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.themeEditor.selectMode}:
                  </span>
                  {['dark', 'light'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setEditThemeMode(m)}
                      className="cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                      style={{
                        backgroundColor:
                          editThemeMode === m ? 'var(--accent-secondary)' : 'var(--bg-elevated)',
                        color: editThemeMode === m ? '#ffffff' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {t.admin.themeEditor[m]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetTheme}
                    className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.admin.themeEditor.reset}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTheme}
                    className="kv-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {t.admin.themeEditor.save}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {COLOR_KEYS.map((cssVar) => {
                  const val = currentColors[cssVar] || DEFAULT_THEMES[editThemeMode][cssVar];
                  return (
                    <div key={cssVar} className="kv-elevated rounded-xl p-3">
                      <label className="mb-2 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {t.admin.themeEditor.labels[cssVar]}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#10B981'}
                          onChange={(e) => handleColorChange(cssVar, e.target.value)}
                          className="h-9 w-11 cursor-pointer rounded-lg border-0 bg-transparent"
                        />
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleColorChange(cssVar, e.target.value)}
                          className="font-mono-code w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'generator' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="kv-elevated rounded-xl p-3.5">
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.genDefaults.defaultMode}
                  </label>
                  <select
                    value={draftGen.defaultMode}
                    onChange={(e) => setDraftGen({ ...draftGen, defaultMode: e.target.value })}
                    className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {['random', 'passphrase', 'pin', 'developer', 'bulk'].map((m) => (
                      <option key={m} value={m}>
                        {t.modes[m]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="kv-elevated rounded-xl p-3.5">
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.genDefaults.defaultLength}
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={128}
                    value={draftGen.defaultLength}
                    onChange={(e) =>
                      setDraftGen({ ...draftGen, defaultLength: Number(e.target.value) || 16 })
                    }
                    className="font-mono-code w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                <div className="kv-elevated rounded-xl p-3.5">
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.genDefaults.maxLength}
                  </label>
                  <input
                    type="number"
                    min={16}
                    max={128}
                    value={draftGen.maxLength}
                    onChange={(e) =>
                      setDraftGen({ ...draftGen, maxLength: Number(e.target.value) || 64 })
                    }
                    className="font-mono-code w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t.admin.genDefaults.defaultsLabel}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    { key: 'uppercase', label: t.randomSettings.uppercase },
                    { key: 'lowercase', label: t.randomSettings.lowercase },
                    { key: 'numbers', label: t.randomSettings.numbers },
                    { key: 'symbols', label: t.randomSettings.symbols },
                    { key: 'excludeAmbiguous', label: t.randomSettings.excludeAmbiguous },
                    { key: 'noDuplicates', label: t.randomSettings.noDuplicates },
                  ].map((opt) => (
                    <label
                      key={opt.key}
                      className="kv-elevated flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium"
                    >
                      <span>{opt.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(draftGen[opt.key])}
                        onChange={(e) => setDraftGen({ ...draftGen, [opt.key]: e.target.checked })}
                        className="h-4 w-4 accent-emerald-500"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleResetGen}
                  className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.admin.genDefaults.reset}
                </button>
                <button
                  type="button"
                  onClick={handleSaveGen}
                  className="kv-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <Save className="h-3.5 w-3.5" />
                  {t.admin.genDefaults.save}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.tipsManager.speed}:
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={visualConfig.sliderAutoPlaySeconds}
                    onChange={(e) =>
                      setVisualConfig((prev) => ({
                        ...prev,
                        sliderAutoPlaySeconds: Math.max(2, Number(e.target.value) || 6),
                      }))
                    }
                    className="kv-elevated font-mono-code w-20 rounded-xl px-3 py-1.5 text-xs outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTips(DEFAULT_TIPS)}
                    className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.admin.tipsManager.resetTips}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingTip({
                        ...EMPTY_TIP,
                        tag: { uz: '', en: '', ru: '' },
                        title: { uz: '', en: '', ru: '' },
                        description: { uz: '', en: '', ru: '' },
                      })
                    }
                    className="kv-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.admin.tipsManager.addNew}
                  </button>
                </div>
              </div>

              {editingTip && (
                <form
                  onSubmit={handleSaveTip}
                  className="kv-elevated space-y-3 rounded-2xl p-4"
                  style={{ borderColor: 'var(--accent-primary)' }}
                >
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t.admin.tipsManager.icon}:
                    </label>
                    <select
                      value={editingTip.icon}
                      onChange={(e) => setEditingTip({ ...editingTip, icon: e.target.value })}
                      className="rounded-lg px-2.5 py-1.5 text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {TIP_ICONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {['uz', 'en', 'ru'].map((code) => (
                      <div key={code} className="space-y-2 rounded-xl p-3" style={{ backgroundColor: 'var(--bg-surface)' }}>
                        <span className="text-[11px] font-bold uppercase" style={{ color: 'var(--accent-secondary)' }}>
                          {code}
                        </span>
                        <input
                          type="text"
                          placeholder={`${t.admin.tipsManager.tag} (${code.toUpperCase()})`}
                          value={editingTip.tag[code] || ''}
                          onChange={(e) =>
                            setEditingTip({
                              ...editingTip,
                              tag: { ...editingTip.tag, [code]: e.target.value },
                            })
                          }
                          className="kv-elevated w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                        />
                        <input
                          type="text"
                          placeholder={`${t.admin.tipsManager.title} (${code.toUpperCase()})`}
                          value={editingTip.title[code] || ''}
                          onChange={(e) =>
                            setEditingTip({
                              ...editingTip,
                              title: { ...editingTip.title, [code]: e.target.value },
                            })
                          }
                          className="kv-elevated w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                        />
                        <textarea
                          rows={3}
                          placeholder={`${t.admin.tipsManager.description} (${code.toUpperCase()})`}
                          value={editingTip.description[code] || ''}
                          onChange={(e) =>
                            setEditingTip({
                              ...editingTip,
                              description: { ...editingTip.description, [code]: e.target.value },
                            })
                          }
                          className="kv-elevated w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTip(null)}
                      className="kv-surface cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.admin.tipsManager.cancel}
                    </button>
                    <button
                      type="submit"
                      className="kv-btn-primary cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold"
                    >
                      {t.admin.tipsManager.saveTip}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {tips.map((tip) => (
                  <div
                    key={tip.id}
                    className="kv-elevated flex items-center justify-between gap-3 rounded-xl px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {tip.title?.[lang] || tip.title?.uz || tip.title?.en}
                      </p>
                      <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {tip.description?.[lang] || tip.description?.uz || tip.description?.en}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingTip({
                            ...tip,
                            tag: { ...tip.tag },
                            title: { ...tip.title },
                            description: { ...tip.description },
                          })
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-secondary)' }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTip(tip.id)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-400"
                        style={{ backgroundColor: 'var(--bg-surface)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'effects' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="kv-elevated flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-xs font-semibold">
                  <span>{t.admin.effectsStats.bgAnim}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(visualConfig.backgroundAnimation)}
                    onChange={(e) =>
                      setVisualConfig((prev) => ({
                        ...prev,
                        backgroundAnimation: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>

                <label className="kv-elevated flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-xs font-semibold">
                  <span>{t.admin.effectsStats.defaultCursor}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(visualConfig.defaultCustomCursor)}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setVisualConfig((prev) => ({ ...prev, defaultCustomCursor: val }));
                      setCustomCursorEnabled(val);
                    }}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              </div>

              <div className="kv-elevated flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
                <span className="text-xs font-semibold">{t.admin.effectsStats.clipboardTimer}</span>
                <input
                  type="number"
                  min={0}
                  max={300}
                  value={visualConfig.clipboardClearSeconds}
                  onChange={(e) =>
                    setVisualConfig((prev) => ({
                      ...prev,
                      clipboardClearSeconds: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="font-mono-code w-24 rounded-lg px-3 py-1.5 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{t.admin.effectsStats.statsTitle}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {t.admin.effectsStats.statsNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStats(DEFAULT_STATS);
                      showToast(t.admin.effectsStats.statsCleared, 'info');
                    }}
                    className="kv-elevated inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.admin.effectsStats.resetStats}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { key: 'generated', label: t.admin.effectsStats.generated, color: 'var(--accent-primary)' },
                    { key: 'copied', label: t.admin.effectsStats.copied, color: 'var(--accent-secondary)' },
                    { key: 'qrCreated', label: t.admin.effectsStats.qrCreated, color: '#F472B6' },
                    { key: 'analyzed', label: t.admin.effectsStats.analyzed, color: '#EAB308' },
                  ].map((stat) => (
                    <div key={stat.key} className="kv-elevated rounded-xl p-4 text-center">
                      <div
                        className="font-mono-code text-2xl font-bold"
                        style={{ color: stat.color }}
                      >
                        {(stats?.[stat.key] || 0).toLocaleString()}
                      </div>
                      <div className="mt-1 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
