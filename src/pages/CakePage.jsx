import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Flame, Mic, MicOff, RotateCcw, Wind } from 'lucide-react';
import { playPop, playVictory, playWhoosh } from '../utils/sound';
import { triggerBurst } from '../components/SpaceCanvas';

const TOTAL_CANDLES = 12;

export default function CakePage({ sfxEnabled, onMissionComplete, onNavigate }) {
  const [litCandles, setLitCandles] = useState(() => Array(TOTAL_CANDLES).fill(true));
  const [micActive, setMicActive] = useState(false);
  const [micStatus, setMicStatus] = useState('');
  const stageRef = useRef(null);
  const micCleanupRef = useRef(null);
  const celebratedRef = useRef(false);

  const remaining = litCandles.filter(Boolean).length;
  const allOut = remaining === 0;

  useEffect(() => {
    if (allOut && !celebratedRef.current) {
      celebratedRef.current = true;
      if (sfxEnabled) playVictory();
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        triggerBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height * 0.4,
          count: 95,
          kind: 'firework',
        });
      }
      onMissionComplete();
    }
  }, [allOut, sfxEnabled, onMissionComplete]);

  useEffect(() => () => {
    micCleanupRef.current?.();
  }, []);

  const blowCandle = (index, e) => {
    if (!litCandles[index]) return;
    if (sfxEnabled) playPop(index * 18);
    if (e?.clientX) {
      triggerBurst({ x: e.clientX, y: e.clientY, count: 12, kind: 'confetti' });
    }
    setLitCandles((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  };

  const blowAll = () => {
    if (allOut) return;
    if (sfxEnabled) playWhoosh();
    setLitCandles(Array(TOTAL_CANDLES).fill(false));
  };

  const relightAll = () => {
    celebratedRef.current = false;
    setLitCandles(Array(TOTAL_CANDLES).fill(true));
  };

  const toggleMic = async () => {
    if (micActive) {
      micCleanupRef.current?.();
      micCleanupRef.current = null;
      setMicActive(false);
      setMicStatus('');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus('Mic blow not supported on this browser — tap candles or Blow All!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      setMicStatus('Blow steadily toward your microphone now!');

      let active = true;
      let cooldown = 0;

      const checkVolume = () => {
        if (!active) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i];
        const avg = sum / data.length;

        if (avg > 42 && cooldown <= 0) {
          cooldown = 12;
          setLitCandles((prev) => {
            const litIndices = prev.map((v, i) => (v ? i : -1)).filter((i) => i !== -1);
            if (litIndices.length === 0) return prev;
            const next = [...prev];
            const toBlow = Math.min(3, litIndices.length);
            for (let k = 0; k < toBlow; k += 1) {
              const pick = litIndices.splice(Math.floor(Math.random() * litIndices.length), 1)[0];
              next[pick] = false;
            }
            if (sfxEnabled) playWhoosh();
            return next;
          });
        }
        if (cooldown > 0) cooldown -= 1;
        requestAnimationFrame(checkVolume);
      };

      requestAnimationFrame(checkVolume);

      micCleanupRef.current = () => {
        active = false;
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
      };
    } catch {
      setMicStatus('Mic permission declined — tap candles or use the Blow All button!');
      setMicActive(false);
    }
  };

  return (
    <div className="page-enter page-shell">
      <div className="page-header-block">
        <span className="eyebrow">MISSION 03 · 12 BIRTHDAY CANDLES</span>
        <h1>Make a Wish &amp; <em>Blow Out All 12!</em></h1>
        <p>Tap each glowing candle, hit Wind Blast, or blow into your phone mic to extinguish all 12 flames.</p>
      </div>

      <div className="cake-stage glass-card" ref={stageRef}>
        <div className={`cake-counter-badge ${allOut ? 'all-out' : ''}`}>
          <Flame size={15} />
          <span>{allOut ? '12 / 12 Blown Out! Wish Launched!' : `${remaining} of 12 candles glowing`}</span>
        </div>

        <div className={`galactic-cake ${allOut ? 'cake-celebrated' : ''}`}>
          <div className="candles-row">
            {litCandles.map((lit, i) => (
              <button
                key={i}
                type="button"
                className={`cake-candle-btn ${lit ? 'is-lit' : 'is-out'}`}
                onClick={(e) => blowCandle(i, e)}
                aria-label={lit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} blown out`}
              >
                <span className={`candle-flame-fx ${lit ? '' : 'out'}`} />
                {!lit && <span className="candle-smoke" />}
                <span className="candle-stick" />
              </button>
            ))}
          </div>

          <div className="cosmic-tier-top">
            <span className="icing-drip d1" />
            <span className="icing-drip d2" />
            <span className="icing-drip d3" />
            <span className="icing-drip d4" />
            <span className="sprinkle sp1" />
            <span className="sprinkle sp2" />
            <span className="sprinkle sp3" />
            <span className="cake-age-tag">LEVEL 12</span>
          </div>

          <div className="cosmic-tier-bottom">
            <span className="tier-star s1">★</span>
            <span className="tier-star s2">✦</span>
            <span className="tier-star s3">★</span>
            <span className="tier-star s4">✦</span>
            <span className="cake-name-banner">DIVYA</span>
          </div>

          <div className="cosmic-plate" />
        </div>

        <p className="cake-wish-text">
          {allOut
            ? 'BOOM! All 12 candles out — your Level 12 birthday wish is zooming across the galaxy! 🚀✨'
            : 'Close your eyes, make an awesome 12th birthday wish, and blow out the candles!'}
        </p>

        <div className="cake-actions">
          {!allOut ? (
            <>
              <button type="button" className="button button-gold" onClick={blowAll}>
                <Wind size={17} /> Blow All 12 Candles!
              </button>
              <button
                type="button"
                className={`button button-outline ${micActive ? 'is-active-mic' : ''}`}
                onClick={toggleMic}
              >
                {micActive ? <MicOff size={16} /> : <Mic size={16} />}
                {micActive ? 'Stop Mic' : 'Blow with Mic'}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="button button-outline" onClick={relightAll}>
                <RotateCcw size={16} /> Relight 12 Candles
              </button>
              <button type="button" className="button button-cyan" onClick={() => onNavigate('wishes')}>
                Next: Space Pods &amp; Letter <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>

        {micStatus && <p className="mic-status">{micStatus}</p>}
      </div>

      <div className="page-next-bar">
        <button type="button" className="button button-outline" onClick={() => onNavigate('arcade')}>
          Back to Arcade
        </button>
        <button type="button" className="button button-gold" onClick={() => onNavigate('wishes')}>
          Next Station: Pods &amp; Letter <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
