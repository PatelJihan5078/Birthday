import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight, Cake, Calendar, Camera, CheckCircle2, Crown, Gamepad2,
  Gift, Mail, Sparkles, Trophy, Zap
} from 'lucide-react';
import { RoyalCrestIllustration } from '../components/SvgArt';
import { triggerBurst } from '../components/SpaceCanvas';
import { playUnlock, playVictory } from '../utils/sound';

const PORTAL_CARDS = [
  { id: 'arcade', title: 'Gold Rush Arcade', desc: 'Tap crowns, coins & trophies', icon: Gamepad2, missionKey: 'arcade' },
  { id: 'cake', title: 'Black & Gold Cake', desc: 'Blow out all 12 flames', icon: Cake, missionKey: 'cake' },
  { id: 'wishes', title: 'Gold Seals & Letter', desc: 'Unlock 4 seals + VIP note', icon: Mail, missionKey: 'pods' },
  { id: 'photos', title: 'Hall of Fame', desc: 'Upload photos & VIP badges', icon: Camera, missionKey: null },
  { id: 'gift', title: '24K Loot Vault', desc: 'Crack vault for VIP Pass', icon: Gift, missionKey: 'gift' },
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
  const [celebrated, setCelebrated] = useState(missions.crest);
  const crestCardRef = useRef(null);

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

  const igniteCelebration = (e) => {
    setCelebrated(true);
    setWarpActive(true);
    if (sfxEnabled) playVictory();
    onMissionComplete('crest');

    const rect = crestCardRef.current?.getBoundingClientRect();
    const cx = e?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const cy = e?.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight * 0.4);

    triggerBurst({ x: cx, y: cy, count: 95, kind: 'firework' });
    window.setTimeout(() => {
      triggerBurst({ x: window.innerWidth * 0.25, y: window.innerHeight * 0.35, count: 60, kind: 'firework' });
      triggerBurst({ x: window.innerWidth * 0.75, y: window.innerHeight * 0.35, count: 60, kind: 'firework' });
    }, 350);
    window.setTimeout(() => setWarpActive(false), 2600);
  };

  return (
    <div className="page-enter">
      <section className="hero-grid">
        <div className="hero-copy">
          <div className="level-pill">
            <Crown size={14} />
            <span>BLACK &amp; GOLD VIP EDITION · LEVEL 12</span>
          </div>

          <h1>
            Happy 12th<br />
            Birthday, <span className="gradient-name">Divya.</span>
          </h1>

          <p className="hero-description">
            An exclusive Black &amp; Gold birthday world crafted especially for you. Ignite the royal crest, beat the Gold Rush arcade, blow out 12 golden candles, and unlock your 24K VIP Pass.
          </p>

          <div className="hero-actions">
            <button type="button" className="button button-gold" onClick={igniteCelebration}>
              <Sparkles size={18} />
              {celebrated ? 'Fire Golden Salute Again!' : 'Ignite Royal Celebration!'}
            </button>
            <button type="button" className="button button-outline" onClick={() => onNavigate('arcade')}>
              <Gamepad2 size={18} /> Play Gold Rush <ArrowRight size={16} />
            </button>
          </div>

          <p className="tap-tip">
            <Zap size={14} /> Tap anywhere in the obsidian sky for golden sparks!
          </p>
        </div>

        <div className="hero-stage" ref={crestCardRef}>
          <div className="orbit-ring ring-outer" />
          <div className="orbit-ring ring-inner" />

          <button
            type="button"
            className={`crest-card glass-card ${celebrated ? 'is-celebrated' : ''}`}
            onClick={igniteCelebration}
            aria-label="Tap the Level 12 Royal Crest to ignite golden fireworks"
          >
            <div className="crest-shine" aria-hidden="true" />
            <div className="pad-header">
              <span>VIP CREST · 012</span>
              <span className="status-dot">
                {celebrated ? 'HONORED ★' : 'TAP CREST'}
              </span>
            </div>

            <div className="crest-bay">
              <RoyalCrestIllustration ignited={celebrated} />
            </div>

            <div className="crest-footer">
              <strong>DIVYA · AGE 12</strong>
              <span>{celebrated ? 'Golden Salute Ignited! ✨' : 'Tap to ignite golden fireworks'}</span>
            </div>
          </button>
        </div>
      </section>

      {/* PORTAL DIRECTORY */}
      <section className="portal-section">
        <div className="section-mini-head">
          <span className="eyebrow"><Trophy size={12} /> VIP CHAPTERS</span>
          <h2>Explore Every Birthday Page</h2>
        </div>

        <div className="portal-grid">
          {PORTAL_CARDS.map((card) => {
            const Icon = card.icon;
            const done = card.missionKey ? missions[card.missionKey] : false;
            return (
              <button
                key={card.id}
                type="button"
                className={`portal-card glass-card ${done ? 'is-done' : ''}`}
                onClick={() => onNavigate(card.id)}
              >
                <div className="portal-top">
                  <span className="portal-icon-wrap"><Icon size={19} /></span>
                  {done && <span className="portal-done-chip"><CheckCircle2 size={13} /> Done</span>}
                </div>
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
                <span className="portal-go">Unwrap layer <ArrowRight size={14} /></span>
              </button>
            );
          })}
        </div>
      </section>

      {/* COUNTDOWN PANEL */}
      <section className="countdown-card glass-card">
        <div className="countdown-left">
          <span className="eyebrow"><Calendar size={12} /> CELEBRATION CLOCK</span>
          <h3>Birthday Countdown</h3>
          <p>Save Divya&apos;s birthday date or turn on Party Mode right now.</p>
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
                  if (sfxEnabled) playUnlock();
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
                👑 IT&apos;S LEVEL 12 DAY! HAPPY BIRTHDAY DIVYA! ✨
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
