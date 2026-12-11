// One timeline for picture, score, foley, subtitles. Foxtrot at 120 bpm: 1 beat = 0.5 s, 1 bar = 2 s.
export const BPM = 120, BEAT = 60 / BPM, DUR = 30;

export const SCENES = {
  dawn:  [0.0, 7.0],    // hillside, cherry, split, fall
  roast: [7.0, 12.0],   // floor 3: the roaster
  dial:  [12.0, 13.5],  // insert: the floor dial, near-silence
  mill:  [13.5, 20.0],  // floor 2: overhead mirrored mill (signature)
  brew:  [20.0, 24.5],  // floor 1: the pour
  city:  [24.5, 30.0],  // pull back: tower-machine, skyline, KOPI
};

// key hits (seconds) shared by picture and score
export const HIT = {
  axis: 0.0, burst: 0.4, split: 4.5, fall: 5.0, cutRoast: 7.0,
  crackles: [9.0, 9.5, 10.0, 10.5, 10.75, 11.0, 11.25, 11.5],
  ticks: [12.0, 12.5], dialChunk: 13.0, cutMill: 13.5, shatter: 14.5, lock: 18.5,
  cutBrew: 20.0, pour: 20.6, cutCity: 24.5,
  bulbs: [26.0, 26.5, 27.0, 27.5], chase: 28.0, final: 29.0,
};

// narration (English voice) with Indonesian subtitles
export const VO = [
  { id: 'l1', t: 1.2 },
  { id: 'l2', t: 4.9 },
  { id: 'l3', t: 7.8 },
  { id: 'l4', t: 14.6 },
  { id: 'l5', t: 20.6 },
  { id: 'l6', t: 25.3 },
];
export const SUBS = [
  { t0: 1.1, t1: 4.3, text: 'Tinggi di perbukitan, pagi dimulai.' },
  { t0: 4.8, t1: 7.4, text: 'Sebutir buah kopi jatuh.' },
  { t0: 7.7, t1: 11.8, text: 'Api mengubahnya dari hijau menjadi perunggu.' },
  { t0: 14.5, t1: 18.3, text: 'Baja memecahnya menjadi seribu bintang.' },
  { t0: 20.5, t1: 24.2, text: 'Air panas menarik keluar emasnya.' },
  { t0: 25.2, t1: 28.8, text: 'Dan kota pun terbangun.' },
];

// sound events for the mixer (exported through window.EV → events.json)
export function events() {
  const E = [];
  const p = (t, type, o = {}) => E.push({ t, type, ...o });
  p(0.0, 'wind', { dur: 7.2 }); p(0.0, 'birds', { dur: 6.5 });
  p(2.2, 'creak'); p(4.5, 'crack'); p(5.0, 'whoosh', { dur: 1.6 });
  p(6.5, 'fire', { dur: 5.6 });                         // J-cut: the roaster enters before the cut
  p(7.0, 'clang'); p(7.6, 'drum', { dur: 4.3 });
  HIT.crackles.forEach((t, i) => p(t, 'crackle', { i }));
  HIT.ticks.forEach(t => p(t, 'tick')); p(HIT.dialChunk, 'chunk');
  p(13.5, 'hum', { dur: 6.6 }); p(13.5, 'clank'); p(14.5, 'grind', { dur: 3.9 });
  for (let i = 0; i < 6; i++) p(15.0 + i * 0.5, 'clank', { soft: 1 });
  p(18.5, 'sparkle');
  p(19.6, 'steam', { dur: 4.9 });                       // J-cut into the brew
  p(20.6, 'pour', { dur: 3.3 }); p(24.0, 'clink');
  p(24.5, 'city', { dur: 5.5 });
  HIT.bulbs.forEach((t, i) => p(t, 'bulb', { i }));
  return E.sort((a, b) => a.t - b.t);
}
