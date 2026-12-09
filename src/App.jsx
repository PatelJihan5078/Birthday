import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines, Cake, Camera, Crown, Gamepad2, Gift, Mail, Music2,
  PartyPopper, Volume2, VolumeX
} from 'lucide-react';
import SpaceCanvas, { triggerBurst } from './components/SpaceCanvas';
import { GiftEntryCover, GiftLayerCurtain } from './components/GiftUnwrap';
import HomePage from './pages/HomePage';
import ArcadePage from './pages/ArcadePage';
import CakePage from './pages/CakePage';
import WishesPage from './pages/WishesPage';
import PhotosPage from './pages/PhotosPage';
import GiftPage from './pages/GiftPage';
import { BIRTHDAY_MELODY, playTone, playUnlock, playVictory } from './utils/sound';

const NAV_PAGES = [
  { id: 'home', label: 'VIP', num: '01', title: 'Royal Level 12 Crest', icon: Crown },
  { id: 'arcade', label: 'Arcade', num: '02', title: 'Gold Rush Arcade', icon: Gamepad2 },
  { id: 'cake', label: 'Cake', num: '03', title: '12 Golden Candles', icon: Cake },
  { id: 'wishes', label: 'Wishes', num: '04', title: 'Gold Seals & Letter', icon: Mail },
  { id: 'photos', label: 'Photos', num: '05', title: 'Hall of Fame Album', icon: Camera },
  { id: 'gift', label: 'Vault', num: '06', title: '24K Golden VIP Pass', icon: Gift },
];

const VALID_PAGES = new Set(NAV_PAGES.map((p) => p.id));
const DATE_STORAGE_KEY = 'divya_12_birthday_date';

function readHashPage() {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '').trim().toLowerCase();
  return VALID_PAGES.has(raw) ? raw : 'home';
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
        <span>{musicPlaying ? 'Song On' : 'Song'}</span>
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

export default function App() {
  const [giftOpened, setGiftOpened] = useState(false);
  const [activePage, setActivePage] = useState(readHashPage);
  const [unwrapLayer, setUnwrapLayer] = useState(null);
  const [unwrappedPages, setUnwrappedPages] = useState(() => [readHashPage()]);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [warpActive, setWarpActive] = useState(false);

  const [birthday, setBirthday] = useState(() => {
    try {
      return localStorage.getItem(DATE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [partyTodayMode, setPartyTodayMode] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());
  const [photos, setPhotos] = useState([]);
  const [missions, setMissions] = useState({
    crest: false,
    arcade: false,
    cake: false,
    pods: false,
    gift: false,
  });

  const swapTimerRef = useRef(null);
  const clearTimerRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActivePage(readHashPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => () => {
    if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
  }, []);

  const triggerUnwrap = useCallback((pageMeta) => {
    if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);

    setUnwrapLayer({ num: pageMeta.num, title: pageMeta.title, stamp: Date.now() });

    if (sfxEnabled) playUnlock();
    triggerBurst({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.45,
      count: 42,
      kind: 'confetti',
    });

    swapTimerRef.current = window.setTimeout(() => {
      setActivePage(pageMeta.id);
      setUnwrappedPages((prev) => (prev.includes(pageMeta.id) ? prev : [...prev, pageMeta.id]));
      if (window.location.hash !== `#${pageMeta.id}`) {
        window.history.pushState(null, '', `#${pageMeta.id}`);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 240);

    clearTimerRef.current = window.setTimeout(() => {
      setUnwrapLayer(null);
    }, 860);
  }, [sfxEnabled]);

  const navigateTo = useCallback((pageId) => {
    const nextId = VALID_PAGES.has(pageId) ? pageId : 'home';
    if (nextId === activePage && !unwrapLayer) return;
    const meta = NAV_PAGES.find((p) => p.id === nextId) || NAV_PAGES[0];
    triggerUnwrap(meta);
  }, [activePage, unwrapLayer, triggerUnwrap]);

  const openInitialGift = (e) => {
    setGiftOpened(true);
    const meta = NAV_PAGES.find((p) => p.id === activePage) || NAV_PAGES[0];
    if (sfxEnabled) playVictory();
    triggerBurst({
      x: e?.clientX || window.innerWidth / 2,
      y: e?.clientY || window.innerHeight / 2,
      count: 95,
      kind: 'firework',
    });
    setUnwrapLayer({ num: meta.num, title: meta.title, stamp: Date.now() });
    clearTimerRef.current = window.setTimeout(() => setUnwrapLayer(null), 860);
  };

  const markMission = useCallback((key) => {
    setMissions((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const handleDateChange = (val) => {
    setBirthday(val);
    setPartyTodayMode(false);
    try {
      localStorage.setItem(DATE_STORAGE_KEY, val);
    } catch {
      // ignore
    }
  };

  const triggerPartyBlast = (e) => {
    if (sfxEnabled) playVictory();
    const x = e?.clientX && e.clientX > 0 ? e.clientX : window.innerWidth / 2;
    const y = e?.clientY && e.clientY > 0 ? e.clientY : window.innerHeight * 0.25;
    triggerBurst({ x, y, count: 90, kind: 'firework' });
  };

  const handleBackgroundTap = (e) => {
    if (!giftOpened) return;
    if (e.target.closest('button, a, input, label, .arcade-arena, .photo-lightbox')) return;
    triggerBurst({ x: e.clientX, y: e.clientY, count: 16, kind: 'confetti' });
  };

  const currentMeta = NAV_PAGES.find((p) => p.id === activePage) || NAV_PAGES[0];

  return (
    <div className="app-frame" onClick={handleBackgroundTap}>
      <SpaceCanvas warp={warpActive} />
      <div className="aurora aurora-gold-top" aria-hidden="true" />
      <div className="aurora aurora-amber-bottom" aria-hidden="true" />

      {!giftOpened && <GiftEntryCover onOpen={openInitialGift} />}
      <GiftLayerCurtain layerInfo={unwrapLayer} />

      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigateTo('home')}>
          <span className="brand-badge">12</span>
          <span className="brand-text">
            <strong>DIVYA</strong>
            <span>GIFT {unwrappedPages.length}/6</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary pages">
          {NAV_PAGES.map((page) => {
            const Icon = page.icon;
            const isActive = activePage === page.id;
            const isOpened = unwrappedPages.includes(page.id);
            return (
              <button
                key={page.id}
                type="button"
                className={`nav-tab ${isActive ? 'is-active' : ''} ${isOpened ? 'is-opened' : ''}`}
                onClick={() => navigateTo(page.id)}
              >
                <Icon size={15} />
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-right">
          <button type="button" className="blast-btn" onClick={triggerPartyBlast}>
            <PartyPopper size={15} />
            <span>Gold Blast</span>
          </button>
          <MusicController
            musicPlaying={musicPlaying}
            setMusicPlaying={setMusicPlaying}
            sfxEnabled={sfxEnabled}
            setSfxEnabled={setSfxEnabled}
          />
        </div>
      </header>

      {/* GIFT LAYER RIBBON INDICATOR */}
      <div className="gift-ribbon-bar">
        <span className="ribbon-badge">🎁 LAYER {currentMeta.num} / 06</span>
        <span className="ribbon-title">{currentMeta.title}</span>
      </div>

      <main className="page-viewport gift-box-reveal" key={activePage}>
        {activePage === 'home' && (
          <HomePage
            onNavigate={navigateTo}
            missions={missions}
            onMissionComplete={markMission}
            sfxEnabled={sfxEnabled}
            setWarpActive={setWarpActive}
            birthday={birthday}
            onDateChange={handleDateChange}
            partyTodayMode={partyTodayMode}
            setPartyTodayMode={setPartyTodayMode}
            nowTick={nowTick}
          />
        )}

        {activePage === 'arcade' && (
          <ArcadePage
            sfxEnabled={sfxEnabled}
            onMissionComplete={() => markMission('arcade')}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'cake' && (
          <CakePage
            sfxEnabled={sfxEnabled}
            onMissionComplete={() => markMission('cake')}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'wishes' && (
          <WishesPage
            sfxEnabled={sfxEnabled}
            onMissionComplete={() => markMission('pods')}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'photos' && (
          <PhotosPage
            photos={photos}
            setPhotos={setPhotos}
            sfxEnabled={sfxEnabled}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'gift' && (
          <GiftPage
            missions={missions}
            onMissionComplete={() => markMission('gift')}
            sfxEnabled={sfxEnabled}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <nav className="mobile-dock" aria-label="Mobile page navigation">
        {NAV_PAGES.map((page) => {
          const Icon = page.icon;
          const isActive = activePage === page.id;
          return (
            <button
              key={page.id}
              type="button"
              className={`dock-item ${isActive ? 'is-active' : ''}`}
              onClick={() => navigateTo(page.id)}
            >
              <span className="dock-icon"><Icon size={18} /></span>
              <span className="dock-label">{page.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
