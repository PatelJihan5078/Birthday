import React from 'react';
import { Gift, Sparkles } from 'lucide-react';

export function GiftEntryCover({ onOpen }) {
  return (
    <div className="gift-entry-backdrop">
      <div className="gift-entry-card" onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpen(e);
      }}>
        <div className="entry-eyebrow">BLACK &amp; GOLD VIP EDITION · LEVEL 12</div>
        <h1>A Birthday Gift<br />for <em>Divya.</em></h1>

        <div className="entry-box-wrap" aria-hidden="true">
          <div className="entry-box-glow" />
          <div className="entry-box-lid">
            <div className="entry-bow-left" />
            <div className="entry-bow-right" />
            <div className="entry-bow-knot"><Gift size={22} /></div>
          </div>
          <div className="entry-box-body">
            <div className="entry-ribbon-v" />
            <div className="entry-ribbon-h" />
            <span className="entry-box-tag">12</span>
          </div>
        </div>

        <button type="button" className="button button-gold entry-open-btn" onClick={(e) => {
          e.stopPropagation();
          onOpen(e);
        }}>
          <Sparkles size={18} /> Tap to Open Your Gift
        </button>
        <p className="entry-sub">6 surprise layers waiting inside</p>
      </div>
    </div>
  );
}

export function GiftLayerCurtain({ layerInfo }) {
  if (!layerInfo) return null;

  return (
    <div className="unwrap-curtain" aria-hidden="true" key={layerInfo.stamp}>
      <div className="unwrap-flap flap-left">
        <div className="flap-gold-trim" />
      </div>
      <div className="unwrap-flap flap-right">
        <div className="flap-gold-trim" />
      </div>
      <div className="unwrap-ribbon-center">
        <div className="unwrap-seal">
          <Gift size={24} />
        </div>
        <span className="unwrap-kicker">UNWRAPPING GIFT LAYER {layerInfo.num} OF 06</span>
        <strong>{layerInfo.title}</strong>
      </div>
    </div>
  );
}
