import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CustomCursor() {
  const { customCursorEnabled } = useApp();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const active = customCursorEnabled && isFinePointer;

  useEffect(() => {
    if (!active) {
      document.body.classList.remove('kv-custom-cursor');
      return undefined;
    }

    document.body.classList.add('kv-custom-cursor');
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let interactive = false;
    const trail = [];

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;
      const target = e.target;
      interactive = Boolean(
        target &&
          target.closest('button, a, input, select, textarea, label, [role="button"]')
      );
      trail.push({ x: mouseX, y: mouseY, life: 1 });
      if (trail.length > 18) trail.shift();
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    const render = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0) scale(${
          interactive ? 1.35 : 1
        })`;
      }

      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '0.85' : '0';
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${
          interactive ? 1.3 : 1
        })`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const styles = getComputedStyle(document.documentElement);
        const accent = styles.getPropertyValue('--accent-secondary').trim() || '#38BDF8';
        for (let i = trail.length - 1; i >= 0; i -= 1) {
          const pt = trail[i];
          pt.life -= 0.065;
          if (pt.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.life * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = accent;
          ctx.globalAlpha = pt.life * 0.28;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('kv-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-9 w-9 rounded-full border-2 transition-[opacity] duration-150"
        style={{
          borderColor: 'var(--accent-secondary)',
          boxShadow: '0 0 14px color-mix(in srgb, var(--accent-secondary) 40%, transparent)',
          opacity: 0,
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-2 w-2 rounded-full transition-[opacity] duration-150"
        style={{
          backgroundColor: 'var(--accent-primary)',
          boxShadow: '0 0 10px var(--accent-primary)',
          opacity: 0,
        }}
      />
    </div>
  );
}
