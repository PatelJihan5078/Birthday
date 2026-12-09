import React, { useEffect, useRef } from 'react';

const GOLD_PALETTE = ['#fde68a', '#f7d06b', '#d4a243', '#fffbeb', '#f59e0b', '#fbbf24'];

export function triggerBurst(options = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('space-burst', { detail: options }));
}

export default function SpaceCanvas({ warp = false }) {
  const canvasRef = useRef(null);
  const warpRef = useRef(warp);

  useEffect(() => {
    warpRef.current = warp;
  }, [warp]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const dustCount = width < 640 ? 75 : 145;
    const motes = Array.from({ length: dustCount }, (_, idx) => {
      const layer = idx % 3;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 0.8 + Math.random() * 0.7 : layer === 1 ? 1.2 + Math.random() * 0.9 : 1.8 + Math.random() * 1.1,
        alpha: 0.18 + Math.random() * 0.65,
        twinkle: (Math.random() * 0.02 + 0.006) * (Math.random() > 0.5 ? 1 : -1),
        speed: layer === 0 ? 0.14 : layer === 1 ? 0.28 : 0.48,
        color: idx % 5 === 0 ? '#fffbeb' : idx % 3 === 0 ? '#fde68a' : '#d4a243',
      };
    });

    const streaks = [];
    const particles = [];

    const spawnBurst = (detail = {}) => {
      const originX = detail.x ?? width * (0.25 + Math.random() * 0.5);
      const originY = detail.y ?? height * (0.25 + Math.random() * 0.35);
      const count = prefersReduced ? 12 : (detail.count ?? 52);
      const kind = detail.kind ?? 'confetti';

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (kind === 'firework' ? 2.4 : 1.7) + Math.random() * (kind === 'firework' ? 7.6 : 5.2);
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'confetti' ? 2.1 : 0.7),
          size: 4 + Math.random() * 5,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.011,
          gravity: kind === 'firework' ? 0.065 : 0.11,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
          shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'dot',
        });
      }
    };

    const onBurstEvent = (e) => spawnBurst(e.detail || {});
    window.addEventListener('space-burst', onBurstEvent);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let frame = 0;

    const drawStarShape = (cx, cy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        const ox = cx + Math.cos(outerAngle) * r;
        const oy = cy + Math.sin(outerAngle) * r;
        const ix = cx + Math.cos(innerAngle) * (r * 0.44);
        const iy = cy + Math.sin(innerAngle) * (r * 0.44);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const isCelebration = warpRef.current && !prefersReduced;
      const speedMult = isCelebration ? 6 : 1;

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.alpha += m.twinkle;
        if (m.alpha > 0.95 || m.alpha < 0.15) m.twinkle *= -1;
        m.y -= m.speed * speedMult; // gentle floating gold stardust upward
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }

        ctx.globalAlpha = Math.max(0.15, Math.min(1, m.alpha));
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced && frame % 130 === 0 && streaks.length < 2) {
        streaks.push({
          x: Math.random() * width * 0.85,
          y: Math.random() * height * 0.4,
          vx: 8 + Math.random() * 5,
          vy: 3 + Math.random() * 2,
          life: 1,
        });
      }

      for (let i = streaks.length - 1; i >= 0; i -= 1) {
        const st = streaks[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.025;
        if (st.life <= 0) {
          streaks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = st.life;
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 6, st.y - st.vy * 6);
        grad.addColorStop(0, '#fffbeb');
        grad.addColorStop(0.4, '#f7d06b');
        grad.addColorStop(1, 'rgba(212, 162, 67, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 6, st.y - st.vy * 6);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rot += p.rotSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else if (p.shape === 'star') {
          drawStarShape(0, 0, p.size * 0.68);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('space-burst', onBurstEvent);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="space-canvas" aria-hidden="true" />;
}
