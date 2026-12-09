import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines, Cake, Camera, Gamepad2, Gift, Home, Mail, Music2,
  PartyPopper, Volume2, VolumeX
} from 'lucide-react';
import SpaceCanvas, { triggerBurst } from './components/SpaceCanvas';
import HomePage from './pages/HomePage';
import ArcadePage from './pages/ArcadePage';
import CakePage from './pages/CakePage';
import WishesPage from './pages/WishesPage';
import PhotosPage from './pages/PhotosPage';
import GiftPage from './pages/GiftPage';
import { BIRTHDAY_MELODY, playTone, playVictory, playWhoosh } from './utils/sound';

const NAV_PAGES = [
  { id: 'home', label: 'Launch', icon: Home },
  { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
  { id: 'cake', label: 'Cake', icon: Cake },
  { id: 'wishes', label: 'Wishes', icon: Mail },
  { id: 'photos', label: 'Photos', icon: Camera },
  { id: 'gift', label: 'Vault', icon: Gift },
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
  const [activePage, setActivePage] = useState(readHashPage);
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
    rocket: false,
    arcade: false,
    cake: false,
    pods: false,
    gift: false,
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActivePage(readHashPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((pageId) => {
    const next = VALID_PAGES.has(pageId) ? pageId : 'home';
    setActivePage(next);
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (sfxEnabled) playWhoosh();
  }, [sfxEnabled]);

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
    triggerBurst({ x, y, count: 85, kind: 'firework' });
  };

  const handleBackgroundTap = (e) => {
    if (e.target.closest('button, a, input, label, .arcade-arena, .photo-lightbox')) return;
    triggerBurst({ x: e.clientX, y: e.clientY, count: 16, kind: 'confetti' });
  };

  const completedCount = Object.values(missions).filter(Boolean).length;

  return (
    <div className="app-frame" onClick={handleBackgroundTap}>
      <SpaceCanvas warp={warpActive} />
      <div className="aurora aurora-cyan" aria-hidden="true" />
      <div className="aurora aurora-purple" aria-hidden="true" />
      <div className="aurora aurora-pink" aria-hidden="true" />

      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigateTo('home')}>
          <span className="brand-badge">12</span>
          <span className="brand-text">
            <strong>DIVYA</strong>
            <span>MISSION {completedCount}/5</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary pages">
          {NAV_PAGES.map((page) => {
            const Icon = page.icon;
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                className={`nav-tab ${isActive ? 'is-active' : ''}`}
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

      <main className="page-viewport" key={activePage}>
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

      {/* MOBILE BOTTOM APP BAR */}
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
