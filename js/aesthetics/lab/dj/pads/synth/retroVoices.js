// aesthetics/lab/dj/pads/synth/retroVoices.js
// Retro Sound Recipes

export const RETRO_VOICES = {
  // [USER CHOSEN] Sir Topham Hatt motif (tune or swap for an .mp3 buffer if preferred)
  tophamTheme({ ac, masterOut, now }) {
    const notes = [
      { f: 392.00, t: 0.00, d: 0.14 }, // G4
      { f: 523.25, t: 0.15, d: 0.14 }, // C5
      { f: 659.25, t: 0.30, d: 0.14 }, // E5
      { f: 587.33, t: 0.45, d: 0.24 }  // D5
    ];

    notes.forEach(({ f, t, d }) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.28, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(masterOut);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  },

  // [USER CHOSEN] Gravity Falls "Yeah!" MP3 trigger (do not remove buffer hookup)
  gravityFallsYeah({ ac, masterOut, yeahSampleBuffer, now }) {
    if (!yeahSampleBuffer) return;
    const src = ac.createBufferSource();
    src.buffer = yeahSampleBuffer;
    src.connect(masterOut);
    src.start(now);
  },

  // [USER CHOSEN] Bank 1 — MIDI-style piano voice (brighter attack + filter decay)
  userKey1({ ac, masterOut, pad, now, dur }) {
    const freq = pad.freqs?.at(0) ?? 261.63;
    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 8, 4500), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 220), now + dur);

    const harmGain = ac.createGain();
    harmGain.gain.setValueAtTime(0.18, now);
    harmGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.45);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(filter);
    osc2.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur);
    osc2.stop(now + dur);
  },

  // [USER CHOSEN] Bank 2 — Thomas synth lead
  thomasSynth({ ac, masterOut, pad, now, dur }) {
    const freq = pad.freqs?.at(0) ?? 392.00;
    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    osc1.type = 'square';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.005, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5, now);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur);
    osc2.stop(now + dur);
  },

// [USER CHOSEN] Bank 3 — SNES JRPG / Final Fantasy-style string/pad swell
  snesOrchestral({ ac, masterOut, pad, now, dur }) {
    const freqs = pad.freqs?.length ? pad.freqs : [261.63];
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.linearRampToValueAtTime(1950, now + Math.min(0.28, dur * 0.5));
    filter.frequency.exponentialRampToValueAtTime(520, now + dur);

    const outGain = ac.createGain();
    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(0.26, now + Math.min(0.14, dur * 0.35));
    outGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(outGain);
    outGain.connect(masterOut);

    freqs.forEach((f, idx) => {
      [-6, 6].forEach((det) => {
        const osc = ac.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + dur);
      });
    });
  },

  // [USER CHOSEN] Indie guitar — bright jangly pluck
  indieGuitar({ ac, masterOut, pad, now, dur }) {
    const freqs = pad.freqs?.length ? pad.freqs : [220.00];
    const filter = ac.createBiquadFilter();
    filter.type = 'peaking';
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(2.2, now);
    filter.gain.setValueAtTime(5, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(gain);
    gain.connect(masterOut);

    freqs.forEach((f, i) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.012);
      osc.connect(filter);
      osc.start(now + i * 0.012);
      osc.stop(now + dur);
    });
  },

  // [USER CHOSEN] House music piano — punchy chord stab with fast filter snap
  housePiano({ ac, masterOut, pad, now, dur }) {
    const freqs = pad.freqs?.length ? pad.freqs : [261.63, 311.13, 392.00];
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(5200, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + Math.min(0.24, dur * 0.65));

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(gain);
    gain.connect(masterOut);

    freqs.forEach((f) => {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur);
    });
  },

  // [USER CHOSEN] Doomer guitar — moody, slightly detuned post-punk tone
  doomerGuitar({ ac, masterOut, pad, now, dur }) {
    const freq = pad.freqs?.at(0) ?? 146.83;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + dur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(gain);
    gain.connect(masterOut);

    [-9, 9].forEach((det) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(det, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur);
    });
  },

  gbBomb({ ac, masterOut, gbNoiseBuffer, now, dur }) {
    const noise = ac.createBufferSource();
    noise.buffer = gbNoiseBuffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + dur);

    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(0.58, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(masterOut);
    noise.start(now);
    noise.stop(now + dur);

    const sub = ac.createOscillator();
    const sGain = ac.createGain();
    sub.type = 'square';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + dur * 0.65);
    sGain.gain.setValueAtTime(0.32, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.65);
    sub.connect(sGain);
    sGain.connect(masterOut);
    sub.start(now);
    sub.stop(now + dur * 0.65);
  },

  gbFuse({ ac, masterOut, gbNoiseBuffer, now, dur }) {
    const noise = ac.createBufferSource();
    noise.buffer = gbNoiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);
    noise.start(now);
    noise.stop(now + dur);
  },

  gbNoiseHit({ ac, masterOut, gbNoiseBuffer, now, dur }) {
    const noise = ac.createBufferSource();
    noise.buffer = gbNoiseBuffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(gain);
    gain.connect(masterOut);
    noise.start(now);
    noise.stop(now + dur);
  },

  arcadeJump({ ac, masterOut, now, dur }) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + dur);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + dur);
  },

  arcadeZap({ ac, masterOut, now, dur }) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1600, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + dur);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + dur);
  },

  arcadeWarp({ ac, masterOut, now, dur }) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(180, now + dur * 0.33);
    osc.frequency.linearRampToValueAtTime(480, now + dur * 0.66);
    osc.frequency.linearRampToValueAtTime(220, now + dur);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + dur);
  },

  fm16Bass({ ac, masterOut, pad, now, dur }) {
    const freq = pad.freqs.at(0);
    const carrier = ac.createOscillator();
    const mod = ac.createOscillator();
    const modGain = ac.createGain();
    const outGain = ac.createGain();

    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(freq, now);

    mod.type = 'sawtooth';
    mod.frequency.setValueAtTime(freq * 2, now);
    modGain.gain.setValueAtTime(freq * 2.4, now);
    modGain.gain.exponentialRampToValueAtTime(15, now + dur * 0.6);

    outGain.gain.setValueAtTime(0.55, now);
    outGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(masterOut);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + dur);
    mod.stop(now + dur);
  },

  fm16({ ac, masterOut, pad, now, dur }) {
    const freq = pad.freqs.at(0);
    const carrier = ac.createOscillator();
    const mod = ac.createOscillator();
    const modGain = ac.createGain();
    const outGain = ac.createGain();

    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(freq, now);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2, now);
    modGain.gain.setValueAtTime(freq * 1.6, now);
    modGain.gain.exponentialRampToValueAtTime(10, now + dur * 0.7);

    outGain.gain.setValueAtTime(0.32, now);
    outGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(masterOut);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + dur);
    mod.stop(now + dur);
  },

  bell16({ ac, masterOut, pad, now, dur }) {
    const f = pad.freqs.at(0);
    [f, f * 2.5].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(i === 0 ? 0.28 : 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(masterOut);
      osc.start(now);
      osc.stop(now + dur);
    });
  },

  chip8({ ac, masterOut, pad, now, dur }) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(pad.freqs.at(0), now);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(masterOut);
    osc.start(now);
    osc.stop(now + dur);
  },

  coin({ ac, masterOut, pad, now }) {
    pad.freqs.forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const start = now + i * 0.075;
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.24, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(masterOut);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  },

  powerup({ ac, masterOut, now }) {
    const notes = [330, 392, 659.25, 523.25, 587.33, 783.99];
    notes.forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const start = now + i * 0.055;
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
      osc.connect(gain);
      gain.connect(masterOut);
      osc.start(start);
      osc.stop(start + 0.08);
    });
  }
};