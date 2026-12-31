#!/usr/bin/env python3
"""Record the student helper's lines (tools/helper_lines.json) as small sound files, and write helper-voice.js (words + mouth movement).
   python3 -m venv v && v/bin/pip install supertonic soundfile && v/bin/python tools/helper_voices.py [line,line | new]      (also needs ffmpeg)
   "new" records only the lines that have no sound file yet. A line without "ar" is for a lab that is only in English.
   "say_en" / "say_ar": how to say it, when the written words are hard to read aloud (×, =, 1.10 V).
   Computer voices: Supertonic 3 (OpenRAIL-M licence: the site must say that the voices are made by a computer; helper.js does)."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from story_voices import story_labs
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, JS, VOICES, FPS = os.path.join(ROOT, 'audio/helper'), os.path.join(ROOT, 'helper-voice.js'), {'sami': 'M4', 'noura': 'F4'}, 12
lines = json.load(open(os.path.join(ROOT, 'tools/helper_lines.json'), encoding='utf-8'))
want = sys.argv[1] if len(sys.argv) > 1 else ''
clips = [(who, lang, k, os.path.join(OUT, f'{who}-{lang}-{k}.mp3')) for k in lines for who in VOICES for lang in ('en', 'ar')
         if lang in lines[k] and not (k[:3] in ('hi-', 'me-') and k[3:] != who)]
todo = [c for c in clips if (not os.path.exists(c[3]) if want == 'new' else not want or c[2] in want.split(','))]
os.makedirs(OUT, exist_ok=True)
if todo:
    from supertonic import TTS
    tts = TTS(auto_download=True); style = {w: tts.get_voice_style(voice_name=v) for w, v in VOICES.items()}
for who, lang, k, mp3 in todo:
    wav, _ = tts.synthesize(lines[k].get('say_' + lang, lines[k][lang]), voice_style=style[who], lang=lang)
    tmp = tempfile.mktemp('.wav'); sf.write(tmp, wav.squeeze(), 44100)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2,apad=pad_dur=0.1',
                    '-ac', '1', '-ar', '32000', '-b:a', '48k', mp3], check=True); os.remove(tmp)
out = {}
for who, lang, k, mp3 in clips:
    if not os.path.exists(mp3): continue
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '12000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')
    e = np.array([np.sqrt(np.mean(c ** 2)) for c in np.array_split(x, max(1, round(len(x) / 12000 * FPS)))])
    q = out.setdefault(k, {a: lines[k][a] for a in ('en', 'ar') if a in lines[k]}); q.setdefault('mouth', {})[who + '-' + lang] = ''.join(str(int(v)) for v in np.clip(e / np.percentile(e, 95) * 9, 0, 9))
open(JS, 'w', encoding='utf-8').write("/* Written by tools/helper_voices.py. The student helper's words, and how open the mouth is (0 to 9, 12 times a second). Do not edit. */\nwindow.HELPER_SAY = " + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n' + story_labs())
