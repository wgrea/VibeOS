// aesthetics/lab/dj/pads/retro.js
// Keys reassigned by preference (best -> worst = 1 -> 0) and sorted in key order (1..9, 0)

const HIGH_NOTES = [
  { note: 'C5',  f: 523.25 }, { note: 'C#5', f: 554.37 }, { note: 'D5',  f: 587.33 }, { note: 'D#5', f: 622.25 },
  { note: 'E5',  f: 659.25 }, { note: 'F5',  f: 698.46 }, { note: 'F#5', f: 739.99 }, { note: 'G5',  f: 783.99 },
  { note: 'G#5', f: 830.61 }, { note: 'A5',  f: 880.00 }, { note: 'A#5', f: 932.33 }, { note: 'B5',  f: 987.77 }
];

const MID_12 = [
  { note: 'C3',  f: 130.81 }, { note: 'C#3', f: 138.59 }, { note: 'D3',  f: 146.83 }, { note: 'D#3', f: 155.56 },
  { note: 'E3',  f: 164.81 }, { note: 'F3',  f: 174.61 }, { note: 'F#3', f: 185.00 }, { note: 'G3',  f: 196.00 },
  { note: 'G#3', f: 207.65 }, { note: 'A3',  f: 220.00 }, { note: 'A#3', f: 233.08 }, { note: 'B3',  f: 246.94 }
];

const LOW_BASS_12 = [
  { note: 'C2',  f: 65.41 },  { note: 'C#2', f: 69.30 },  { note: 'D2',  f: 73.42 },  { note: 'D#2', f: 77.78 },
  { note: 'E2',  f: 82.41 },  { note: 'F2',  f: 87.31 },  { note: 'F#2', f: 92.50 },  { note: 'G2',  f: 98.00 },
  { note: 'G#2', f: 103.83 }, { note: 'A2',  f: 110.00 }, { note: 'A#2', f: 116.54 }, { note: 'B2',  f: 123.47 }
];


const CHORD_12 = [
  { note: 'Cm',   freqs: [261.63, 311.13, 392.00] }, // Index 0 (Q / U)
  { note: 'C#m',  freqs: [277.18, 329.63, 415.30] }, // Index 1 (W / I)
  { note: 'Dm',   freqs: [293.66, 349.23, 440.00] }, // Index 2 (E / O)
  { note: 'Eb',   freqs: [311.13, 392.00, 466.16] }, // Index 3 (R / P)
  { note: 'Em',   freqs: [329.63, 392.00, 493.88] }, // Index 4 (A / J)
  { note: 'Fm',   freqs: [349.23, 415.30, 523.25] }, // Index 5 (S / K)
  { note: 'F#m',  freqs: [369.99, 440.00, 554.37] }, // Index 6 (D / L)
  { note: 'Gm',   freqs: [392.00, 466.16, 587.33] }, // Index 7 (F / ;) — no longer drops!
  { note: 'Ab',   freqs: [415.30, 523.25, 622.25] }, // Index 8 (Z / M)
  { note: 'Am',   freqs: [440.00, 523.25, 659.25] }, // Index 9 (X / ,)
  { note: 'Bb',   freqs: [466.16, 587.33, 698.46] }, // Index 10 (C / .)
  { note: 'Bdim', freqs: [493.88, 587.33, 698.46] }  // Index 11 (V / /)
];


export const RETRO_ERA = {
  id: 'retro',
  label: 'RETRO',
  badgeColor: '#38bdf8',

  // Keys 1-4 (sorted in key order: 1, 2, 3, 4)
  leftBanks: [
    {
      key: '1',
      name: 'MARIMBA',
      color: '#c084fc',
      pads: MID_12.map((n) => ({ note: n.note, freqs: [n.f * 2], type: 'marimba', dur: 0.36 }))
    },
    {
      key: '2',
      name: 'HOUSE PN',
      color: '#fbbf24',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'housePiano', dur: 0.48 }))
    },
    {
      key: '3',
      name: 'DOOMER',
      color: '#a3e635',
      gainBoost: 1.45,
      pads: LOW_BASS_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'doomerGuitar', dur: 0.65, gainBoost: 1.45 }))
    },
    {
      key: '4',
      name: 'HOUSE HI',
      color: '#fbbf24',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5, n.f], type: 'housePiano', dur: 0.42 }))
    }
  ],

  // Keys 5-0 (sorted in key order: 5, 6, 7, 8, 9, 0)
  rightBanks: [
    {
      key: '5',
      name: 'SNES ORC',
      color: '#f472b6',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5, n.f], type: 'snesOrchestral', dur: 0.65 }))
    },
    {
      key: '6',
      name: 'MIDI PNO',
      color: '#34d399',
      pads: MID_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'userKey1', dur: 0.55 }))
    },
    {
      key: '7',
      name: 'INDIE GT',
      color: '#38bdf8',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'indieGuitar', dur: 0.65 }))
    },
    {
      key: '8',
      name: 'UPRIGHT',
      color: '#38bdf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'uprightPluck', dur: 0.45 }))
    },
    {
      key: '9',
      name: 'REED HI',
      color: '#34d399',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'thomasSynth', dur: 0.44 }))
    },
    {
      key: '0',
      name: 'CELESTA',
      color: '#fb923c',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'glassCelestaNote', dur: 0.45 }))
    }
  ],

  centerPads: {
    color: '#fb923c',
    pads: [
      { note: 'TOPHAM G4', freqs: [392.00], type: 'tophamTheme', dur: 0.75 },
      { note: 'TOPHAM C5', freqs: [523.25], type: 'tophamTheme', dur: 0.75 },
      { note: 'BOMB C2', freqs: [65.41], type: 'gbBomb', dur: 0.72 },
      { note: 'RUSH F4', freqs: [349.23], type: 'adrenalineRush', dur: 0.45 },
      { note: 'GUITAR E4', freqs: [329.63, 415.30, 493.88], type: 'indieGuitar', dur: 0.65 },
      { note: 'MARIMBA C5', freqs: [523.25], type: 'marimba', dur: 0.42 }
    ]
  }
};