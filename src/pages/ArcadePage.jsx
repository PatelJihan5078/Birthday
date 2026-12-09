import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Flame, Infinity as InfinityIcon, Play, RotateCcw, Star, Trophy, Zap } from 'lucide-react';
import { playPop, playVictory } from '../utils/sound';
import { triggerBurst } from '../components/SpaceCanvas';

const TARGET_TYPES = [
  { kind: 'coin', emoji: '🪙', points: 10, label: '+10', color: '#d4a243', size: 58 },
  { kind: 'star', emoji: '⭐', points: 20, label: '+20', color: '#fde047', size: 60 },
  { kind: 'crown', emoji: '👑', points: 35, label: '+35', color: '#f7d06b', size: 62 },
  { kind: 'trophy', emoji: '🏆', points: 50, label: '+50!', color: '#fffbeb', size: 58 },
];

const BEST_SCORE_KEY = 'divya_12_balloon_best';

export default function ArcadePage({ sfxEnabled, onMissionComplete, onNavigate }) {
  const [mode, setMode] = useState('rush');
  const [phase, setPhase] = useState('idle');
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
      roll > 0.87 ? TARGET_TYPES[3] :
      roll > 0.65 ? TARGET_TYPES[2] :
      roll > 0.35 ? TARGET_TYPES[1] :
      TARGET_TYPES[0];

    const id = nextId.current++;
    return {
      id,
      ...template,
      left: 10 + Math.random() * 78,
      y: 106,
      speed: (mode === 'rush' ? 0.85 : 0.6) + Math.random() * 0.7,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: 3 + Math.random() * 4.5,
    };
  };

  const startGame = (chosenMode = mode) => {
    setMode(chosenMode);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setTimeLeft(25);
    setTargets([spawnTarget(), spawnTarget(), spawnTarget(), spawnTarget()]);
    setPopups([]);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'rush') return undefined;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('finished');
          const finalScore = scoreRef.current;
          if (sfxEnabled) playVictory();
          const rect = arenaRef.current?.getBoundingClientRect();
          if (rect) {
            triggerBurst({
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
              count: 80,
              kind: 'firework',
            });
          }
          setBestScore((oldBest) => {
            const nextBest = Math.max(oldBest, finalScore);
            try {
              localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
            } catch {
              // ignore
            }
            return nextBest;
          });
          if (finalScore >= 50) onMissionComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, mode, sfxEnabled, onMissionComplete]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const loop = window.setInterval(() => {
      setTargets((prev) => {
        const moved = prev
          .map((t) => ({ ...t, y: t.y - t.speed }))
          .filter((t) => t.y > -16);

        while (moved.length < 7) {
          moved.push(spawnTarget());
        }
        return moved;
      });
    }, 30);

    return () => window.clearInterval(loop);
  }, [phase, mode]);

  const popTarget = (target, e) => {
    e.stopPropagation();
    if (phase !== 'playing') return;

    const nextCombo = combo + 1;
    const bonus = nextCombo >= 5 ? 10 : 0;
    const gained = target.points + bonus;
    const nextTotal = scoreRef.current + gained;

    if (sfxEnabled) playPop((target.points - 10) * 7);

    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX && clientY) {
      triggerBurst({ x: clientX, y: clientY, count: 18, kind: 'confetti' });
    }

    setScore(nextTotal);
    setCombo(nextCombo);
    setTargets((prev) => prev.filter((item) => item.id !== target.id));

    if (mode === 'chill' && nextTotal >= 50) {
      onMissionComplete();
      setBestScore((oldBest) => {
        const nextBest = Math.max(oldBest, nextTotal);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
        } catch {
          // ignore
        }
        return nextBest;
      });
    }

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
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">MISSION 02 · GOLD RUSH ARCADE</span>
        <h1>Golden <em>Crown &amp; Trophy Rush</em></h1>
        <p>Tap floating gold coins, stars, crowns &amp; trophies. Score 50+ points to clear Mission 02!</p>
      </div>

      <div className="arcade-shell glass-card">
        <div className="arcade-hud">
          <div className="hud-pill">
            <Zap size={16} />
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div className="hud-pill hud-timer">
            {mode === 'rush' ? <Flame size={16} /> : <InfinityIcon size={16} />}
            <span>{mode === 'rush' ? 'Time' : 'Mode'}</span>
            <strong>{mode === 'rush' ? `${timeLeft}s` : 'Chill'}</strong>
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
                <span>🪙 +10</span>
                <span>⭐ +20</span>
                <span>👑 +35</span>
                <span>🏆 +50</span>
              </div>
              <h3>Ready for Gold Rush, Divya?</h3>
              <p>Reach a 5+ streak for +10 bonus gold points per tap!</p>
              <div className="overlay-btns">
                <button type="button" className="button button-gold" onClick={() => startGame('rush')}>
                  <Play size={17} /> 25s Turbo Rush
                </button>
                <button type="button" className="button button-outline" onClick={() => startGame('chill')}>
                  <InfinityIcon size={17} /> Chill Endless Mode
                </button>
              </div>
            </div>
          )}

          {phase === 'playing' && (
            <>
              <div className="arcade-top-bar">
                {combo >= 3 ? (
                  <div className="combo-badge">
                    <Star size={14} fill="currentColor" /> {combo}x Gold Streak!
                  </div>
                ) : (
                  <span className="arcade-hint-mini">Tap gold targets fast!</span>
                )}
                {mode === 'chill' && (
                  <button type="button" className="mini-stop-btn" onClick={() => setPhase('finished')}>
                    Finish Run
                  </button>
                )}
              </div>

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
                      boxShadow: `0 0 22px ${t.color}55, inset 0 0 12px ${t.color}28`,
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
              <h3>Final Score: {score}</h3>
              <p>
                {score >= 220
                  ? 'ROYAL LEGEND! Level 12 Gold Master!'
                  : score >= 50
                    ? 'Awesome job, Divya! Mission 02 Unlocked!'
                    : 'Close! Score 50+ points to unlock the Gold Rush badge!'}
              </p>
              <div className="overlay-btns">
                <button type="button" className="button button-outline" onClick={() => startGame(mode)}>
                  <RotateCcw size={16} /> Play Again
                </button>
                <button type="button" className="button button-gold" onClick={() => onNavigate('cake')}>
                  Next: 12-Candle Cake <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="page-next-bar">
        <button type="button" className="button button-outline" onClick={() => onNavigate('home')}>
          Back to VIP Home
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('cake')}>
          Unwrap Layer 03: Black &amp; Gold Cake <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
