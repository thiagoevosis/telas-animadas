#!/bin/sh
# Tempo de cada palavra cantada (whisper.cpp local, grátis). Uso: tools/palavras.sh musicas/<nome>.mp3
# Atenção: a primeira palavra depois de um trecho instrumental costuma sair adiantada; confira esses pontos.
set -e
f="$1"; w="${TMPDIR:-/tmp}/palavras-$$.wav"
ffmpeg -loglevel error -y -i "$f" -ar 16000 -ac 1 "$w"
whisper-cli -m "$HOME/ferramentas/whisper/ggml-large-v3-turbo.bin" -f "$w" -l pt -t 6 -ml 1 -sow -oj -of "${w%.wav}" -np >/dev/null 2>&1
python3 -c "
import json,sys;d=json.load(open(sys.argv[1]))
for s in d['transcription']:
    t=s['text'].strip()
    if t: print(f\"{s['offsets']['from']/1000:6.1f}  {t}\")" "${w%.wav}.json"
rm -f "$w" "${w%.wav}.json"
