import { useState, useEffect, useRef, useCallback } from 'react';

export function useClipboard(autoClearSeconds, onCleared) {
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);
  const onClearedRef = useRef(onCleared);
  onClearedRef.current = onCleared;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdown(0);
  }, []);

  const clearClipboardNow = useCallback(async () => {
    stopTimer();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText('');
      }
    } catch {
      return;
    }
    if (onClearedRef.current) {
      onClearedRef.current();
    }
  }, [stopTimer]);

  const copyText = useCallback(
    async (text) => {
      if (!text) return false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }

        stopTimer();
        if (autoClearSeconds > 0) {
          setCountdown(autoClearSeconds);
          timerRef.current = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearClipboardNow();
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        }
        return true;
      } catch {
        return false;
      }
    },
    [autoClearSeconds, clearClipboardNow, stopTimer]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return { copyText, clearClipboardNow, countdown };
}
