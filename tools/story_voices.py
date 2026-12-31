#!/usr/bin/env python3
"""Record the stories of the labs with the voices of Sami and Noura. After a change in a story:
     node tools/story_texts.js forces             reads the words of the story from the lab (tools/story_lines.json)
     v/bin/python tools/story_voices.py forces    records what is new, removes what is old (v: see tools/helper_voices.py)
   Two halves at the same time:  ... story_voices.py all 0/2   and   ... story_voices.py all 1/2   then once more without the part.
   Files: audio/story/<lab>/<id>-<who>.mp3, and audio/story/<lab>.js with the mouth movement. The id is made from the words (helper.js does the same),
   so a story with new words has no old voice: the sound button is hidden until it is recorded again. tools/say_math.py says how formulas are read."""
import glob, json, os, subprocess, sys, tempfile
import numpy as np
from say_math import say
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIR, FPS, VOICES = os.path.join(ROOT, 'audio/story'), 12, {'sami': 'M4', 'noura': 'F4'}
SPELL = {'joule': 'jool', 'thymine': 'thigh-meen', 'undoped': 'un-doped'}   # English words that the voice says badly, written as they sound
def sound(text, lang):
    for a, b in SPELL.items() if lang == 'en' else (): text = text.replace(a, b)
    return text
def key(text):   # FNV-1a, the same as storyId() in helper.js
    h = 2166136261
    for c in np.frombuffer(text.encode('utf-16-le'), '<u2'): h = ((h ^ int(c)) * 16777619) & 0xffffffff
    return '%08x' % h
def main():
    data = json.load(open(os.path.join(ROOT, 'tools/story_lines.json'), encoding='utf-8')); want = sys.argv[1] if len(sys.argv) > 1 else 'all'; i, n = map(int, sys.argv[2].split('/')) if len(sys.argv) > 2 else (0, 1)
    labs = [k for k in data if want == 'all' or any(w in k for w in want.split(','))]
    clips = [(lab, lang, t, who, os.path.join(DIR, lab, key(t) + '-' + who + '.mp3')) for lab in labs for lang in ('en', 'ar') for t in data[lab][lang] for who in VOICES]
    todo = [c for c in clips if not os.path.exists(c[4])][i::n]
    if todo:
        import soundfile as sf
        from supertonic import TTS
        tts = TTS(auto_download=True); style = {w: tts.get_voice_style(voice_name=v) for w, v in VOICES.items()}
    for lab, lang, t, who, mp3 in todo:
        os.makedirs(os.path.dirname(mp3), exist_ok=True); wav, _ = tts.synthesize(sound(say(t, lang), lang), voice_style=style[who], lang=lang); tmp = tempfile.mktemp('.wav'); sf.write(tmp, wav.squeeze(), 44100)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2', '-ac', '1', '-ar', '24000', '-b:a', '24k', mp3 + '.part.mp3'], check=True)
        os.remove(tmp); os.replace(mp3 + '.part.mp3', mp3); print(lab, lang, who, key(t), flush=True)
    if n > 1: return
    for lab in labs:
        out, keep = {}, set()
        for l, lang, t, who, mp3 in clips:
            if l != lab: continue
            keep.add(mp3); x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '12000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')
            e = np.array([np.sqrt(np.mean(c ** 2)) for c in np.array_split(x, max(1, round(len(x) / 12000 * FPS)))]); out.setdefault(key(t), {})[who] = ''.join(str(int(v)) for v in np.clip(e / np.percentile(e, 95) * 9, 0, 9))
        for f in glob.glob(os.path.join(DIR, lab, '*.mp3')):
            if f not in keep: os.remove(f)
        open(os.path.join(DIR, lab + '.js'), 'w').write('/* Written by tools/story_voices.py: how open the mouth is (0 to 9, 12 times a second). Do not edit. */\nwindow.STORY_SAY = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    js = os.path.join(ROOT, 'helper-voice.js'); s = open(js, encoding='utf-8').read().split('window.STORY_LABS')[0]; open(js, 'w', encoding='utf-8').write(s + story_labs())
def story_labs(): return "window.STORY_LABS = '" + ' '.join(sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(DIR, '*.js')))) + "';\n"
if __name__ == '__main__': main()
