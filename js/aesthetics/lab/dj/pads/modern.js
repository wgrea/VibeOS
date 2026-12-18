// aesthetics/lab/dj/pads/modern.js
// Keys reassigned by preference (best -> worst = 1 -> 0) and sorted in key order (1..9, 0)

const HIGH_NOTES = [
  { note: 'C5',  f: 523.25 }, { note: 'C#5', f: 554.37 }, { note: 'D5',  f: 587.33 }, { note: 'D#5', f: 622.25 },
  { note: 'E5',  f: 659.25 }, { note: 'F5',  f: 698.46 }, { note: 'F#5', f: 739.99 }, { note: 'G5',  f: 783.99 },
  { note: 'G#5', f: 830.61 }, { note: 'A5',  f: 880.00 }, { note: 'A#5', f: 932.33 }, { note: 'B5',  f: 987.77 }
];

const LOW_12 = [
  { note: 'C2',  f: 65.41 },  { note: 'C#2', f: 69.30 },  { note: 'D2',  f: 73.42 },  { note: 'D#2', f: 77.78 },
  { note: 'E2',  f: 82.41 },  { note: 'F2',  f: 87.31 },  { note: 'F#2', f: 92.50 },  { note: 'G2',  f: 98.00 },
  { note: 'G#2', f: 103.83 }, { note: 'A2',  f: 110.00 }, { note: 'A#2', f: 116.54 }, { note: 'B2',  f: 123.47 }
];

const CHORD_12 = [
  { note: 'Cm',   freqs: [261.63, 311.13, 392.00] },
  { note: 'C#m',  freqs: [277.18, 329.63, 415.30] },
  { note: 'Dm',   freqs: [293.66, 349.23, 440.00] },
  { note: 'Eb',   freqs: [311.13, 392.00, 466.16] },
  { note: 'Em',   freqs: [329.63, 392.00, 493.88] },
  { note: 'Fm',   freqs: [349.23, 415.30, 523.25] },
  { note: 'F#m',  freqs: [369.99, 440.00, 554.37] },
  { note: 'Gm',   freqs: [392.00, 466.16, 587.33] },
  { note: 'Ab',   freqs: [415.30, 523.25, 622.25] },
  { note: 'Am',   freqs: [440.00, 523.25, 659.25] },
  { note: 'Bb',   freqs: [466.16, 587.33, 698.46] },
  { note: 'Bdim', freqs: [493.88, 587.33, 698.46] }
];


export const MODERN_ERA = {
  id: 'modern',
  label: 'MODERN',
  badgeColor: '#e879f9',

  // Keys 1-4 (sorted in key order: 1, 2, 3, 4)
  leftBanks: [
    {
      key: '1',
      name: 'DAYDREAM',
      color: '#38bdf8',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'daydreamBloom', dur: 0.85 }))
    },
    {
      key: '2',
      name: 'CHOIR',
      color: '#2dd4bf',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'surrealChoir', dur: 1.1 }))
    },
    {
      key: '3',
      name: 'REESE BS',
      color: '#e879f9',
      pads: LOW_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'reeseBass', dur: 0.58 }))
    },
    {
      key: '4',
      name: 'SHIMMER',
      color: '#c084fc',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'surrealShimmer', dur: 0.75 }))
    }
  ],

  // Keys 5-0 (sorted in key order: 5, 6, 7, 8, 9, 0)
  rightBanks: [
    {
      key: '5',
      name: 'DUB CHORD',
      color: '#fbbf24',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'dubChordNote', dur: 0.72 }))
    },
    {
      key: '6',
      name: 'VELVET PAD',
      color: '#38bdf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5], type: 'velvetPad', dur: 0.85 }))
    },
    {
      key: '7',
      name: 'GLIDE PLUCK',
      color: '#fb7185',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'glidePluck', dur: 0.45 }))
    },
    {
      key: '8',
      name: 'TOUCHDWN',
      color: '#a3e635',
      pads: LOW_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'airportTouchdown', dur: 0.78 }))
    },
    {
      key: '9',
      name: 'SUB 808',
      color: '#818cf8',
      pads: LOW_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'sub808', dur: 0.72 }))
    },
    {
      key: '0',
      name: 'HAZE SWELL',
      color: '#f472b6',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5], type: 'hazeSwell', dur: 0.78 }))
    }
  ],

  // Center Column (TYGHBN) — 6 equalized pads
  centerPads: {
    color: '#e879f9',
    pads: [
      { note: 'CHOIR C4', freqs: [261.63, 329.63, 392.00], type: 'surrealChoir', dur: 1.1 },
      { note: 'DREAM G4', freqs: [392.00, 493.88, 587.33], type: 'daydreamBloom', dur: 0.85 },
      { note: 'VELVET D4', freqs: [293.66], type: 'velvetPad', dur: 0.9 },
      { note: 'LAND E4', freqs: [329.63], type: 'airportTouchdown', dur: 0.78 },
      { note: 'PLUCK F4', freqs: [349.23], type: 'glidePluck', dur: 0.45 },
      { note: 'SHIMMER A5', freqs: [880.00], type: 'surrealShimmer', dur: 0.8 }
    ]
  }
};