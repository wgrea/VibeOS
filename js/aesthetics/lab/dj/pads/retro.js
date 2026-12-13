// aesthetics/lab/dj/pads/retro.js
// Instrument menu
// NOTE: File/bank names may be misleading; some banks/pads contain filler that may be moved to MODERN_ERA via '='.

const HIGH_NOTES = [
  { note: 'C5', f: 523.25 }, { note: 'D5', f: 587.33 }, { note: 'E5', f: 659.25 }, { note: 'F5', f: 698.46 },
  { note: 'G5', f: 783.99 }, { note: 'A5', f: 880.00 }, { note: 'B5', f: 987.77 }, { note: 'C6', f: 1046.50 },
  { note: 'D6', f: 1174.66 }, { note: 'E6', f: 1318.51 }, { note: 'G6', f: 1567.98 }, { note: 'A6', f: 1760.00 }
];

export const RETRO_ERA = {
  id: 'retro',
  label: 'RETRO',
  badgeColor: '#38bdf8',

  // Keys 1-4 -> Left Hand (QWER / ASDF / ZXCV)
  leftBanks: [
    {
      // [USER CHOSEN] Bank 1 — First instrument addition across all 12 keys (no Z-V drift)
      key: '1',
      name: 'MIDI PNO',
      color: '#38bdf8',
      pads: [
        { note: 'C3', freqs: [130.81], type: 'userKey1', dur: 0.45 },
        { note: 'D3', freqs: [146.83], type: 'userKey1', dur: 0.45 },
        { note: 'E3', freqs: [164.81], type: 'userKey1', dur: 0.45 },
        { note: 'F3', freqs: [174.61], type: 'userKey1', dur: 0.45 },
        { note: 'G3', freqs: [196.00], type: 'userKey1', dur: 0.45 },
        { note: 'A3', freqs: [220.00], type: 'userKey1', dur: 0.45 },
        { note: 'B3', freqs: [246.94], type: 'userKey1', dur: 0.45 },
        { note: 'C4', freqs: [261.63], type: 'userKey1', dur: 0.45 },
        { note: 'D4', freqs: [293.66], type: 'userKey1', dur: 0.45 },
        { note: 'E4', freqs: [329.63], type: 'userKey1', dur: 0.45 },
        { note: 'G4', freqs: [392.00], type: 'userKey1', dur: 0.45 },
        { note: 'A4', freqs: [440.00], type: 'userKey1', dur: 0.45 }
      ]
    },
    {
      // [USER CHOSEN] Bank 2 — Thomas synth
      key: '2',
      name: 'THMS SYN',
      color: '#34d399',
      pads: [
        { note: 'C3', freqs: [130.81], type: 'thomasSynth', dur: 0.45 },
        { note: 'D3', freqs: [146.83], type: 'thomasSynth', dur: 0.45 },
        { note: 'E3', freqs: [164.81], type: 'thomasSynth', dur: 0.45 },
        { note: 'F3', freqs: [174.61], type: 'thomasSynth', dur: 0.45 },
        { note: 'G3', freqs: [196.00], type: 'thomasSynth', dur: 0.45 },
        { note: 'A3', freqs: [220.00], type: 'thomasSynth', dur: 0.45 },
        { note: 'B3', freqs: [246.94], type: 'thomasSynth', dur: 0.45 },
        { note: 'C4', freqs: [261.63], type: 'thomasSynth', dur: 0.45 },
        // [PLACEHOLDER] Filler pads inside Bank 2
        { note: 'FILL 1', freqs: [293.66], type: 'thomasSynth', dur: 0.45 },
        { note: 'FILL 2', freqs: [329.63], type: 'thomasSynth', dur: 0.45 },
        { note: 'FILL 3', freqs: [392.00], type: 'thomasSynth', dur: 0.45 },
        { note: 'FILL 4', freqs: [440.00], type: 'thomasSynth', dur: 0.45 }
      ]
    },
    {
      // [USER CHOSEN] Bank 3 — SNES orchestral sound (starts at 3)
      key: '3',
      name: 'SNES ORC',
      color: '#f472b6',
      pads: [
        { note: 'C3', freqs: [130.81, 261.63], type: 'snesOrchestral', dur: 0.55 },
        { note: 'D3', freqs: [146.83, 293.66], type: 'snesOrchestral', dur: 0.55 },
        { note: 'Eb3', freqs: [155.56, 311.13], type: 'snesOrchestral', dur: 0.55 },
        { note: 'F3', freqs: [174.61, 349.23], type: 'snesOrchestral', dur: 0.55 },
        { note: 'G3', freqs: [196.00, 392.00], type: 'snesOrchestral', dur: 0.55 },
        { note: 'Ab3', freqs: [207.65, 415.30], type: 'snesOrchestral', dur: 0.55 },
        { note: 'Bb3', freqs: [233.08, 466.16], type: 'snesOrchestral', dur: 0.55 },
        { note: 'C4', freqs: [261.63, 523.25], type: 'snesOrchestral', dur: 0.55 },
        // [PLACEHOLDER] Filler pads inside Bank 3
        { note: 'FILL 5', freqs: [293.66, 587.33], type: 'snesOrchestral', dur: 0.55 },
        { note: 'FILL 6', freqs: [311.13, 622.25], type: 'snesOrchestral', dur: 0.55 },
        { note: 'FILL 7', freqs: [392.00, 783.99], type: 'snesOrchestral', dur: 0.55 },
        { note: 'FILL 8', freqs: [523.25, 1046.50], type: 'snesOrchestral', dur: 0.55 }
      ]
    },
    {
      // [USER CHOSEN] Bank 4 — Indie guitar, House music piano, and Doomer guitar in order
      key: '4',
      name: 'IND/HS/DM',
      color: '#a3e635',
      pads: [
        // [USER CHOSEN] Indie guitar
        { note: 'IND C', freqs: [261.63, 329.63, 392.00], type: 'indieGuitar', dur: 0.45 },
        { note: 'IND G', freqs: [196.00, 246.94, 392.00], type: 'indieGuitar', dur: 0.45 },
        { note: 'IND Am', freqs: [220.00, 261.63, 329.63], type: 'indieGuitar', dur: 0.45 },
        { note: 'IND F', freqs: [174.61, 220.00, 349.23], type: 'indieGuitar', dur: 0.45 },
        // [USER CHOSEN] House music piano
        { note: 'HSE Cm', freqs: [261.63, 311.13, 392.00], type: 'housePiano', dur: 0.42 },
        { note: 'HSE Fm', freqs: [174.61, 207.65, 261.63], type: 'housePiano', dur: 0.42 },
        { note: 'HSE Ab', freqs: [207.65, 261.63, 311.13], type: 'housePiano', dur: 0.42 },
        { note: 'HSE G7', freqs: [196.00, 246.94, 349.23], type: 'housePiano', dur: 0.42 },
        // [USER CHOSEN] Doomer guitar
        { note: 'DMR D2', freqs: [73.42], type: 'doomerGuitar', dur: 0.55 },
        { note: 'DMR F2', freqs: [87.31], type: 'doomerGuitar', dur: 0.55 },
        { note: 'DMR G2', freqs: [98.00], type: 'doomerGuitar', dur: 0.55 },
        { note: 'DMR A2', freqs: [110.00], type: 'doomerGuitar', dur: 0.55 }
      ]
    }
  ],

  // Keys 5-0 -> Right Hand (UIOP / JKL; / M,./)
  rightBanks: [
    {
      // [PLACEHOLDER] Bank 5 filler (may move to MODERN_ERA)
      key: '5',
      name: '16BIT LD',
      color: '#38bdf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'fm16', dur: 0.36 }))
    },
    {
      // [PLACEHOLDER] Bank 6 filler
      key: '6',
      name: 'SNES BEL',
      color: '#c084fc',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'bell16', dur: 0.48 }))
    },
    {
      // [PLACEHOLDER] Bank 7 filler
      key: '7',
      name: '8BIT LD',
      color: '#a3e635',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'chip8', dur: 0.24 }))
    },
    {
      // [PLACEHOLDER] Bank 8 filler
      key: '8',
      name: '16B BRAS',
      color: '#fbbf24',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5, n.f], type: 'concertBrass', dur: 0.4 }))
    },
    {
      // [PLACEHOLDER] Bank 9 mixed SFX/filler
      key: '9',
      name: 'GB BOMB',
      color: '#fb923c',
      pads: [
        { note: 'GB BOMB', type: 'gbBomb', dur: 0.72 },
        { note: 'FUSE', type: 'gbFuse', dur: 0.45 },
        { note: 'MEGA BM', type: 'bomb8', dur: 0.85 },
        { note: 'SHRAPNL', type: 'gbNoiseHit', dur: 0.26 },
        { note: '1-UP', type: 'powerup', dur: 0.38 },
        { note: 'COIN', freqs: [987.77, 1318.51], type: 'coin', dur: 0.24 },
        { note: 'LASER 1', type: 'laser', dur: 0.22 },
        { note: 'LASER 2', type: 'arcadeZap', dur: 0.26 },
        { note: 'JUMP', type: 'arcadeJump', dur: 0.22 },
        { note: 'WARP', type: 'arcadeWarp', dur: 0.45 },
        { note: 'HIT', type: 'snare', dur: 0.18 },
        { note: 'THUD', type: 'kick', dur: 0.28 }
      ]
    },
    {
      // [PLACEHOLDER] Bank 0 mixed SFX/filler
      key: '0',
      name: 'ARCADE',
      color: '#f87171',
      pads: [
        { note: 'COIN', freqs: [987.77, 1318.51], type: 'coin', dur: 0.24 },
        { note: '1-UP', type: 'powerup', dur: 0.38 },
        { note: 'JUMP', type: 'arcadeJump', dur: 0.22 },
        { note: 'ZAP', type: 'arcadeZap', dur: 0.25 },
        { note: 'GB BOMB', type: 'gbBomb', dur: 0.72 },
        { note: 'WARP', type: 'arcadeWarp', dur: 0.45 },
        { note: 'BOSS', type: 'drop', dur: 0.5 },
        { note: 'ALARM', type: 'siren', dur: 0.4 },
        { note: 'LASER', type: 'laser', dur: 0.22 },
        { note: 'AIRHORN', type: 'airhorn', dur: 0.48 },
        { note: '16B TOM', freqs: [220], type: 'tom', dur: 0.24 },
        { note: '16B KCK', type: 'kick', dur: 0.28 }
      ]
    }
  ],

  // Center Column (T Y G H B N) -> Game Boy Bomb, Sir Topham Hatt (Y), Gravity Falls "Yeah!", and center pads
  centerPads: {
    color: '#fb923c',
    pads: [
      // [USER CHOSEN] T — Game Boy bomb on middle keys
      { note: 'GB BOMB', type: 'gbBomb', dur: 0.72 },
      // [USER CHOSEN] Y — Sir Topham Hatt motif (consider swapping to an .mp3 clip if desired)
      { note: 'TOPHAM', type: 'tophamTheme', dur: 0.75 },
      // [USER CHOSEN] G — Gravity Falls "Yeah!" (.mp3 backed)
      { note: 'YEAH!', type: 'gravityFallsYeah', dur: 0.65 },
      // [PLACEHOLDER] Remaining center pads (swap later)
      { note: '8B HAT', type: 'hihat', dur: 0.08 },
      { note: '8B KICK', type: 'kick', dur: 0.26 },
      { note: 'COIN', freqs: [987.77, 1318.51], type: 'coin', dur: 0.24 }
    ]
  }
};