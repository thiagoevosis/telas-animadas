"""Renders narration lines with the Voxtral voices (Mistral's Voxtral 4B TTS, MLX, installed by the Central).

Run with the Voxtral Python: ~/Library/Application Support/Central/engines/voxtral/.venv/bin/python
Usage: narrar_vx.py <jobs.json> <out dir>   (jobs: [{"h": hash, "t": text, "voz": "vx-f" | "vx-m"}])
Writes <out dir>/<hash>.wav for each job. Note: Voxtral's license is CC BY-NC (non-commercial).
"""
import json, os, sys, time
os.environ.setdefault("HF_HUB_OFFLINE", "1")
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

VOICE = {"vx-f": "pt_female", "vx-m": "pt_male"}
jobs, out = json.load(open(sys.argv[1])), sys.argv[2]
m = load_model("mlx-community/Voxtral-4B-TTS-2603-mlx-4bit")
t0 = time.time()
for i, j in enumerate(jobs):
    parts = [np.asarray(r.audio).reshape(-1) for r in m.generate(text=j["t"], voice=VOICE[j["voz"]])]
    sf.write(f"{out}/{j['h']}.wav", np.concatenate(parts) if parts else np.zeros(1, np.float32), m.sample_rate)
    if i % 20 == 0:
        print(f"{i + 1}/{len(jobs)} ({time.time() - t0:.0f} s)", flush=True)
