import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  DEFAULT_THEMES,
  DEFAULT_GENERATOR_CONFIG,
  DEFAULT_VISUAL_CONFIG,
  DEFAULT_STATS,
} from '../data/themes';
import { DEFAULT_TIPS } from '../data/tips';
import { TRANSLATIONS } from '../data/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useLocalStorage('kv_lang', 'uz');
  const [themeMode, setThemeMode] = useLocalStorage('kv_theme_mode', 'dark');
  const [customThemes, setCustomThemes] = useLocalStorage('kv_custom_themes', DEFAULT_THEMES);
  const [generatorConfig, setGeneratorConfig] = useLocalStorage(
    'kv_generator_config',
    DEFAULT_GENERATOR_CONFIG
  );
  const [visualConfig, setVisualConfig] = useLocalStorage('kv_visual_config', DEFAULT_VISUAL_CONFIG);
  const [customCursorEnabled, setCustomCursorEnabled] = useLocalStorage(
    'kv_custom_cursor',
    DEFAULT_VISUAL_CONFIG.defaultCustomCursor
  );
  const [tips, setTips] = useLocalStorage('kv_tips', DEFAULT_TIPS);
  const [stats, setStats] = useLocalStorage('kv_stats', DEFAULT_STATS);
  const [history, setHistory] = useLocalStorage('kv_history', []);
  const [saveHistory, setSaveHistory] = useLocalStorage('kv_save_history', true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.floor(performance.now() * 1000)}`;
    setToast({ id, message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeThemeVars = useMemo(() => {
    const base = DEFAULT_THEMES[themeMode] || DEFAULT_THEMES.dark;
    const overrides = (customThemes && customThemes[themeMode]) || {};
    return { ...base, ...overrides };
  }, [themeMode, customThemes]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeMode);
    Object.entries(activeThemeVars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [themeMode, activeThemeVars]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const incrementStat = useCallback(
    (key, amount = 1) => {
      setStats((prev) => ({
        ...DEFAULT_STATS,
        ...prev,
        [key]: (prev?.[key] || 0) + amount,
      }));
    },
    [setStats]
  );

  const addHistoryEntry = useCallback(
    (password, mode) => {
      if (!saveHistory || !password) return;
      const entry = {
        id: `${Date.now()}-${Math.floor(performance.now() * 1000)}`,
        password,
        mode,
        length: password.length,
        createdAt: new Date().toISOString(),
      };
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.password !== password);
        return [entry, ...filtered].slice(0, 30);
      });
    },
    [saveHistory, setHistory]
  );

  const removeHistoryEntry = useCallback(
    (id) => {
      setHistory((prev) => prev.filter((item) => item.id !== id));
    },
    [setHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.uz, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      themeMode,
      setThemeMode,
      toggleTheme: () => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark')),
      customThemes,
      setCustomThemes,
      generatorConfig,
      setGeneratorConfig,
      visualConfig,
      setVisualConfig,
      customCursorEnabled,
      setCustomCursorEnabled,
      tips,
      setTips,
      stats,
      setStats,
      incrementStat,
      history,
      addHistoryEntry,
      removeHistoryEntry,
      clearHistory,
      saveHistory,
      setSaveHistory,
      toast,
      showToast,
    }),
    [
      lang,
      setLang,
      t,
      themeMode,
      setThemeMode,
      customThemes,
      setCustomThemes,
      generatorConfig,
      setGeneratorConfig,
      visualConfig,
      setVisualConfig,
      customCursorEnabled,
      setCustomCursorEnabled,
      tips,
      setTips,
      stats,
      setStats,
      incrementStat,
      history,
      addHistoryEntry,
      removeHistoryEntry,
      clearHistory,
      saveHistory,
      setSaveHistory,
      toast,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
