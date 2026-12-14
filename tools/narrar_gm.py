#!/usr/bin/env python3
"""Renders narration lines with Google's Gemini TTS voices through OpenRouter (/audio/speech).

Usage: narrar_gm.py <jobs.json> <out dir>
jobs: [{"h": hash, "t": text to say, "voz": "gm-<Voice>", "jeito": how to say it}]
Writes <out dir>/<hash>.wav (24 kHz mono). Gemini TTS output may be used commercially.
Key: env OPENROUTER_API_KEY, else ~/.config/openrouter/key.
"""
import json, os, sys, time, urllib.error, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

MODEL = os.environ.get("GM_MODEL", "google/gemini-3.8-flash-tts")
KEY = os.environ.get("OPENROUTER_API_KEY", "").strip() or (Path.home() / ".config/openrouter/key").read_text().strip()
BASE = "Fale em português do Brasil, para crianças pequenas de 2 a 4 anos, com a pronúncia bem clara. "


def speak(j):
    body = {"model": MODEL, "voice": j["voz"][3:], "input": j["t"], "instructions": BASE + j["jeito"]}
    req = urllib.request.Request("https://openrouter.ai/api/v1/audio/speech", data=json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        if "audio" not in r.headers.get("content-type", ""):
            raise RuntimeError(r.read()[:300].decode(errors="replace"))
        return r.read()


def run(j, out):
    err = ""
    for n in range(4):
        try:
            pcm = speak(j)
            if len(pcm) > 4800:  # at least 0.1 s of sound
                with wave.open(f"{out}/{j['h']}.wav", "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
                return j, ""
            err = "áudio vazio"
        except (urllib.error.URLError, RuntimeError, TimeoutError) as e:
            err = str(e)[:200]
        time.sleep(2 + 3 * n)
    return j, err


def main():
    jobs, out = json.load(open(sys.argv[1])), sys.argv[2]
    bad = 0
    with ThreadPoolExecutor(int(os.environ.get("GM_PAR", "6"))) as ex:
        for i, (j, err) in enumerate(ex.map(lambda j: run(j, out), jobs)):
            if err:
                bad += 1; print("  !", j["t"], "->", err, flush=True)
            if i % 25 == 0:
                print(f"{i + 1}/{len(jobs)}", flush=True)
    print(f"voz do Google: {len(jobs)} falas, {bad} com erro", flush=True)


if __name__ == "__main__":
    main()
