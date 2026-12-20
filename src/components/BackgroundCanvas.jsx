import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function BackgroundCanvas() {
  const { visualConfig, themeMode } = useApp();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!visualConfig.backgroundAnimation) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particleCount = Math.min(34, Math.max(16, Math.floor(window.innerWidth / 48)));
    const seedBytes = new Uint8Array(particleCount * 4);
    window.crypto.getRandomValues(seedBytes);

    const particles = Array.from({ length: particleCount }, (_, i) => {
      const b0 = seedBytes[i * 4] / 255;
      const b1 = seedBytes[i * 4 + 1] / 255;
      const b2 = seedBytes[i * 4 + 2] / 255;
      const b3 = seedBytes[i * 4 + 3] / 255;
      return {
        x: b0 * canvas.width,
        y: b1 * canvas.height,
        vx: (b2 - 0.5) * 0.28,
        vy: (b3 - 0.5) * 0.28,
        r: 1.2 + (b0 * 1.6),
      };
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const styles = getComputedStyle(document.documentElement);
      const c1 = styles.getPropertyValue('--glow-1').trim() || '#10B981';
      const c2 = styles.getPropertyValue('--glow-2').trim() || '#0EA5E9';
      const alpha = themeMode === 'dark' ? 0.22 : 0.16;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visualConfig.backgroundAnimation, themeMode]);

  if (!visualConfig.backgroundAnimation) {
    return null;
  }

  const blobOpacity = themeMode === 'dark' ? 0.15 : 0.1;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="tech-grid-bg absolute inset-0 opacity-60" />
      <div
        className="aurora-blob-1 absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full blur-[120px]"
        style={{ backgroundColor: 'var(--glow-1)', opacity: blobOpacity }}
      />
      <div
        className="aurora-blob-2 absolute top-1/4 -right-28 h-[500px] w-[500px] rounded-full blur-[130px]"
        style={{ backgroundColor: 'var(--glow-2)', opacity: blobOpacity }}
      />
      <div
        className="aurora-blob-1 absolute -bottom-40 left-1/3 h-[420px] w-[420px] rounded-full blur-[130px]"
        style={{ backgroundColor: 'var(--glow-1)', opacity: blobOpacity * 0.75 }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
