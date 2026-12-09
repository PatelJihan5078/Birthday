import React, { useEffect, useRef, useState } from 'react';
import { Flame, Mic, MicOff, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { playPop, playVictory, playWhoosh } from '../utils/sound';
import { triggerBurst } from './SpaceCanvas';

const TOTAL_CANDLES = 12;

export default function CakeSection({ soundEnabled, onAllBlownOut }) {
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
      if (soundEnabled) playVictory();
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        triggerBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height * 0.4,
          count: 85,
          kind: 'firework',
        });
      }
      onAllBlownOut?.();
    }
  }, [allOut, soundEnabled, onAllBlownOut]);

  useEffect(() => () => {
    micCleanupRef.current?.();
  }, []);

  const blowCandle = (index, e) => {
    if (!litCandles[index]) return;
    if (soundEnabled) playPop(index * 18);
    if (e?.clientX) {
      triggerBurst({ x: e.clientX, y: e.clientY, count: 10, kind: 'confetti' });
    }
    setLitCandles((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  };

  const blowAll = () => {
    if (allOut) return;
    if (soundEnabled) playWhoosh();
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
      setMicStatus('Mic blow not supported on this browser — tap candles or the button!');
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
      setMicStatus('Blow into your mic now!');

      let active = true;
      let cooldown = 0;

      const checkVolume = () => {
        if (!active) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i];
        const avg = sum / data.length;

        if (avg > 44 && cooldown <= 0) {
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
            if (soundEnabled) playWhoosh();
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
      setMicStatus('Mic permission declined — tap candles or use the button below!');
      setMicActive(false);
    }
  };

  return (
    <section className="cake-section section-wrap" id="cake">
      <div className="section-heading">
        <span className="eyebrow">MISSION 03 · 12 CANDLES</span>
        <h2>Make a Mega Wish &amp; <em>Blow Out All 12!</em></h2>
        <p>Tap individual candles, hit the wind blast button, or blow into your phone mic to extinguish all 12 flames!</p>
      </div>

      <div className="cake-stage" ref={stageRef}>
        <div className="cake-counter-badge">
          <Flame size={15} />
          <span>{allOut ? '12 / 12 Blown Out! Wish Launched!' : `${remaining} of 12 candles lit`}</span>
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
            <span className="cake-age-tag">LVL 12</span>
          </div>
          <div className="cosmic-tier-bottom">
            <span className="tier-star s1">★</span>
            <span className="tier-star s2">✦</span>
            <span className="tier-star s3">★</span>
            <span className="cake-name-banner">DIVYA</span>
          </div>
          <div className="cosmic-plate" />
        </div>

        <p className="cake-wish-text">
          {allOut
            ? 'BOOM! All 12 candles out — your Level 12 wish is zooming across the galaxy! 🚀✨'
            : 'Close your eyes, make an epic 12th birthday wish, and blow!'}
        </p>

        <div className="cake-actions">
          {!allOut ? (
            <>
              <button className="button button-gold" onClick={blowAll}>
                <Wind size={17} /> Blow All 12 Candles!
              </button>
              <button className={`button button-outline ${micActive ? 'is-active-mic' : ''}`} onClick={toggleMic}>
                {micActive ? <MicOff size={16} /> : <Mic size={16} />}
                {micActive ? 'Stop Mic' : 'Blow with Mic'}
              </button>
            </>
          ) : (
            <button className="button button-cyan" onClick={relightAll}>
              <RotateCcw size={16} /> Relight 12 Candles
            </button>
          )}
        </div>

        {micStatus && <p className="mic-status">{micStatus}</p>}
      </div>
    </section>
  );
}
