import React, { useRef, useState } from 'react';
import { ArrowRight, Camera, Gamepad2, ImagePlus, Rocket, Sparkles, Star, X } from 'lucide-react';
import { playUnlock } from '../utils/sound';
import { triggerBurst } from '../components/SpaceCanvas';

const SPACE_CARDS = [
  { title: 'Rocket Pilot', note: 'Always aiming higher and ready for the next big adventure.', tone: 'cyan', Icon: Rocket, badge: 'PILOT 01' },
  { title: 'Arcade Boss', note: 'Unbeatable energy, quick reflexes, and unstoppable curiosity.', tone: 'purple', Icon: Gamepad2, badge: 'GAMER 02' },
  { title: 'Star Explorer', note: 'Level 12 unlocked — a whole galaxy of awesome days ahead!', tone: 'gold', Icon: Star, badge: 'STAR 03' },
  { title: 'Best Brother', note: 'The coolest brother around. Proud of who you are becoming!', tone: 'orange', Icon: Sparkles, badge: 'HERO 04' },
];

export default function PhotosPage({ photos, setPhotos, sfxEnabled, onNavigate }) {
  const [activePhoto, setActivePhoto] = useState(null);
  const fileInput = useRef(null);

  const addPhotos = (event) => {
    const selected = Array.from(event.target.files || []);
    const next = selected.map((file) => ({ url: URL.createObjectURL(file), name: file.name }));
    setPhotos((old) => [...old, ...next]);
    event.target.value = '';
    if (next.length) {
      if (sfxEnabled) playUnlock();
      triggerBurst({ count: 40, kind: 'confetti' });
    }
  };

  return (
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">GALACTIC ALBUM · MEMORIES</span>
        <h1>Awesome Moments, <em>Divya&apos;s Squad.</em></h1>
        <p>Upload photos right from your phone or computer to display them inside glowing space frames.</p>
      </div>

      <div className="gallery-tools top-tools">
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
        <button type="button" className="button button-cyan" onClick={() => fileInput.current?.click()}>
          <ImagePlus size={18} /> Add Photos From Device
        </button>
        <span className="photo-note"><Camera size={14} /> Tap any uploaded photo to view full-screen.</span>
      </div>

      <div className="gallery-grid">
        {photos.map((photo, index) => (
          <button
            type="button"
            className="photo-card glass-card"
            key={photo.url}
            onClick={() => setActivePhoto(photo.url)}
          >
            <img src={photo.url} alt={photo.name} />
            <span className="photo-label">MEMORY #{String(index + 1).padStart(2, '0')}</span>
          </button>
        ))}

        {SPACE_CARDS.slice(0, Math.max(0, 4 - photos.length)).map((card) => {
          const CardIcon = card.Icon;
          return (
            <div className={`space-memory-card glass-card tone-${card.tone}`} key={card.title}>
              <div className="memory-card-top">
                <span>{card.badge}</span>
                <span>LVL 12</span>
              </div>
              <div className="memory-emblem">
                <CardIcon size={40} />
              </div>
              <div>
                <h3>{card.title}</h3>
                <p>{card.note}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="page-next-bar">
        <button type="button" className="button button-outline" onClick={() => onNavigate('wishes')}>
          Back to Pods &amp; Letter
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('gift')}>
          Final Station: Boss Loot Vault <ArrowRight size={16} />
        </button>
      </div>

      {activePhoto && (
        <div className="photo-lightbox" onClick={() => setActivePhoto(null)}>
          <button type="button" aria-label="Close photo"><X size={24} /></button>
          <img src={activePhoto} alt="Selected birthday memory" />
        </div>
      )}
    </div>
  );
}
