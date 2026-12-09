import React, { useRef, useState } from 'react';
import { CheckCircle2, Gift, LockKeyhole, PartyPopper, RotateCcw, Trophy } from 'lucide-react';
import { triggerBurst } from '../components/SpaceCanvas';
import { playTone, playVictory } from '../utils/sound';

const MISSION_ITEMS = [
  { key: 'crest', label: '1. Ignite Gold Crest', page: 'home' },
  { key: 'arcade', label: '2. Score 50+ Gold Rush', page: 'arcade' },
  { key: 'cake', label: '3. Blow 12 Candles', page: 'cake' },
  { key: 'pods', label: '4. Break 4 Gold Seals', page: 'wishes' },
  { key: 'gift', label: '5. Crack 24K Vault', page: 'gift' },
];

export default function GiftPage({ missions, onMissionComplete, sfxEnabled, onNavigate }) {
  const [giftTaps, setGiftTaps] = useState(missions.gift ? 3 : 0);
  const giftRef = useRef(null);

  const giftUnlocked = giftTaps >= 3;
  const completedCount = Object.values(missions).filter(Boolean).length;
  const allDone = completedCount === 5;

  const handleGiftTap = (e) => {
    if (giftUnlocked) {
      setGiftTaps(0);
      return;
    }
    const next = giftTaps + 1;
    setGiftTaps(next);
    const rect = giftRef.current?.getBoundingClientRect();
    const burstX = e?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const burstY = e?.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);

    if (next < 3) {
      if (sfxEnabled) playTone(340 + next * 130, 0.14, 'square', 0.07);
      triggerBurst({ x: burstX, y: burstY, count: 24, kind: 'confetti' });
    } else {
      if (sfxEnabled) playVictory();
      triggerBurst({ x: burstX, y: burstY, count: 110, kind: 'firework' });
      onMissionComplete();
    }
  };

  const launchChampionShow = (e) => {
    if (sfxEnabled) playVictory();
    triggerBurst({ x: e?.clientX, y: e?.clientY, count: 115, kind: 'firework' });
  };

  return (
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">MISSION 05 · 24K LOOT VAULT</span>
        <h1>Crack the Vault for <em>Divya&apos;s VIP Pass</em></h1>
        <p>Tap the Obsidian &amp; Gold vault 3 times to unlock your exclusive Level 12 Golden Birthday Pass.</p>
      </div>

      <section className={`mission-panel glass-card ${allDone ? 'all-complete' : ''}`}>
        <div className="mission-top">
          <div>
            <span className="eyebrow">VIP MISSION TRACKER</span>
            <h3>
              {allDone
                ? '👑 ROYAL CHAMPION! All 5 Missions Complete!'
                : `Progress: ${completedCount} of 5 Missions Cleared`}
            </h3>
          </div>
          {allDone && (
            <button type="button" className="button button-gold button-sm" onClick={launchChampionShow}>
              <Trophy size={16} /> Champion Fireworks!
            </button>
          )}
        </div>

        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${(completedCount / 5) * 100}%` }} />
        </div>

        <div className="mission-pills">
          {MISSION_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`m-pill ${missions[item.key] ? 'done' : ''}`}
              onClick={() => onNavigate(item.page)}
            >
              <CheckCircle2 size={14} /> {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="gift-layout">
        <div className="gift-copy glass-card">
          <span className="eyebrow">FINAL REWARD</span>
          <h2>24K Black &amp; Gold <em>VIP Vault</em></h2>
          <p>
            Triple-locked just for Divya&apos;s 12th birthday. Tap the vault 3 times to smash open your Golden VIP Pass!
          </p>
          <div className="gift-btns">
            <button type="button" className="button button-gold" onClick={handleGiftTap}>
              {giftUnlocked ? <><RotateCcw size={17} /> Lock Vault Again</> : <><Gift size={17} /> Tap Vault ({giftTaps}/3)</>}
            </button>
            {giftUnlocked && (
              <button type="button" className="button button-outline" onClick={launchChampionShow}>
                <PartyPopper size={17} /> Gold Fireworks!
              </button>
            )}
          </div>
        </div>

        <button
          ref={giftRef}
          type="button"
          className={`crate-stage glass-card tap-${giftTaps} ${giftUnlocked ? 'crate-open' : ''}`}
          onClick={handleGiftTap}
          aria-label="Tap birthday vault to open"
        >
          {!giftUnlocked ? (
            <>
              <div className="crate-aura" />
              <div className="crate-box">
                <div className="crate-lid" />
                <div className="crate-stripe-v" />
                <div className="crate-stripe-h" />
                <div className="crate-lock">
                  <LockKeyhole size={28} />
                </div>
              </div>
              <span className="crate-hint">
                {giftTaps === 0 && 'Tap 3 times to unlock!'}
                {giftTaps === 1 && 'Cracking... 2 more taps! ✨'}
                {giftTaps === 2 && 'Almost open! 1 last tap! 🔥'}
              </span>
            </>
          ) : (
            <div className="golden-pass">
              <div className="pass-badge">★ 24K GOLDEN BIRTHDAY PASS ★</div>
              <h3>LEVEL 12 VIP VOUCHER</h3>
              <p>Redeemable with your brother for:</p>
              <ul>
                <li>🍕 Favorite Birthday Treat / Pizza</li>
                <li>🎮 Extra Gaming &amp; Party Time</li>
                <li>🎁 One Awesome Birthday Surprise!</li>
              </ul>
              <span className="pass-foot">BLACK &amp; GOLD EDITION · FOR DIVYA</span>
            </div>
          )}
        </button>
      </section>
    </div>
  );
}
