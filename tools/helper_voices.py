#!/usr/bin/env python3
"""Record the student helper's lines (tools/helper_lines.json) as small sound files, and write helper-voice.js (words + mouth movement).
   python3 -m venv v && v/bin/pip install supertonic soundfile && v/bin/python tools/helper_voices.py [line,line]      (also needs ffmpeg)
   Computer voices: Supertonic 3 (OpenRAIL-M licence: the site must say that the voices are made by a computer; helper.js does)."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from supertonic import TTS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, JS, VOICES, FPS = os.path.join(ROOT, 'audio/helper'), os.path.join(ROOT, 'helper-voice.js'), {'sami': 'M4', 'noura': 'F4'}, 12
lines = json.load(open(os.path.join(ROOT, 'tools/helper_lines.json'), encoding='utf-8'))
only = sys.argv[1].split(',') if len(sys.argv) > 1 else list(lines)
old = json.loads(open(JS, encoding='utf-8').read().split('= ', 1)[1].rstrip(';\n')) if os.path.exists(JS) else {}
os.makedirs(OUT, exist_ok=True); tts = TTS(auto_download=True)
for who, name in VOICES.items():
    style = tts.get_voice_style(voice_name=name)
    for k in only:
        if k[:3] in ('hi-', 'me-') and k[3:] != who: continue
        for lang in ('en', 'ar'):
            wav, _ = tts.synthesize(lines[k].get('say_' + lang, lines[k][lang]), voice_style=style, lang=lang)
            tmp = tempfile.mktemp('.wav'); sf.write(tmp, wav.squeeze(), 44100); mp3 = os.path.join(OUT, f'{who}-{lang}-{k}.mp3')
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2,apad=pad_dur=0.1',
                            '-ac', '1', '-ar', '44100', '-b:a', '56k', mp3], check=True)
            x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '12000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')
            e = np.array([np.sqrt(np.mean(c ** 2)) for c in np.array_split(x, max(1, round(len(x) / 12000 * FPS)))]); os.remove(tmp)
            old.setdefault(k, {}).setdefault('mouth', {})[who + '-' + lang] = ''.join(str(int(v)) for v in np.clip(e / np.percentile(e, 95) * 9, 0, 9))
out = {k: {'en': v['en'], 'ar': v['ar'], 'mouth': old[k]['mouth']} for k, v in lines.items() if k in old}
open(JS, 'w', encoding='utf-8').write("/* Written by tools/helper_voices.py. The student helper's words, and how open the mouth is (0 to 9, 12 times a second). Do not edit. */\nwindow.HELPER_SAY = " + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
