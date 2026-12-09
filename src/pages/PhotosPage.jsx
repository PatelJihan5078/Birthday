import React, { useRef, useState } from 'react';
import { ArrowRight, Camera, Crown, Gamepad2, ImagePlus, Sparkles, Trophy, X } from 'lucide-react';
import { playUnlock } from '../utils/sound';
import { triggerBurst } from '../components/SpaceCanvas';

const VIP_CARDS = [
  { title: 'Level 12 King', note: 'Turning 12 in signature Black & Gold style.', Icon: Crown, badge: 'VIP 01' },
  { title: 'Arcade Legend', note: 'Quick reflexes, big energy, unstoppable mindset.', Icon: Gamepad2, badge: 'VIP 02' },
  { title: 'Golden Champion', note: 'Here is to a year of huge wins and proud moments.', Icon: Trophy, badge: 'VIP 03' },
  { title: 'Best Brother', note: 'Always making every day brighter and funnier.', Icon: Sparkles, badge: 'VIP 04' },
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
        <span className="eyebrow">HALL OF FAME · MEMORIES</span>
        <h1>Golden Moments, <em>Divya&apos;s Album.</em></h1>
        <p>Add your favorite photos from your phone or computer to frame them in the Black &amp; Gold gallery.</p>
      </div>

      <div className="gallery-tools top-tools">
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
        <button type="button" className="button button-gold" onClick={() => fileInput.current?.click()}>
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

        {VIP_CARDS.slice(0, Math.max(0, 4 - photos.length)).map((card) => {
          const CardIcon = card.Icon;
          return (
            <div className="space-memory-card glass-card" key={card.title}>
              <div className="memory-card-top">
                <span>{card.badge}</span>
                <span>LVL 12</span>
              </div>
              <div className="memory-emblem">
                <CardIcon size={38} />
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
          Back to Gold Seals
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('gift')}>
          Unwrap Final Layer: 24K Loot Vault <ArrowRight size={16} />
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
