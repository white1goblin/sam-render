# job.txt: lines "voice|text" ; voice = refs/<name>.wav or 'builtin'
import os, time, torch, torchaudio as ta
from chatterbox.tts_turbo import ChatterboxTurboTTS
torch.set_num_threads(os.cpu_count())
m = ChatterboxTurboTTS.from_pretrained(device="cpu"); os.makedirs('out', exist_ok=True)
for i, l in enumerate([x for x in open('job.txt').read().split('\n') if x.strip() and not x.startswith('#')]):
    v, t = l.split('|', 1); t0 = time.time()
    w = m.generate(t.strip(), audio_prompt_path=None if v == 'builtin' else f'refs/{v}.wav')
    ta.save(f'out/{i:03d}_{v}.wav', w, m.sr); print(i, v, round(time.time() - t0, 1), 's', round(w.shape[-1] / m.sr, 2), flush=True)
