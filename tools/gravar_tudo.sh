#!/bin/zsh
# Records every chapter and the ABC as 1080p videos in videos/ (one at a time), then makes:
#   videos/todas-as-historinhas.mp4  all chapters one after the other (for YouTube)
#   tv/videos/*.mp4 + lista.json      lighter 720p copies for the TV page (tv/index.html)
# Usage: tools/gravar_tudo.sh [items...]   (default: 1 2 ... 10 abc)
cd "${0:A:h}/.."
mkdir -p videos tv/videos
if (( $# )); then items=($@); else items=(1 2 3 4 5 6 7 8 9 10 abc); fi
nome(){ [[ $1 == abc ]] && echo abc || printf 'cap-%02d' $1 }
for it in $items; do
  # one at a time: several Chromes at once starve the screencast (a few frames per second)
  node tools/gravar_video.mjs $it videos/$(nome $it).mp4 > videos/$(nome $it).log 2>&1 && echo "ok $it" || echo "FALHOU $it"
done
# one long video with every chapter
ls videos/cap-*.mp4 | sed "s/.*/file '&'/;s|file 'videos/|file '|" > videos/lista.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i videos/lista.txt -c copy -movflags +faststart videos/todas-as-historinhas.mp4 && echo "ok todas"
# light copies for the TV
for f in videos/cap-*.mp4 videos/abc.mp4; do
  [[ -f $f ]] || continue
  ffmpeg -loglevel error -y -i $f -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 26 -tune animation -profile:v high -level 4.0 \
    -c:a aac -b:a 128k -movflags +faststart tv/videos/${f:t}
done
node -e '
const fs=require("fs"),w={};require("vm").runInNewContext(fs.readFileSync("capitulos.js","utf8"),{window:w});const caps=w.CAPITULOS;
const l=caps.map(c=>({t:"Capítulo "+c.n+": "+c.titulo,f:"videos/cap-"+String(c.n).padStart(2,"0")+".mp4"})).filter(x=>fs.existsSync("tv/"+x.f));
if(fs.existsSync("tv/videos/abc.mp4"))l.push({t:"O ABC dos bichinhos",f:"videos/abc.mp4"});
fs.writeFileSync("tv/videos/lista.json",JSON.stringify(l,null,1));console.log(l.length+" vídeos na lista da TV")'
