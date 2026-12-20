import { useState, useCallback } from 'react';
import { WifiOff } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { useClipboard } from './hooks/useClipboard';
import BackgroundCanvas from './components/BackgroundCanvas';
import CustomCursor from './components/CustomCursor';
import Header from './components/Header';
import PasswordGenerator from './components/PasswordGenerator';
import PasswordAnalyzer from './components/PasswordAnalyzer';
import HistoryPanel from './components/HistoryPanel';
import SecurityTipsSlider from './components/SecurityTipsSlider';
import Footer from './components/Footer';
import QrModal from './components/QrModal';
import AdminPanel from './components/AdminPanel';
import Toast from './components/Toast';

function KeyVaultApp() {
  const { t, visualConfig, showToast, incrementStat } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [qrState, setQrState] = useState({ open: false, tab: 'password', value: '' });
  const [adminOpen, setAdminOpen] = useState(false);

  const { copyText, clearClipboardNow, countdown } = useClipboard(
    visualConfig.clipboardClearSeconds,
    () => showToast(t.actions.clipboardCleared, 'info')
  );

  const handleCopy = useCallback(
    async (text) => {
      const ok = await copyText(text);
      if (ok) {
        incrementStat('copied', 1);
        showToast(t.actions.copied, 'success');
      }
      return ok;
    },
    [copyText, incrementStat, showToast, t.actions.copied]
  );

  const handleOpenQr = useCallback((tab, value) => {
    setQrState({ open: true, tab, value });
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col">
      <BackgroundCanvas />
      <CustomCursor />
      <Header />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-6 sm:px-6 sm:pt-10">
        <div className="mb-8 text-center">
          <div
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold md:hidden"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent-primary) 35%, transparent)',
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <WifiOff className="h-3.5 w-3.5" />
            {t.offlineBadge}
          </div>

          <h1 className="mx-auto max-w-3xl text-2xl font-extrabold tracking-tight sm:text-4xl">
            {t.heroTitle}
          </h1>
          <p
            className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.heroSubtitle}
          </p>
        </div>

        <div className="space-y-6">
          <PasswordGenerator
            onPasswordChange={setCurrentPassword}
            onCopy={handleCopy}
            onOpenQr={handleOpenQr}
            clipboardCountdown={countdown}
            onClearClipboard={clearClipboardNow}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <PasswordAnalyzer currentGeneratedPassword={currentPassword} />
            </div>
            <div className="lg:col-span-5">
              <HistoryPanel onCopy={handleCopy} />
            </div>
          </div>

          <SecurityTipsSlider />
        </div>
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />

      <QrModal
        isOpen={qrState.open}
        initialTab={qrState.tab}
        password={qrState.value || currentPassword}
        onClose={() => setQrState((prev) => ({ ...prev, open: false }))}
      />

      <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <KeyVaultApp />
    </AppProvider>
  );
}
