// timeline.js → timeline.json (read by the score, the mixer and the checks). node tools/dump_timeline.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const T = await import(path.join(here, '..', 'timeline.js'));
fs.writeFileSync(path.join(here, '..', 'timeline.json'), JSON.stringify({ BPM: T.BPM, BEAT: T.BEAT, DUR: T.DUR, SCENES: T.SCENES, HIT: T.HIT, VO: T.VO, SUBS: T.SUBS }, null, 1));
console.log('timeline.json');
