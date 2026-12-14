#!/usr/bin/env python3
"""Ouve uma música gerada e diz em que segundo começa cada verso da letra.

Uso: python3 tools/tempos_letra.py musicas/borboleta-colorida.mp3
Lê a letra do .resposta.json (linhas com "[:]") e grava <nome>.tempos.json.
"""
import base64, json, os, re, sys, urllib.request
from pathlib import Path

MODEL = os.environ.get("TEMPOS_MODEL", "google/gemini-3.8-flash")


def api_key():
    k = os.environ.get("OPENROUTER_API_KEY", "").strip()
    f = Path.home() / ".config/openrouter/key"
    return k or (f.read_text().strip() if f.exists() else sys.exit("Sem chave do OpenRouter"))


mp3 = Path(sys.argv[1])
resp = json.loads(mp3.with_suffix(".resposta.json").read_text())
lines = [re.sub(r"^\[[\d.]*:\]", "", l).strip() for l in resp["texto"].splitlines() if re.match(r"^\[[\d.]*:\]", l)]
prompt = (
    "Esta é uma música infantil cantada em português. Para cada verso abaixo, na ordem, diga o segundo exato "
    "em que a voz começa a cantar a primeira palavra e o segundo em que termina a última palavra. "
    "Responda só com JSON: uma lista de objetos {\"i\": índice, \"ini\": segundos, \"fim\": segundos}, com uma casa decimal.\n\n"
    + "\n".join(f"{i}: {l}" for i, l in enumerate(lines))
)
body = {"model": MODEL, "temperature": 0, "messages": [{"role": "user", "content": [
    {"type": "text", "text": prompt},
    {"type": "input_audio", "input_audio": {"data": base64.b64encode(mp3.read_bytes()).decode(), "format": "mp3"}},
]}]}
req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=json.dumps(body).encode(),
                             headers={"Authorization": f"Bearer {api_key()}", "Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=300) as r:
    txt = json.loads(r.read())["choices"][0]["message"]["content"]
arr = json.loads(re.search(r"\[.*\]", txt, re.S).group(0))
out = [{"t": float(a["ini"]), "f": float(a["fim"]), "l": lines[int(a["i"])]} for a in arr if 0 <= int(a["i"]) < len(lines)]
mp3.with_suffix(".tempos.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
for o in out:
    print(f'{o["t"]:6.1f} {o["f"]:6.1f}  {o["l"]}')
