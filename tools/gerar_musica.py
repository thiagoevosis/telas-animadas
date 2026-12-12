#!/usr/bin/env python3
"""Gera uma música cantada com o Lyria 3 (Google) pela OpenRouter.

Uso: python3 tools/gerar_musica.py musicas/borboleta-colorida.txt [--clip]
O .txt traz o pedido (estilo, voz, letra). O áudio sai ao lado, com o mesmo nome.
Chave: env OPENROUTER_API_KEY, senão ~/.config/openrouter/key.
"""
import base64, json, os, sys, urllib.request, urllib.error
from pathlib import Path


def api_key():
    k = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not k:
        f = Path.home() / ".config/openrouter/key"
        k = f.read_text().strip() if f.exists() else ""
    if not k:
        sys.exit("Sem chave: defina OPENROUTER_API_KEY ou grave em ~/.config/openrouter/key")
    return k


def shrink(o):
    """Copia a resposta trocando textos enormes (o áudio em base64) pelo tamanho."""
    if isinstance(o, dict):
        return {k: shrink(v) for k, v in o.items()}
    if isinstance(o, list):
        return [shrink(v) for v in o]
    if isinstance(o, str) and len(o) > 400:
        return f"<{len(o)} chars>"
    return o


def main():
    src = Path(sys.argv[1])
    model = "google/lyria-3-clip-preview" if "--clip" in sys.argv else "google/lyria-3-pro-preview"
    body = {
        "model": model,
        "modalities": ["text", "audio"],
        "messages": [{"role": "user", "content": src.read_text()}],
    }
    body["stream"] = True
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {api_key()}", "Content-Type": "application/json"},
    )
    pieces, text, samples, fmt = [], [], [], "?"
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            for line in r:
                line = line.decode().strip()
                if not line.startswith("data:") or line == "data: [DONE]":
                    continue
                ev = json.loads(line[5:])
                if len(samples) < 6:
                    samples.append(shrink(ev))
                if ev.get("error"):
                    sys.exit(f"Erro no meio: {ev['error']}")
                for ch in ev.get("choices", []):
                    d = ch.get("delta") or {}
                    if d.get("content"):
                        text.append(d["content"])
                    a = d.get("audio") or {}
                    if a.get("data"):
                        pieces.append(a["data"])
                        fmt = a.get("format", fmt)
                    for img in d.get("images") or []:  # alguns provedores mandam como arquivo
                        u = (img.get("image_url") or {}).get("url", "")
                        if u.startswith("data:audio"):
                            pieces.append(u)
    except urllib.error.HTTPError as e:
        sys.exit(f"OpenRouter HTTP {e.code}: {e.read().decode()[:800]}")

    src.with_suffix(".resposta.json").write_text(json.dumps({"amostras": samples, "texto": "".join(text)}, indent=1, ensure_ascii=False))
    if not pieces:
        sys.exit("Nenhum áudio na resposta; veja o .resposta.json")
    b64 = pieces[0] if pieces[0].startswith("data:") else "".join(pieces)
    if b64.startswith("data:"):
        fmt, b64 = b64[5:].split(";", 1)[0], b64.split(",", 1)[1]
    raw = base64.b64decode(b64)
    ext = "wav" if raw[:4] == b"RIFF" else "mp3" if raw[:3] == b"ID3" or raw[:2] == b"\xff\xfb" else "ogg" if raw[:4] == b"OggS" else "bin"
    out = src.with_suffix("." + ext)
    out.write_bytes(raw)
    print(f"{out} ({len(raw)//1024} KB, formato informado: {fmt})")


if __name__ == "__main__":
    main()
