// aesthetics/lab/dj/pads/retro.js
// Instrument menu aligned to RETRO_VOICES order (1..10 -> keys 1..9, 0)

const HIGH_NOTES = [
  { note: 'C5', f: 523.25 }, { note: 'D5', f: 587.33 }, { note: 'E5', f: 659.25 }, { note: 'F5', f: 698.46 },
  { note: 'G5', f: 783.99 }, { note: 'A5', f: 880.00 }, { note: 'B5', f: 987.77 }, { note: 'C6', f: 1046.50 },
  { note: 'D6', f: 1174.66 }, { note: 'E6', f: 1318.51 }, { note: 'G6', f: 1567.98 }, { note: 'A6', f: 1760.00 }
];

const MID_12 = [
  { note: 'C3', f: 130.81 }, { note: 'D3', f: 146.83 }, { note: 'E3', f: 164.81 }, { note: 'F3', f: 174.61 },
  { note: 'G3', f: 196.00 }, { note: 'A3', f: 220.00 }, { note: 'B3', f: 246.94 }, { note: 'C4', f: 261.63 },
  { note: 'D4', f: 293.66 }, { note: 'E4', f: 329.63 }, { note: 'G4', f: 392.00 }, { note: 'A4', f: 440.00 }
];

const LOW_BASS_12 = [
  { note: 'C2', f: 65.41 }, { note: 'D2', f: 73.42 }, { note: 'Eb2', f: 77.78 }, { note: 'F2', f: 87.31 },
  { note: 'G2', f: 98.00 }, { note: 'Ab2', f: 103.83 }, { note: 'Bb2', f: 116.54 }, { note: 'C3', f: 130.81 },
  { note: 'D3', f: 146.83 }, { note: 'Eb3', f: 155.56 }, { note: 'G3', f: 196.00 }, { note: 'A3', f: 220.00 }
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

export const RETRO_ERA = {
  id: 'retro',
  label: 'RETRO',
  badgeColor: '#38bdf8',

  // Keys 1-4 -> Left Hand (QWERASDFZXCV, matches RETRO_VOICES // 1..4)
  leftBanks: [
    {
      key: '1',
      name: 'MARIMBA',
      color: '#c084fc',
      pads: MID_12.map((n) => ({ note: n.note, freqs: [n.f * 2], type: 'marimba', dur: 0.36 }))
    },
    {
      key: '2',
      name: 'INDIE GT',
      color: '#38bdf8',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'indieGuitar', dur: 0.65 }))
    },
    {
      key: '3',
      name: 'HOUSE PN',
      color: '#fbbf24',
      pads: CHORD_12.map((c) => ({ note: c.note, freqs: c.freqs, type: 'housePiano', dur: 0.48 }))
    },
    {
      key: '4',
      name: 'MIDI PNO',
      color: '#34d399',
      pads: MID_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'userKey1', dur: 0.55 }))
    }
  ],

  // Keys 5-0 -> Right Hand (UIOPJKL:M<>?, matches RETRO_VOICES // 5..10)
  rightBanks: [
    {
      key: '5',
      name: 'REED HI',
      color: '#34d399',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'thomasSynth', dur: 0.44 }))
    },
    {
      key: '6',
      name: 'SNES ORC',
      color: '#f472b6',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5, n.f], type: 'snesOrchestral', dur: 0.65 }))
    },
    {
      key: '7',
      name: 'DOOMER',
      color: '#a3e635',
      pads: LOW_BASS_12.map((n) => ({ note: n.note, freqs: [n.f], type: 'doomerGuitar', dur: 0.65 }))
    },
{
      key: '8',
      name: 'UPRIGHT',
      color: '#38bdf8',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'uprightPluck', dur: 0.45 }))
    },
{
      key: '9',
      name: 'CELESTA',
      color: '#fb923c',
      pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f], type: 'glassCelestaNote', dur: 0.45 }))
    },
// In RETRO_ERA.rightBanks -> key: '0'
{
  key: '0',
  name: 'HOUSE HI',
  color: '#fbbf24',
  pads: HIGH_NOTES.map((n) => ({ note: n.note, freqs: [n.f * 0.5, n.f], type: 'housePiano', dur: 0.42 }))
}
  ],

// Center Column (TYGHBN) — 6 equalized pads with distinct pitch & timbre contrast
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