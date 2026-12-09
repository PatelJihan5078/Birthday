import React, { useState } from 'react';
import { ArrowRight, LockKeyhole, Mail, MailOpen, Sparkles, Star } from 'lucide-react';
import { GoldMedallionIllustration } from '../components/SvgArt';
import { triggerBurst } from '../components/SpaceCanvas';
import { playUnlock, playVictory } from '../utils/sound';

const GOLD_SEALS = [
  {
    id: 0,
    num: '01',
    code: 'SEAL 01 · COURAGE',
    lockedText: 'Tap to break Golden Seal 01',
    message: 'Level 12 is your golden year, Divya! Dream big, stay fearless, and shine in everything you do.',
  },
  {
    id: 1,
    num: '02',
    code: 'SEAL 02 · LAUGHTER',
    lockedText: 'Tap to break Golden Seal 02',
    message: 'May this year bring non-stop laughs, awesome gaming wins, and epic memories with everyone.',
  },
  {
    id: 2,
    num: '03',
    code: 'SEAL 03 · GREATNESS',
    lockedText: 'Tap to break Golden Seal 03',
    message: 'You bring so much energy and happiness everywhere you go — keep being one of a kind!',
  },
  {
    id: 3,
    num: '04',
    code: 'SEAL 04 · BROTHERHOOD',
    lockedText: 'Tap to break Golden Seal 04',
    message: 'No matter how fast you grow up, I always have your back. Happy 12th Birthday, bro!',
  },
];

export default function WishesPage({ sfxEnabled, onMissionComplete, onNavigate }) {
  const [sealsOpened, setSealsOpened] = useState([]);
  const [letterExpanded, setLetterExpanded] = useState(false);

  const openSeal = (index, e) => {
    if (sealsOpened.includes(index)) return;
    const next = [...sealsOpened, index];
    setSealsOpened(next);
    if (sfxEnabled) playUnlock();
    if (e?.clientX) {
      triggerBurst({ x: e.clientX, y: e.clientY, count: 32, kind: 'confetti' });
    }
    if (next.length === GOLD_SEALS.length) {
      onMissionComplete();
      if (sfxEnabled) playVictory();
    }
  };

  const toggleLetter = (e) => {
    const next = !letterExpanded;
    setLetterExpanded(next);
    if (next) {
      if (sfxEnabled) playUnlock();
      if (e?.clientX) {
        triggerBurst({ x: e.clientX, y: e.clientY, count: 45, kind: 'firework' });
      }
    }
  };

  return (
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">MISSION 04 · GOLDEN SEALS &amp; VIP LETTER</span>
        <h1>Unlock All <em>4 Gold Seals</em> &amp; Read Your Note</h1>
        <p>Tap each embossed seal to reveal its birthday wish, then unseal your personal birthday letter below.</p>
      </div>

      <div className="pods-grid">
        {GOLD_SEALS.map((seal, idx) => {
          const isOpen = sealsOpened.includes(idx);
          return (
            <button
              key={seal.id}
              type="button"
              className={`pod-card glass-card ${isOpen ? 'pod-open' : ''}`}
              onClick={(e) => openSeal(idx, e)}
            >
              <div className="pod-top">
                <span>{seal.code}</span>
                <span>{isOpen ? <Star size={16} fill="currentColor" /> : <LockKeyhole size={16} />}</span>
              </div>
              <div className="pod-art">
                <GoldMedallionIllustration number={seal.num} />
              </div>
              <p className="pod-body">{isOpen ? seal.message : seal.lockedText}</p>
              <span className="pod-chip">{isOpen ? 'UNSEALED ✓' : 'TAP TO BREAK SEAL'}</span>
            </button>
          );
        })}
      </div>

      <section className="transmission-panel glass-card">
        <div className="transmission-head">
          <div className="letter-icon">
            {letterExpanded ? <MailOpen size={24} /> : <Mail size={24} />}
          </div>
          <div>
            <span className="eyebrow">PRIVATE VIP NOTE · FOR DIVYA</span>
            <h2>A Birthday Letter From Your Brother</h2>
          </div>
          <button type="button" className="button button-gold" onClick={toggleLetter}>
            <Sparkles size={16} />
            {letterExpanded ? 'Close Letter' : 'Open VIP Letter'}
          </button>
        </div>

        {letterExpanded && (
          <div className="transmission-body">
            <h3>Dear Divya — Happy 12th Birthday! 👑</h3>
            <p>
              Turning 12 is a massive milestone! Watching you grow smarter, funnier, braver, and cooler every single year is honestly the best thing ever.
            </p>
            <p>
              May this year bring awesome adventures, top scores, great friends, big laughs, and every single dream you wish for when you blow out those 12 golden candles.
            </p>
            <p>
              Never stop believing in yourself — your best chapters are right ahead!
            </p>
            <p className="letter-signoff">Happy 12th Birthday, bro! ✨🏆</p>
          </div>
        )}
      </section>

      <div className="page-next-bar">
        <button type="button" className="button button-outline" onClick={() => onNavigate('cake')}>
          Back to Cake
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('photos')}>
          Unwrap Layer 05: Hall of Fame Photos <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
