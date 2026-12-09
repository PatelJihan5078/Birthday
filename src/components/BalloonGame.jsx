import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Star, Trophy, Zap } from 'lucide-react';
import { playPop, playVictory } from '../utils/sound';
import { triggerBurst } from './SpaceCanvas';

const TARGET_TYPES = [
  { kind: 'cyan', emoji: '🎈', points: 10, label: '+10', color: '#22d3ee', size: 54 },
  { kind: 'purple', emoji: '🪐', points: 15, label: '+15', color: '#a855f7', size: 56 },
  { kind: 'orange', emoji: '🚀', points: 25, label: '+25', color: '#fb923c', size: 58 },
  { kind: 'gold', emoji: '⭐', points: 50, label: '+50!', color: '#facc15', size: 52 },
];

const BEST_SCORE_KEY = 'divya_12_balloon_best';

export default function BalloonGame({ soundEnabled, onMissionComplete }) {
  const [phase, setPhase] = useState('idle'); // idle | playing | finished
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [timeLeft, setTimeLeft] = useState(25);
  const [targets, setTargets] = useState([]);
  const [popups, setPopups] = useState([]);
  const [combo, setCombo] = useState(0);
  const nextId = useRef(1);
  const arenaRef = useRef(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const spawnTarget = () => {
    const roll = Math.random();
    const template =
      roll > 0.88 ? TARGET_TYPES[3] :
      roll > 0.66 ? TARGET_TYPES[2] :
      roll > 0.36 ? TARGET_TYPES[1] :
      TARGET_TYPES[0];

    const id = nextId.current++;
    return {
      id,
      ...template,
      left: 8 + Math.random() * 76,
      y: 105,
      speed: 0.75 + Math.random() * 0.75,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: 2.5 + Math.random() * 4,
    };
  };

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setTimeLeft(25);
    setTargets([spawnTarget(), spawnTarget(), spawnTarget()]);
    setPopups([]);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('finished');
          const finalScore = scoreRef.current;
          if (soundEnabled) playVictory();
          const rect = arenaRef.current?.getBoundingClientRect();
          if (rect) {
            triggerBurst({
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
              count: 65,
              kind: 'firework',
            });
          }
          setBestScore((oldBest) => {
            const nextBest = Math.max(oldBest, finalScore);
            try {
              localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
            } catch {
              // ignore storage errors
            }
            return nextBest;
          });
          if (finalScore >= 50) onMissionComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, soundEnabled, onMissionComplete]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const loop = window.setInterval(() => {
      setTargets((prev) => {
        const moved = prev
          .map((t) => ({
            ...t,
            y: t.y - t.speed,
          }))
          .filter((t) => t.y > -18);

        while (moved.length < 6) {
          moved.push(spawnTarget());
        }
        return moved;
      });
    }, 32);

    return () => window.clearInterval(loop);
  }, [phase]);

  const popTarget = (target, e) => {
    e.stopPropagation();
    if (phase !== 'playing') return;

    const nextCombo = combo + 1;
    const bonus = nextCombo >= 5 ? 5 : 0;
    const gained = target.points + bonus;

    if (soundEnabled) playPop((target.points - 10) * 8);

    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX && clientY) {
      triggerBurst({ x: clientX, y: clientY, count: 16, kind: 'confetti' });
    }

    setScore((s) => s + gained);
    setCombo(nextCombo);
    setTargets((prev) => prev.filter((item) => item.id !== target.id));

    const popupId = nextId.current++;
    setPopups((prev) => [
      ...prev.slice(-8),
      {
        id: popupId,
        left: target.left,
        y: target.y,
        text: bonus ? `+${gained}🔥` : target.label,
        color: target.color,
      },
    ]);

    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== popupId));
    }, 700);
  };

  return (
    <section className="game-section section-wrap" id="arcade">
      <div className="section-heading">
        <span className="eyebrow">MISSION 02 · SPACE ARCADE</span>
        <h2>Cosmic <em>Balloon &amp; Star Pop!</em></h2>
        <p>Tap fast! Pop space balloons, planets, rockets &amp; golden stars in 25 seconds to beat your high score.</p>
      </div>

      <div className="arcade-shell">
        <div className="arcade-hud">
          <div className="hud-pill">
            <Zap size={16} />
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div className="hud-pill hud-timer">
            <Flame size={16} />
            <span>Time</span>
            <strong>{timeLeft}s</strong>
          </div>
          <div className="hud-pill hud-best">
            <Trophy size={16} />
            <span>Best</span>
            <strong>{bestScore}</strong>
          </div>
        </div>

        <div className="arcade-arena" ref={arenaRef}>
          {phase === 'idle' && (
            <div className="arcade-overlay">
              <div className="arcade-legend">
                <span>🎈 +10</span>
                <span>🪐 +15</span>
                <span>🚀 +25</span>
                <span>⭐ +50</span>
              </div>
              <h3>Ready, Commander Divya?</h3>
              <p>Score 50+ points to unlock the Space Arcade badge!</p>
              <button className="button button-cyan" onClick={startGame}>
                <Play size={17} /> Start 25s Challenge
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <>
              {combo >= 3 && (
                <div className="combo-badge">
                  <Star size={14} fill="currentColor" /> {combo}x Streak!
                </div>
              )}
              {targets.map((t) => {
                const sway = Math.sin(t.y * 0.08 + t.swayOffset) * t.swayAmp;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`arcade-target target-${t.kind}`}
                    style={{
                      left: `calc(${t.left}% + ${sway}px)`,
                      top: `${t.y}%`,
                      width: `${t.size}px`,
                      height: `${t.size}px`,
                      borderColor: t.color,
                      boxShadow: `0 0 18px ${t.color}55`,
                    }}
                    onPointerDown={(e) => popTarget(t, e)}
                    aria-label={`Pop ${t.kind} for ${t.points} points`}
                  >
                    <span>{t.emoji}</span>
                  </button>
                );
              })}

              {popups.map((p) => (
                <div
                  key={p.id}
                  className="score-popup"
                  style={{ left: `${p.left}%`, top: `${p.y}%`, color: p.color }}
                >
                  {p.text}
                </div>
              ))}
            </>
          )}

          {phase === 'finished' && (
            <div className="arcade-overlay">
              <div className="finish-trophy">🏆</div>
              <h3>Time&apos;s Up! Score: {score}</h3>
              <p>
                {score >= 200
                  ? 'UNSTOPPABLE! Galactic Level 12 Legend!'
                  : score >= 100
                    ? 'Awesome reflexes, Space Pilot Divya!'
                    : 'Nice warm-up! Try again for an even bigger combo!'}
              </p>
              <button className="button button-cyan" onClick={startGame}>
                <RotateCcw size={16} /> Play Again
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
