import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, QrCode, Wifi, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatWifiQrPayload } from '../utils/cryptoGenerator';
import HighlightedPassword from './HighlightedPassword';

export default function QrModal({ isOpen, initialTab = 'password', password, onClose }) {
  const { t, incrementStat } = useApp();
  const [tab, setTab] = useState(initialTab);
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState(password || '');
  const [security, setSecurity] = useState('WPA');
  const [hidden, setHidden] = useState(false);
  const [showWifiPass, setShowWifiPass] = useState(false);
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setWifiPass(password || '');
      incrementStat('qrCreated', 1);
    }
  }, [isOpen, initialTab, password, incrementStat]);

  const payload =
    tab === 'password'
      ? password || ''
      : ssid.trim()
        ? formatWifiQrPayload({ ssid: ssid.trim(), password: wifiPass, security, hidden })
        : '';

  useEffect(() => {
    if (!isOpen || !payload) {
      setDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(payload, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, payload]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = tab === 'wifi' ? `wifi-${ssid || 'network'}-qr.png` : 'keyvault-password-qr.png';
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.72)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="kv-surface relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {tab === 'wifi' ? (
              <Wifi className="h-5 w-5" style={{ color: 'var(--accent-secondary)' }} />
            ) : (
              <QrCode className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
            )}
            <h3 className="text-base font-bold">
              {tab === 'wifi' ? t.qrModal.wifiTitle : t.qrModal.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.qrModal.close}
            className="kv-icon-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent hover:text-[var(--text-primary)]"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mb-4 grid grid-cols-2 gap-1 rounded-xl p-1"
          style={{ backgroundColor: 'var(--bg-elevated)' }}
        >
          <button
            type="button"
            onClick={() => setTab('password')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: tab === 'password' ? 'var(--bg-surface)' : 'transparent',
              color: tab === 'password' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <QrCode className="h-3.5 w-3.5" />
            {t.actions.qrCode}
          </button>
          <button
            type="button"
            onClick={() => setTab('wifi')}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: tab === 'wifi' ? 'var(--bg-surface)' : 'transparent',
              color: tab === 'wifi' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <Wifi className="h-3.5 w-3.5" />
            {t.actions.wifiQr}
          </button>
        </div>

        <p className="mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {tab === 'wifi' ? t.qrModal.wifiSubtitle : t.qrModal.subtitle}
        </p>

        {tab === 'wifi' && (
          <div className="mb-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.qrModal.ssidLabel}
              </label>
              <input
                type="text"
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                placeholder={t.qrModal.ssidPlaceholder}
                className="kv-elevated w-full rounded-xl px-3 py-2 text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {t.qrModal.securityLabel}
                </label>
                <select
                  value={security}
                  onChange={(e) => setSecurity(e.target.value)}
                  className="kv-elevated w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={hidden}
                    onChange={(e) => setHidden(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  {t.qrModal.hiddenNetwork}
                </label>
              </div>
            </div>

            {security !== 'nopass' && (
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {t.qrModal.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    type={showWifiPass ? 'text' : 'password'}
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="kv-elevated font-mono-code w-full rounded-xl py-2 pr-10 pl-3 text-sm outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowWifiPass((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {showWifiPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col items-center justify-center rounded-2xl p-5" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          {dataUrl ? (
            <div className="rounded-xl bg-white p-3 shadow-md">
              <img src={dataUrl} alt="QR Code" className="h-52 w-52 sm:h-56 sm:w-56" />
            </div>
          ) : (
            <div className="flex h-52 w-52 items-center justify-center text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.qrModal.enterSsidHint}
            </div>
          )}

          {tab === 'password' && password && (
            <div className="mt-3 max-w-full rounded-lg px-3 py-1.5 text-center text-xs" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <HighlightedPassword value={password} />
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="kv-elevated cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.qrModal.close}
          </button>
          <button
            type="button"
            disabled={!dataUrl}
            onClick={handleDownload}
            className="kv-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            {t.actions.downloadPng}
          </button>
        </div>
      </div>
    </div>
  );
}
