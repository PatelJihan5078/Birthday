import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight, Cake, Calendar, Camera, CheckCircle2, Flame, Gamepad2,
  Gift, Mail, Rocket, RotateCcw, Sparkles, Zap
} from 'lucide-react';
import { RocketIllustration } from '../components/SvgArt';
import { triggerBurst } from '../components/SpaceCanvas';
import { playCountdownBeep, playRocketLaunch, playVictory } from '../utils/sound';

const PORTAL_CARDS = [
  { id: 'arcade', title: 'Space Arcade', desc: 'Pop balloons, UFOs & stars', icon: Gamepad2, tone: 'cyan', missionKey: 'arcade' },
  { id: 'cake', title: '12-Candle Cake', desc: 'Blow out all 12 flames', icon: Cake, tone: 'purple', missionKey: 'cake' },
  { id: 'wishes', title: 'Pods & Letter', desc: 'Crack 4 pods + open mail', icon: Mail, tone: 'pink', missionKey: 'pods' },
  { id: 'photos', title: 'Photo Galaxy', desc: 'Upload memories & badges', icon: Camera, tone: 'blue', missionKey: null },
  { id: 'gift', title: 'Boss Loot Vault', desc: 'Tap 3x for Golden Pass', icon: Gift, tone: 'gold', missionKey: 'gift' },
];

function getNextBirthday(monthDay) {
  if (!monthDay) return null;
  const [, month, day] = monthDay.split('-').map(Number);
  if (!month || !day) return null;
  const now = new Date();
  let target = new Date(now.getFullYear(), month - 1, day, 0, 0, 0);
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (target < todayMidnight) {
    target = new Date(now.getFullYear() + 1, month - 1, day, 0, 0, 0);
  }
  return target;
}

export default function HomePage({
  onNavigate,
  missions,
  onMissionComplete,
  sfxEnabled,
  setWarpActive,
  birthday,
  onDateChange,
  partyTodayMode,
  setPartyTodayMode,
  nowTick,
}) {
  const [rocketState, setRocketState] = useState(missions.rocket ? 'launched' : 'ready');
  const [launchCount, setLaunchCount] = useState(3);
  const rocketCardRef = useRef(null);

  const countdown = useMemo(() => {
    const target = getNextBirthday(birthday);
    if (!target) return null;
    const distance = Math.max(0, target.getTime() - nowTick);
    return {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000),
      today: distance === 0,
    };
  }, [birthday, nowTick]);

  const launchRocket = () => {
    if (rocketState === 'countdown') return;
    if (rocketState === 'launched') {
      setRocketState('ready');
      setWarpActive(false);
      return;
    }

    setRocketState('countdown');
    setLaunchCount(3);
    if (sfxEnabled) playCountdownBeep(false);

    window.setTimeout(() => {
      setLaunchCount(2);
      if (sfxEnabled) playCountdownBeep(false);
    }, 650);

    window.setTimeout(() => {
      setLaunchCount(1);
      if (sfxEnabled) playCountdownBeep(false);
    }, 1300);

    window.setTimeout(() => {
      setRocketState('launched');
      setWarpActive(true);
      if (sfxEnabled) playRocketLaunch();
      const rect = rocketCardRef.current?.getBoundingClientRect();
      triggerBurst({
        x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
        y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.4,
        count: 95,
        kind: 'firework',
      });
      onMissionComplete('rocket');
      window.setTimeout(() => setWarpActive(false), 2600);
    }, 1950);
  };

  return (
    <div className="page-enter">
      <section className={`hero-grid ${rocketState === 'countdown' ? 'screen-shake' : ''}`}>
        <div className="hero-copy">
          <div className="level-pill">
            <Sparkles size={14} />
            <span>LEVEL 12 UNLOCKED · COMMANDER DIVYA</span>
          </div>

          <h1>
            Happy 12th<br />
            Birthday, <span className="gradient-name">Divya!</span>
          </h1>

          <p className="hero-description">
            Welcome to your multi-page cosmic birthday station! Blast off your rocket, play Space Arcade, blow out 12 glowing candles, and unlock your Golden Birthday Pass.
          </p>

          <div className="hero-actions">
            <button type="button" className="button button-gold" onClick={launchRocket}>
              <Rocket size={18} />
              {rocketState === 'ready'
                ? 'Launch Birthday Rocket!'
                : rocketState === 'countdown'
                  ? `Ignition in ${launchCount}...`
                  : 'Reset Launchpad'}
            </button>
            <button type="button" className="button button-cyan" onClick={() => onNavigate('arcade')}>
              <Gamepad2 size={18} /> Play Space Arcade <ArrowRight size={16} />
            </button>
          </div>

          <p className="tap-tip">
            <Zap size={14} /> Tap empty space anytime for star fireworks!
          </p>
        </div>

        <div className="hero-stage" ref={rocketCardRef}>
          <div className="orbit-ring ring-outer" />
          <div className="orbit-ring ring-inner" />

          <div className={`rocket-pad-card glass-card ${rocketState}`}>
            <div className="pad-header">
              <span>LAUNCHPAD · DIVYA-12</span>
              <span className="status-dot">
                {rocketState === 'launched' ? 'IN ORBIT!' : rocketState === 'countdown' ? `T-${launchCount}` : 'READY'}
              </span>
            </div>

            <div className="rocket-bay">
              {rocketState === 'countdown' && (
                <div className="countdown-callout" key={launchCount}>{launchCount}</div>
              )}

              <div className={`rocket-vessel ${rocketState}`}>
                <RocketIllustration />
                <div className={`rocket-exhaust ${rocketState !== 'ready' ? 'active' : ''}`} />
              </div>

              {rocketState === 'launched' && (
                <div className="orbit-celebration">
                  <div className="blast-badge">BLAST OFF! 🚀</div>
                  <strong>Happy 12th Birthday, Divya!</strong>
                  <p>Mission 01 Complete — Choose your next station below!</p>
                </div>
              )}
            </div>

            <button type="button" className="pad-trigger" onClick={launchRocket}>
              {rocketState === 'launched' ? (
                <><RotateCcw size={15} /> Land &amp; Launch Again</>
              ) : rocketState === 'countdown' ? (
                <><Flame size={15} /> Igniting Boosters...</>
              ) : (
                <><Rocket size={15} /> Tap to Blast Off!</>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* PORTAL DIRECTORY */}
      <section className="portal-section">
        <div className="section-mini-head">
          <span className="eyebrow">EXPLORE ALL STATIONS</span>
          <h2>Jump to Any Birthday Page</h2>
        </div>

        <div className="portal-grid">
          {PORTAL_CARDS.map((card) => {
            const Icon = card.icon;
            const done = card.missionKey ? missions[card.missionKey] : false;
            return (
              <button
                key={card.id}
                type="button"
                className={`portal-card tone-${card.tone} ${done ? 'is-done' : ''}`}
                onClick={() => onNavigate(card.id)}
              >
                <div className="portal-top">
                  <span className="portal-icon-wrap"><Icon size={20} /></span>
                  {done && <span className="portal-done-chip"><CheckCircle2 size={13} /> Done</span>}
                </div>
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
                <span className="portal-go">Open page <ArrowRight size={14} /></span>
              </button>
            );
          })}
        </div>
      </section>

      {/* COUNTDOWN PANEL */}
      <section className="countdown-card glass-card">
        <div className="countdown-left">
          <span className="eyebrow"><Calendar size={12} /> BIRTHDAY TIMER</span>
          <h3>Countdown to Party Time</h3>
          <p>Save Divya&apos;s birthday date or flip on Party Mode right now.</p>
        </div>

        <div className="countdown-right">
          <div className="countdown-inputs">
            <label className="date-picker-label">
              <span>Birthday Date</span>
              <input
                type="date"
                value={birthday}
                onChange={(e) => onDateChange(e.target.value)}
              />
            </label>
            <button
              type="button"
              className={`button button-sm ${partyTodayMode ? 'button-gold' : 'button-outline'}`}
              onClick={(e) => {
                const next = !partyTodayMode;
                setPartyTodayMode(next);
                if (next) {
                  if (sfxEnabled) playVictory();
                  triggerBurst({ x: e.clientX, y: e.clientY, count: 75, kind: 'firework' });
                }
              }}
            >
              <Sparkles size={15} /> {partyTodayMode ? 'Party Mode ON!' : "It's Today!"}
            </button>
          </div>

          <div className="countdown-digits">
            {partyTodayMode || countdown?.today ? (
              <div className="today-banner">
                🎉 IT&apos;S LEVEL 12 DAY! HAPPY BIRTHDAY DIVYA! 🚀
              </div>
            ) : countdown ? (
              [
                ['Days', countdown.days],
                ['Hours', countdown.hours],
                ['Mins', countdown.minutes],
                ['Secs', countdown.seconds],
              ].map(([label, val]) => (
                <div className="digit-box" key={label}>
                  <strong>{String(val).padStart(2, '0')}</strong>
                  <span>{label}</span>
                </div>
              ))
            ) : (
              <p className="countdown-placeholder">Pick a date or tap &ldquo;It&apos;s Today!&rdquo; ✨</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
