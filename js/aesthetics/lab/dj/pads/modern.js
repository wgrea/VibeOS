// aesthetics/lab/dj/pads/modern.js
// Instrument menu aligned to MODERN_VOICES order (1..10 -> keys 1..9, 0)

const HIGH_NOTES = [
  { note: 'C5', f: 523.25 }, { note: 'D5', f: 587.33 }, { note: 'E5', f: 659.25 }, { note: 'F5', f: 698.46 },
  { note: 'G5', f: 783.99 }, { note: 'A5', f: 880.00 }, { note: 'B5', f: 987.77 }, { note: 'C6', f: 1046.50 },
  { note: 'D6', f: 1174.66 }, { note: 'E6', f: 1318.51 }, { note: 'G6', f: 1567.98 }, { note: 'A6', f: 1760.00 }
];

const LOW_12 = [
  { note: 'C2', f: 65.41 }, { note: 'D2', f: 73.42 }, { note: 'Eb2', f: 77.78 }, { note: 'F2', f: 87.31 },
  { note: 'G2', f: 98.00 }, { note: 'Ab2', f: 103.83 }, { note: 'Bb2', f: 116.54 }, { note: 'C3', f: 130.81 },
  { note: 'D3', f: 146.83 }, { note: 'Eb3', f: 155.56 }, { note: 'G3', f: 196.00 }, { note: 'C4', f: 261.63 }
];

const CHORD_12 = [
  { note: 'Cm', freqs: [261.63, 311.13, 392.00] },
  { note: 'Dm', freqs: [293.66, 349.23, 440.00] },
  { note: 'Eb', freqs: [311.13, 392.00, 466.16] },
  { note: 'Fm', freqs: [349.23, 415.30, 523.25] },
  { note: 'Gm', freqs: [392.00, 466.16, 587.33] },
  { note: 'Ab', freqs: [415.30, 523.25, 622.25] },
  { note: 'Bb', freqs: [466.16, 587.33, 698.46] },
  { note: 'Cm7', freqs: [261.63, 311.13, 466.16] },
  { note: 'Fm9', freqs: [349.23, 415.30, 622.25] },
  { note: 'G7', freqs: [392.00, 493.88, 587.33] },
  { note: 'AbM7', freqs: [415.30, 523.25, 783.99] },
  { note: 'Cm9', freqs: [311.13, 392.00, 587.33] }
];

export const MODERN_ERA = {
  id: 'modern',
  label: 'MODERN',
  badgeColor: '#e879f9',

  // Keys 1-4 -> Left Hand (QWERASDFZXCV, matches MODERN_VOICES // 1..4)
  leftBanks: [
    {
      key: '1',
      name: 'CHOIR',
      color: '#2dd4bf',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'surrealChoir', dur: 1.1 }))
    },
    {
      key: '2',
      name: 'DAYDREAM',
      color: '#38bdf8',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'daydreamBloom', dur: 0.85 }))
    },
    {
      key: '3',
      name: 'LIFT OFF',
      color: '#fbbf24',
      pads: LOW_12.map((n) => ({ note: n.note, freqs: [n.f * 2], type: 'airportLift', dur: 0.9 }))
    },
    {
      key: '4',
      name: 'TOUCHDWN',
      color: '#a3e635',
      pads: LOW_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'airportTouchdown', dur: 0.78 }))
    }
  ],

  // Keys 5-0 -> Right Hand (UIOPJKL:M<>?, matches MODERN_VOICES // 5..10)
  rightBanks: [
    {
      key: '5',
      name: 'RUSH FX',
      color: '#fb7185',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5], type: 'adrenalineRush', dur: 0.45 }))
    },
    {
      key: '6',
      name: 'REESE BS',
      color: '#e879f9',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.25], type: 'reeseBass', dur: 0.55 }))
    },
    {
      key: '7',
      name: 'SUB 808',
      color: '#818cf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.125], type: 'sub808', dur: 0.65 }))
    },
    {
      key: '8',
      name: 'SHIMMER',
      color: '#c084fc',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'surrealShimmer', dur: 0.75 }))
    },
    {
      key: '9',
      name: 'RISER',
      color: '#f472b6',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5], type: 'riser', dur: 0.72 }))
    },
    {
      key: '0',
      name: 'BOMB 8',
      color: '#38bdf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.25], type: 'bomb8', dur: 0.75 }))
    }
  ],

  // Center Column (TYGHBN) -> Varied pitches and contrast on N
  centerPads: {
    color: '#e879f9',
    pads: [
      { note: 'CHOIR C4', freqs: [261.63, 329.63, 392.00], type: 'surrealChoir', dur: 1.1 },
      { note: 'DREAM G4', freqs: [392.00, 493.88, 587.33], type: 'daydreamBloom', dur: 0.85 },
      { note: 'LIFT D4', freqs: [293.66], type: 'airportLift', dur: 0.9 },
      { note: 'LAND E4', freqs: [329.63], type: 'airportTouchdown', dur: 0.78 },
      { note: 'RUSH F4', freqs: [349.23], type: 'adrenalineRush', dur: 0.45 },
      { note: 'SHIMMER A5', freqs: [880.00], type: 'surrealShimmer', dur: 0.8 }
    ]
  }
};