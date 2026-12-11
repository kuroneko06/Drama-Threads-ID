#!/bin/sh
# Rebuild "The Bean's Descent" from scratch: sh films/kopi-deco/build.sh (from any directory)
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
sh "$HERE/tools/fonts.sh"                                              # fonts (OFL) → fonts/
cd "$LIB"; PY="$LIB/.venv/bin/python"
"$PY" core/audio/sampler.py --need "$HERE/music/score.py"             # sample libraries before the long steps
node "$HERE/tools/dump_timeline.mjs"                                   # 1. timeline.js → timeline.json
"$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                # 2. narration (Kokoro, offline)
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" || echo "! speech check failed or could not run (needs the Whisper model from huggingface.co)"
"$PY" "$HERE/music/score.py"                                           # 3. score → music/score.wav
node core/render/events.mjs "$HERE"                                    # 4. sound events → events.json
"$PY" "$HERE/mix.py"                                                   # 5. foley + voice + ducking → out/mix.wav
"$PY" -c "import json; T=json.load(open('$HERE/timeline.json')); json.dump([{'t0':s['t0'],'t1':s['t1'],'text':s['text']} for s in T['SUBS']], open('$HERE/out/srt.json','w'))"
"$PY" core/render/srt.py "$HERE/out/srt.json" "$HERE/subtitles_id.srt" # 6. Indonesian subtitles (also burned in)
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"   # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/kopi-deco.mp4" 24 2   # 8. master −14 LUFS
node core/render/still.mjs "$HERE" 28.4 --q nosub=1 --out "$HERE/out/still" --prefix p_ && cp "$HERE/out/still/p_28.4.jpg" "$HERE/poster.jpg"
