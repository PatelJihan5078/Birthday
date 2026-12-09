import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines, Camera, CheckCircle2, ChevronDown, Flame, Gamepad2, Gift,
  ImagePlus, LockKeyhole, Mail, Music2, PartyPopper, Rocket, RotateCcw,
  Sparkles, Star, Trophy, Volume2, VolumeX, X, Zap
} from 'lucide-react';
import SpaceCanvas, { triggerBurst } from './components/SpaceCanvas';
import BalloonGame from './components/BalloonGame';
import CakeSection from './components/CakeSection';
import {
  BIRTHDAY_MELODY, playCountdownBeep, playRocketLaunch, playTone, playUnlock, playVictory
} from './utils/sound';

const SPACE_CARDS = [
  { title: 'Rocket Pilot', note: 'Always aiming higher and ready for the next big adventure.', tone: 'cyan', icon: '🚀', badge: 'PILOT 01' },
  { title: 'Arcade Boss', note: 'Unbeatable energy, quick reflexes, and unstoppable curiosity.', tone: 'purple', icon: '🎮', badge: 'GAMER 02' },
  { title: 'Star Explorer', note: 'Level 12 unlocked — a whole galaxy of awesome days ahead!', tone: 'gold', icon: '🪐', badge: 'STAR 03' },
  { title: 'Best Brother', note: 'The coolest brother around. Proud of who you are becoming!', tone: 'orange', icon: '⚡', badge: 'HERO 04' },
];

const SUPPLY_PODS = [
  {
    id: 0,
    planet: '🪐',
    code: 'POD-01 · COURAGE',
    lockedText: 'Tap to crack open Pod 01',
    message: 'Level 12 is your launchpad, Divya! Dream huge, try cool things, and never stop exploring.',
  },
  {
    id: 1,
    planet: '☄️',
    code: 'POD-02 · LAUGHTER',
    lockedText: 'Tap to crack open Pod 02',
    message: 'May your 12th year be packed with epic wins, non-stop laughs, and awesome memories!',
  },
  {
    id: 2,
    planet: '🛸',
    code: 'POD-03 · POWER-UP',
    lockedText: 'Tap to crack open Pod 03',
    message: 'You bring so much fun and energy everywhere you go — keep being your awesome self!',
  },
  {
    id: 3,
    planet: '🌟',
    code: 'POD-04 · BROTHERHOOD',
    lockedText: 'Tap to crack open Pod 04',
    message: 'No matter how fast you grow up, I always have your back. Happy 12th Birthday, bro!',
  },
];

const DATE_STORAGE_KEY = 'divya_12_birthday_date';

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

function useCountdown(dateString) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(() => {
    const target = getNextBirthday(dateString);
    if (!target) return null;
    const distance = Math.max(0, target.getTime() - now);
    return {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000),
      today: distance === 0,
    };
  }, [dateString, now]);
}

function MusicController({ musicPlaying, setMusicPlaying, sfxEnabled, setSfxEnabled }) {
  const timerRef = useRef(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (!musicPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return undefined;
    }

    let active = true;
    const playNext = () => {
      if (!active) return;
      const [freq, duration] = BIRTHDAY_MELODY[stepRef.current % BIRTHDAY_MELODY.length];
      playTone(freq, (duration / 1000) * 0.9, 'triangle', 0.06);
      stepRef.current += 1;
      timerRef.current = window.setTimeout(playNext, duration);
    };

    playNext();
    return () => {
      active = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [musicPlaying]);

  return (
    <div className="audio-controls">
      <button
        type="button"
        className={`icon-pill ${musicPlaying ? 'is-active' : ''}`}
        onClick={() => setMusicPlaying((v) => !v)}
        aria-label={musicPlaying ? 'Pause birthday song' : 'Play birthday song'}
      >
        {musicPlaying ? <AudioLines size={15} /> : <Music2 size={15} />}
        <span>{musicPlaying ? 'Song On' : 'Play Song'}</span>
      </button>
      <button
        type="button"
        className={`icon-pill icon-only ${sfxEnabled ? 'is-active' : ''}`}
        onClick={() => setSfxEnabled((v) => !v)}
        aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
        title={sfxEnabled ? 'SFX On' : 'SFX Muted'}
      >
        {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
      </button>
    </div>
  );
}

function App() {
  const [birthday, setBirthday] = useState(() => {
    try {
      return localStorage.getItem(DATE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [partyTodayMode, setPartyTodayMode] = useState(false);
  const countdown = useCountdown(birthday);

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Rocket launch state
  const [rocketState, setRocketState] = useState('ready'); // ready | countdown | launched
  const [launchCount, setLaunchCount] = useState(3);
  const [warpActive, setWarpActive] = useState(false);
  const rocketCardRef = useRef(null);

  // Interactive missions & surprises
  const [podsOpened, setPodsOpened] = useState([]);
  const [giftTaps, setGiftTaps] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [activePhoto, setActivePhoto] = useState(null);
  const [missions, setMissions] = useState({
    rocket: false,
    arcade: false,
    cake: false,
    pods: false,
    gift: false,
  });

  const fileInput = useRef(null);
  const giftRef = useRef(null);

  const giftUnlocked = giftTaps >= 3;
  const completedCount = Object.values(missions).filter(Boolean).length;
  const allMissionsDone = completedCount === 5;

  const markMission = useCallback((key) => {
    setMissions((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const handleDateChange = (val) => {
    setBirthday(val);
    setPartyTodayMode(false);
    try {
      localStorage.setItem(DATE_STORAGE_KEY, val);
    } catch {
      // ignore storage failure
    }
  };

  // Rocket launch sequence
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
        count: 90,
        kind: 'firework',
      });
      markMission('rocket');
      window.setTimeout(() => setWarpActive(false), 2600);
    }, 1950);
  };

  const openPod = (index, e) => {
    const already = podsOpened.includes(index);
    if (!already) {
      const next = [...podsOpened, index];
      setPodsOpened(next);
      if (sfxEnabled) playUnlock();
      if (e?.clientX) {
        triggerBurst({ x: e.clientX, y: e.clientY, count: 28, kind: 'confetti' });
      }
      if (next.length === SUPPLY_PODS.length) {
        markMission('pods');
        if (sfxEnabled) playVictory();
      }
    }
  };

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
      if (sfxEnabled) playTone(320 + next * 120, 0.14, 'square', 0.07);
      triggerBurst({ x: burstX, y: burstY, count: 18, kind: 'confetti' });
    } else {
      if (sfxEnabled) playVictory();
      triggerBurst({ x: burstX, y: burstY, count: 95, kind: 'firework' });
      markMission('gift');
    }
  };

  const triggerPartyBlast = (e) => {
    if (sfxEnabled) playVictory();
    const x = e?.clientX && e.clientX > 0 ? e.clientX : window.innerWidth / 2;
    const y = e?.clientY && e.clientY > 0 ? e.clientY : window.innerHeight * 0.25;
    triggerBurst({ x, y, count: 80, kind: 'firework' });
  };

  const addPhotos = (event) => {
    const selected = Array.from(event.target.files || []);
    const next = selected.map((file) => ({ url: URL.createObjectURL(file), name: file.name }));
    setPhotos((old) => [...old, ...next]);
    event.target.value = '';
    if (next.length && sfxEnabled) playUnlock();
  };

  const handleBackgroundTap = (e) => {
    if (e.target.closest('button, a, input, label, .letter-modal, .arcade-arena')) return;
    triggerBurst({ x: e.clientX, y: e.clientY, count: 14, kind: 'confetti' });
  };

  return (
    <main onClick={handleBackgroundTap} className={rocketState === 'countdown' ? 'screen-shake' : ''}>
      <SpaceCanvas warp={warpActive} />
      <div className="nebula nebula-cyan" aria-hidden="true" />
      <div className="nebula nebula-purple" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-badge">12</span>
          <div className="brand-text">
            <strong>DIVYA</strong>
            <span>SPACE PARTY</span>
          </div>
        </a>

        <nav aria-label="Main navigation">
          <a href="#arcade">Arcade</a>
          <a href="#cake">12 Candles</a>
          <a href="#pods">Pods</a>
          <a href="#memories">Photos</a>
          <a href="#gift">Gift</a>
        </nav>

        <div className="header-right">
          <button type="button" className="blast-btn" onClick={triggerPartyBlast}>
            <PartyPopper size={15} />
            <span>Blast!</span>
          </button>
          <MusicController
            musicPlaying={musicPlaying}
            setMusicPlaying={setMusicPlaying}
            sfxEnabled={sfxEnabled}
            setSfxEnabled={setSfxEnabled}
          />
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <div className="level-pill">
            <Sparkles size={14} />
            <span>LEVEL 12 UNLOCKED · BIRTHDAY MISSION</span>
          </div>

          <h1>
            Happy 12th<br />
            Birthday, <span className="gradient-name">Divya!</span>
          </h1>

          <p className="hero-description">
            Welcome to your own cosmic party arcade! Launch the birthday rocket, smash high scores in Space Pop, blow out all 12 candles, and crack open your mystery crate.
          </p>

          <div className="hero-actions">
            <button type="button" className="button button-gold" onClick={launchRocket}>
              <Rocket size={17} />
              {rocketState === 'ready'
                ? 'Launch Birthday Rocket!'
                : rocketState === 'countdown'
                  ? `Launching in ${launchCount}...`
                  : 'Reset Rocket Pad'}
            </button>
            <a className="button button-outline" href="#arcade">
              <Gamepad2 size={17} /> Play Space Arcade
            </a>
          </div>

          <p className="tap-tip">
            <Zap size={14} /> Pro Tip: Tap anywhere in space for mini star-bursts!
          </p>
        </div>

        <div className="hero-stage" ref={rocketCardRef}>
          <div className="orbit-ring ring-outer" />
          <div className="orbit-ring ring-inner" />
          <div className="floating-planet p-saturn" aria-hidden="true">🪐</div>
          <div className="floating-planet p-star" aria-hidden="true">✨</div>

          <div className={`rocket-pad-card ${rocketState}`}>
            <div className="pad-header">
              <span>MISSION: DIVYA-12</span>
              <span className="status-dot">
                {rocketState === 'launched' ? 'IN ORBIT!' : rocketState === 'countdown' ? `T-${launchCount}` : 'READY'}
              </span>
            </div>

            <div className="rocket-bay">
              {rocketState === 'countdown' && (
                <div className="countdown-callout" key={launchCount}>{launchCount}</div>
              )}

              <div className={`css-rocket ${rocketState}`}>
                <div className="rocket-nose" />
                <div className="rocket-body">
                  <div className="rocket-window">12</div>
                </div>
                <div className="rocket-fin fin-left" />
                <div className="rocket-fin fin-right" />
                <div className="rocket-thruster" />
                <div className={`rocket-flame ${rocketState !== 'ready' ? 'active' : ''}`} />
              </div>

              {rocketState === 'launched' && (
                <div className="orbit-celebration">
                  <strong>BLAST OFF! 🚀</strong>
                  <span>Happy 12th Birthday, Divya!</span>
                </div>
              )}
            </div>

            <button type="button" className="pad-trigger" onClick={launchRocket}>
              {rocketState === 'launched' ? (
                <><RotateCcw size={14} /> Land &amp; Launch Again</>
              ) : rocketState === 'countdown' ? (
                <><Flame size={14} /> Igniting Thrusters...</>
              ) : (
                <><Rocket size={14} /> Tap to Blast Off!</>
              )}
            </button>
          </div>
        </div>

        <a className="scroll-cue" href="#missions">
          <span>SCROLL FOR MISSIONS</span>
          <ChevronDown size={15} />
        </a>
      </section>

      {/* MISSION PROGRESS BAR */}
      <section className="missions-strip section-wrap" id="missions" aria-label="Birthday missions tracker">
        <div className={`mission-panel ${allMissionsDone ? 'all-complete' : ''}`}>
          <div className="mission-top">
            <div>
              <span className="eyebrow">COSMIC PARTY TRACKER</span>
              <h3>
                {allMissionsDone
                  ? '🏆 GALACTIC CHAMPION! All 5 Birthday Missions Complete!'
                  : `Complete all 5 missions (${completedCount}/5 done)`}
              </h3>
            </div>
            {allMissionsDone && (
              <button type="button" className="button button-gold" onClick={triggerPartyBlast}>
                <Trophy size={16} /> Champion Fireworks!
              </button>
            )}
          </div>

          <div className="xp-bar-track">
            <div className="xp-bar-fill" style={{ width: `${(completedCount / 5) * 100}%` }} />
          </div>

          <div className="mission-pills">
            <a href="#home" className={`m-pill ${missions.rocket ? 'done' : ''}`}>
              <CheckCircle2 size={14} /> 1. Launch Rocket
            </a>
            <a href="#arcade" className={`m-pill ${missions.arcade ? 'done' : ''}`}>
              <CheckCircle2 size={14} /> 2. Score 50+ Arcade
            </a>
            <a href="#cake" className={`m-pill ${missions.cake ? 'done' : ''}`}>
              <CheckCircle2 size={14} /> 3. Blow 12 Candles
            </a>
            <a href="#pods" className={`m-pill ${missions.pods ? 'done' : ''}`}>
              <CheckCircle2 size={14} /> 4. Open 4 Pods
            </a>
            <a href="#gift" className={`m-pill ${missions.gift ? 'done' : ''}`}>
              <CheckCircle2 size={14} /> 5. Crack Gift Crate
            </a>
          </div>
        </div>
      </section>

      {/* COUNTDOWN SECTION */}
      <section className="countdown-section section-wrap" aria-label="Birthday countdown">
        <div className="countdown-panel">
          <div className="countdown-left">
            <span className="eyebrow">NEXT LAUNCH DATE</span>
            <h2>Birthday <em>Countdown</em></h2>
            <p>Set Divya&apos;s birthday date or flip on Party Mode right now.</p>
          </div>

          <div className="countdown-right">
            <div className="countdown-inputs">
              <label className="date-picker-label">
                <span>Pick Date</span>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => handleDateChange(e.target.value)}
                />
              </label>
              <button
                type="button"
                className={`button ${partyTodayMode ? 'button-cyan' : 'button-outline'}`}
                onClick={(e) => {
                  const next = !partyTodayMode;
                  setPartyTodayMode(next);
                  if (next) triggerPartyBlast(e);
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
                <p className="countdown-placeholder">Choose a date above or tap &ldquo;It&apos;s Today!&rdquo; ✨</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MISSION 02: INTERACTIVE ARCADE MINI-GAME */}
      <BalloonGame
        soundEnabled={sfxEnabled}
        onMissionComplete={() => markMission('arcade')}
      />

      {/* MISSION 03: 12-CANDLE CAKE */}
      <CakeSection
        soundEnabled={sfxEnabled}
        onAllBlownOut={() => markMission('cake')}
      />

      {/* MISSION 04: MYSTERY SPACE PODS */}
      <section className="pods-section section-wrap" id="pods">
        <div className="section-heading">
          <span className="eyebrow">MISSION 04 · MYSTERY SUPPLY PODS</span>
          <h2>Crack Open All <em>4 Space Pods!</em></h2>
          <p>Each glowing pod holds a secret Level 12 birthday message from your family.</p>
        </div>

        <div className="pods-grid">
          {SUPPLY_PODS.map((pod, idx) => {
            const isOpen = podsOpened.includes(idx);
            return (
              <button
                key={pod.id}
                type="button"
                className={`pod-card ${isOpen ? 'pod-open' : ''}`}
                onClick={(e) => openPod(idx, e)}
              >
                <div className="pod-top">
                  <span>{pod.code}</span>
                  <span>{isOpen ? <Star size={16} fill="currentColor" /> : <LockKeyhole size={16} />}</span>
                </div>
                <div className="pod-icon">{pod.planet}</div>
                <p className="pod-body">{isOpen ? pod.message : pod.lockedText}</p>
                <span className="pod-chip">{isOpen ? 'UNLOCKED ✓' : 'TAP TO OPEN'}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section className="memories-section section-wrap" id="memories">
        <div className="section-heading">
          <span className="eyebrow">GALACTIC ALBUM · MEMORIES</span>
          <h2>Awesome Moments, <em>Divya&apos;s Squad.</em></h2>
          <p>Tap &ldquo;Add Photos&rdquo; from your phone or laptop to put your favorite pictures right into Divya&apos;s space gallery!</p>
        </div>

        <div className="gallery-grid">
          {photos.map((photo, index) => (
            <button
              type="button"
              className="photo-card"
              key={photo.url}
              onClick={() => setActivePhoto(photo.url)}
            >
              <img src={photo.url} alt={photo.name} />
              <span className="photo-label">MEMORY #{String(index + 1).padStart(2, '0')}</span>
            </button>
          ))}

          {SPACE_CARDS.slice(0, Math.max(0, 4 - photos.length)).map((card) => (
            <div className={`space-memory-card tone-${card.tone}`} key={card.title}>
              <div className="memory-card-top">
                <span>{card.badge}</span>
                <span>LVL 12</span>
              </div>
              <div className="memory-emoji">{card.icon}</div>
              <div>
                <h3>{card.title}</h3>
                <p>{card.note}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="gallery-tools">
          <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
          <button type="button" className="button button-cyan" onClick={() => fileInput.current?.click()}>
            <ImagePlus size={17} /> Add Your Photos
          </button>
          <span className="photo-note"><Camera size={14} /> Tap any uploaded photo to view it full-screen.</span>
        </div>
      </section>

      {/* MISSION 05: MULTI-TAP MYSTERY GIFT CRATE */}
      <section className="gift-section section-wrap" id="gift">
        <div className="gift-copy">
          <span className="eyebrow">MISSION 05 · BOSS LOOT CRATE</span>
          <h2>Tap 3 Times to <em>Crack the Vault!</em></h2>
          <p>This cosmic loot crate is double-locked for Divya&apos;s 12th birthday. Tap fast to smash the lock open!</p>
          <button type="button" className="button button-gold" onClick={handleGiftTap}>
            <Gift size={17} />
            {giftUnlocked ? 'Reset Mystery Crate' : `Tap Crate (${giftTaps}/3)`}
          </button>
        </div>

        <button
          ref={giftRef}
          type="button"
          className={`crate-stage tap-${giftTaps} ${giftUnlocked ? 'crate-open' : ''}`}
          onClick={handleGiftTap}
          aria-label="Tap birthday gift crate to open"
        >
          {!giftUnlocked ? (
            <>
              <div className="crate-aura" />
              <div className="crate-box">
                <div className="crate-lid" />
                <div className="crate-stripe-v" />
                <div className="crate-stripe-h" />
                <div className="crate-lock">
                  <LockKeyhole size={26} />
                </div>
              </div>
              <span className="crate-hint">
                {giftTaps === 0 && 'Tap 3 times to unlock!'}
                {giftTaps === 1 && 'Cracking... 2 more taps! 💥'}
                {giftTaps === 2 && 'Almost open! 1 last tap! 🔥'}
              </span>
            </>
          ) : (
            <div className="golden-pass">
              <div className="pass-badge">★ GOLDEN BIRTHDAY PASS ★</div>
              <h3>LEVEL 12 VIP VOUCHER</h3>
              <p>Redeemable with your brother for:</p>
              <ul>
                <li>🍕 Favorite Birthday Treat / Pizza</li>
                <li>🎮 Extra Gaming &amp; Party Time</li>
                <li>🎁 One Awesome Birthday Surprise!</li>
              </ul>
              <span className="pass-foot">VALID FOREVER · FOR DIVYA</span>
            </div>
          )}
        </button>
      </section>

      {/* LETTER SECTION */}
      <section className="letter-section section-wrap">
        <div className="letter-card">
          <div className="letter-icon"><Mail size={22} /></div>
          <span className="eyebrow">TRANSMISSION FROM EARTH</span>
          <h2>A Special Note for <em>Divya, Age 12.</em></h2>
          <p>Tap below to open your birthday transmission from your sibling.</p>
          <button
            type="button"
            className="button button-cyan"
            onClick={() => {
              setLetterOpen(true);
              if (sfxEnabled) playUnlock();
            }}
          >
            <Sparkles size={16} /> Open Birthday Letter
          </button>
        </div>
      </section>

      <footer className="footer">
        <p className="footer-big">🚀 Keep Reaching for the Stars, Divya! 🌟</p>
        <p className="footer-sub">Happy 12th Birthday — Made with lots of love for the best brother.</p>
      </footer>

      {letterOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setLetterOpen(false)}>
          <div
            className="letter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="letter-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setLetterOpen(false)}
              aria-label="Close letter"
            >
              <X size={20} />
            </button>
            <div className="letter-badge">🛸 PRIORITY SPACE MAIL</div>
            <h2 id="letter-title">Hey Divya — Happy 12th! 🎉</h2>
            <p>
              Turning 12 is a massive milestone! Watching you grow smarter, funnier, braver, and cooler every single year is the best thing ever.
            </p>
            <p>
              May this year bring awesome adventures, top scores, great friends, big laughs, and every dream you wish for when you blow out those 12 candles.
            </p>
            <p>
              Never stop being curious and fearless — your big adventure is just getting started!
            </p>
            <p className="letter-signoff">Happy 12th Birthday, bro! 🚀✨</p>
          </div>
        </div>
      )}

      {activePhoto && (
        <div className="photo-lightbox" onClick={() => setActivePhoto(null)}>
          <button type="button" aria-label="Close photo"><X size={24} /></button>
          <img src={activePhoto} alt="Selected birthday memory" />
        </div>
      )}
    </main>
  );
}

export default App;
