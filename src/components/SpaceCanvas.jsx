import React, { useEffect, useRef } from 'react';

const COLORS = ['#22d3ee', '#a855f7', '#facc15', '#fb923c', '#34d399', '#f472b6', '#ffffff'];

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

    const starCount = width < 640 ? 75 : 140;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.7 + 0.2,
      twinkle: Math.random() * 0.03 + 0.008,
      speed: Math.random() * 0.55 + 0.15,
      color: Math.random() > 0.85 ? '#22d3ee' : Math.random() > 0.75 ? '#facc15' : '#e2e8f0',
    }));

    const shootingStars = [];
    const particles = [];

    const spawnBurst = (detail = {}) => {
      const originX = detail.x ?? width * (0.25 + Math.random() * 0.5);
      const originY = detail.y ?? height * (0.25 + Math.random() * 0.35);
      const count = prefersReduced ? 12 : (detail.count ?? 45);
      const kind = detail.kind ?? 'confetti';

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (kind === 'firework' ? 2.5 : 1.8) + Math.random() * (kind === 'firework' ? 7 : 5.5);
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'confetti' ? 2.2 : 0.8),
          size: 4 + Math.random() * 5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          gravity: kind === 'firework' ? 0.07 : 0.12,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
          shape: Math.random() > 0.45 ? 'rect' : 'star',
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

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const isWarp = warpRef.current && !prefersReduced;
      const speedMult = isWarp ? 12 : 1;

      // Stars
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.alpha += s.twinkle;
        if (s.alpha > 1 || s.alpha < 0.15) s.twinkle *= -1;
        s.y += s.speed * speedMult;
        if (s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }

        ctx.globalAlpha = Math.max(0.15, Math.min(1, s.alpha));
        ctx.fillStyle = s.color;
        if (isWarp) {
          ctx.fillRect(s.x, s.y - 14, Math.max(1.5, s.r), 18);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional shooting star
      if (!prefersReduced && frame % 150 === 0 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.35,
          vx: 8 + Math.random() * 5,
          vy: 3 + Math.random() * 3,
          life: 1,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.025;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = st.life;
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 6, st.y - st.vy * 6);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 6, st.y - st.vy * 6);
        ctx.stroke();
        ctx.restore();
      }

      // Particles (confetti / fireworks)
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
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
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
