import React, { useState } from 'react';
import { ArrowRight, LockKeyhole, Mail, MailOpen, Sparkles, Star } from 'lucide-react';
import { PlanetIllustration } from '../components/SvgArt';
import { triggerBurst } from '../components/SpaceCanvas';
import { playUnlock, playVictory } from '../utils/sound';

const SUPPLY_PODS = [
  {
    id: 0,
    code: 'POD-01 · COURAGE',
    lockedText: 'Tap to crack open Pod 01',
    message: 'Level 12 is your launchpad, Divya! Dream huge, try awesome things, and never stop exploring.',
    colors: ['#38bdf8', '#6366f1', '#fde047'],
  },
  {
    id: 1,
    code: 'POD-02 · LAUGHTER',
    lockedText: 'Tap to crack open Pod 02',
    message: 'May your 12th year be packed with epic wins, non-stop laughs, and unforgettable adventures!',
    colors: ['#f472b6', '#9333ea', '#38bdf8'],
  },
  {
    id: 2,
    code: 'POD-03 · POWER-UP',
    lockedText: 'Tap to crack open Pod 03',
    message: 'You bring so much energy and fun everywhere you go — keep shining like a supernova!',
    colors: ['#fb923c', '#e11d48', '#fde047'],
  },
  {
    id: 3,
    code: 'POD-04 · BROTHERHOOD',
    lockedText: 'Tap to crack open Pod 04',
    message: 'No matter how fast you grow up, I always have your back. Happy 12th Birthday, bro!',
    colors: ['#34d399', '#0284c7', '#fde047'],
  },
];

export default function WishesPage({ sfxEnabled, onMissionComplete, onNavigate }) {
  const [podsOpened, setPodsOpened] = useState([]);
  const [letterExpanded, setLetterExpanded] = useState(false);

  const openPod = (index, e) => {
    if (podsOpened.includes(index)) return;
    const next = [...podsOpened, index];
    setPodsOpened(next);
    if (sfxEnabled) playUnlock();
    if (e?.clientX) {
      triggerBurst({ x: e.clientX, y: e.clientY, count: 32, kind: 'confetti' });
    }
    if (next.length === SUPPLY_PODS.length) {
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
        triggerBurst({ x: e.clientX, y: e.clientY, count: 40, kind: 'firework' });
      }
    }
  };

  return (
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">MISSION 04 · SECRET PODS &amp; LETTER</span>
        <h1>Crack All <em>4 Space Pods</em> &amp; Read Your Note!</h1>
        <p>Tap every planet pod to unlock its birthday message, then open your Priority Space Mail below.</p>
      </div>

      <div className="pods-grid">
        {SUPPLY_PODS.map((pod, idx) => {
          const isOpen = podsOpened.includes(idx);
          return (
            <button
              key={pod.id}
              type="button"
              className={`pod-card glass-card ${isOpen ? 'pod-open' : ''}`}
              onClick={(e) => openPod(idx, e)}
            >
              <div className="pod-top">
                <span>{pod.code}</span>
                <span>{isOpen ? <Star size={16} fill="currentColor" /> : <LockKeyhole size={16} />}</span>
              </div>
              <div className="pod-art">
                <PlanetIllustration
                  colorA={pod.colors[0]}
                  colorB={pod.colors[1]}
                  ringColor={pod.colors[2]}
                />
              </div>
              <p className="pod-body">{isOpen ? pod.message : pod.lockedText}</p>
              <span className="pod-chip">{isOpen ? 'UNLOCKED ✓' : 'TAP TO OPEN'}</span>
            </button>
          );
        })}
      </div>

      {/* INLINE INTERACTIVE SPACE LETTER */}
      <section className="transmission-panel glass-card">
        <div className="transmission-head">
          <div className="letter-icon">
            {letterExpanded ? <MailOpen size={24} /> : <Mail size={24} />}
          </div>
          <div>
            <span className="eyebrow">PRIORITY SPACE MAIL · FOR DIVYA</span>
            <h2>A Birthday Letter From Your Brother</h2>
          </div>
          <button type="button" className="button button-cyan" onClick={toggleLetter}>
            <Sparkles size={16} />
            {letterExpanded ? 'Fold Transmission' : 'Open Letter'}
          </button>
        </div>

        {letterExpanded && (
          <div className="transmission-body">
            <h3>Hey Divya — Happy 12th Birthday! 🎉</h3>
            <p>
              Turning 12 is a massive level-up! Watching you grow smarter, funnier, braver, and cooler every single year is honestly the best thing ever.
            </p>
            <p>
              May this year bring awesome adventures, top scores, great friends, big laughs, and every single dream you wish for when you blow out those 12 candles.
            </p>
            <p>
              Never stop being curious and fearless — your big adventure is just getting started!
            </p>
            <p className="letter-signoff">Happy 12th Birthday, bro! 🚀✨</p>
          </div>
        )}
      </section>

      <div className="page-next-bar">
        <button type="button" className="button button-outline" onClick={() => onNavigate('cake')}>
          Back to Cake
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('photos')}>
          Next Station: Photo Galaxy <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
