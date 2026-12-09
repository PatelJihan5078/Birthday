import React, { useEffect, useRef } from 'react';

const COLORS = ['#38bdf8', '#c084fc', '#fde047', '#fb923c', '#34d399', '#f472b6', '#ffffff'];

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

    const starCount = width < 640 ? 90 : 170;
    const stars = Array.from({ length: starCount }, (_, idx) => {
      const layer = idx % 3;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 0.8 + Math.random() * 0.7 : layer === 1 ? 1.2 + Math.random() * 0.9 : 1.8 + Math.random() * 1.1,
        alpha: 0.25 + Math.random() * 0.7,
        twinkle: (Math.random() * 0.025 + 0.008) * (Math.random() > 0.5 ? 1 : -1),
        speed: layer === 0 ? 0.14 : layer === 1 ? 0.34 : 0.65,
        color: idx % 11 === 0 ? '#38bdf8' : idx % 13 === 0 ? '#fde047' : idx % 17 === 0 ? '#f472b6' : '#e2e8f0',
      };
    });

    const shootingStars = [];
    const particles = [];

    const spawnBurst = (detail = {}) => {
      const originX = detail.x ?? width * (0.25 + Math.random() * 0.5);
      const originY = detail.y ?? height * (0.25 + Math.random() * 0.35);
      const count = prefersReduced ? 12 : (detail.count ?? 48);
      const kind = detail.kind ?? 'confetti';

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (kind === 'firework' ? 2.5 : 1.8) + Math.random() * (kind === 'firework' ? 7.8 : 5.5);
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'confetti' ? 2.2 : 0.8),
          size: 4 + Math.random() * 5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          gravity: kind === 'firework' ? 0.065 : 0.12,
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
        const ix = cx + Math.cos(innerAngle) * (r * 0.45);
        const iy = cy + Math.sin(innerAngle) * (r * 0.45);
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

      const isWarp = warpRef.current && !prefersReduced;
      const speedMult = isWarp ? 14 : 1;

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.alpha += s.twinkle;
        if (s.alpha > 1 || s.alpha < 0.2) s.twinkle *= -1;
        s.y += s.speed * speedMult;
        if (s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }

        ctx.globalAlpha = Math.max(0.2, Math.min(1, s.alpha));
        ctx.fillStyle = s.color;
        if (isWarp) {
          ctx.fillRect(s.x, s.y - 18, Math.max(1.5, s.r), 24);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced && frame % 120 === 0 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.85,
          y: Math.random() * height * 0.4,
          vx: 9 + Math.random() * 5,
          vy: 3.5 + Math.random() * 2.5,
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
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 7, st.y - st.vy * 7);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 7, st.y - st.vy * 7);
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
          drawStarShape(0, 0, p.size * 0.65);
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
