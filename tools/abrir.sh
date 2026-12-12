#!/bin/sh
# Abre o site no Chrome por um servidor local (precisa de servidor: aberto como arquivo, a narração e as músicas não carregam).
# Uso: tools/abrir.sh        -> o passeio
#      tools/abrir.sh 3      -> já pronto para gravar o capítulo 3
#      tools/abrir.sh capa 3 -> a capa do capítulo 3
# Ctrl+C no terminal desliga o servidor.
cd "$(dirname "$0")/.." || exit 1
porta=8731
case "$1" in
  capa) h="#capa=$2" ;;
  "") h="" ;;
  *) h="#cap=$1" ;;
esac
python3 -m http.server $porta --bind 127.0.0.1 >/dev/null 2>&1 &
srv=$!
trap 'kill $srv 2>/dev/null' EXIT INT TERM
sleep 1
open -a "Google Chrome" "http://127.0.0.1:$porta/index.html$h"
echo "Site em http://127.0.0.1:$porta/index.html$h  (Ctrl+C para desligar)"
wait $srv
