#!/usr/bin/env python3
"""Records the voice of every line of the chapters (capitulos.js) with the Voxtral voices (or macOS voices).

Runs every chapter quickly in headless Chrome to collect the exact lines (with their voice),
renders the missing ones with tools/narrar.swift, tunes and normalizes them with ffmpeg and writes
narracao/<hash>.mp3 plus narracao/index.json. Lines no longer used are removed.
Usage: python3 tools/narrar.py
"""
import html, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'narracao'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

COLLECT = """window.__collect=[];TS=.02;started=true;document.body.classList.remove('intro');
(async()=>{const out={};for(const c of CAPS){window.__collect=[];await playCap(c.n);const r=ST;out[c.n]={done:!!(r&&r.done),err:(r&&r.err)||'',lines:window.__collect};ST=null;ACT=[]}
out[0]={done:true,err:'',lines:SAYS().map(t=>({h:fala('L',t),t,v:'L',voz:VOZ.L}))};
const pre=document.createElement('pre');pre.id='out';pre.textContent=JSON.stringify(out);document.body.append(pre)})();"""


def collect():
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        shutil.copy(ROOT / 'capitulos.js', t / 'capitulos.js')
        (t / 'index.html').write_text((ROOT / 'index.html').read_text().replace('/*TEST*/', COLLECT))
        dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--mute-audio', '--virtual-time-budget=600000',
                              '--dump-dom', f'file://{t}/index.html'], capture_output=True, text=True).stdout
    m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
    if not m:
        sys.exit('não consegui rodar os capítulos no Chrome')
    out = json.loads(html.unescape(m.group(1)))
    bad = [n for n, c in out.items() if not c['done']]
    if bad:
        sys.exit(f'capítulos que não terminaram: {bad} {[out[n]["err"] for n in bad]}')
    return out


# What Voxtral is asked to say when the shown text would come out wrong (checked with whisper on 12/12/2026):
# the Mac-style letter names ("érre", "éfi") confuse it, a bare lowercase word comes out cut, and some animal
# sounds need another spelling. The file keeps the key of the shown text, so the page needs no change.
LETTER = {'á': 'A', 'bê': 'B', 'cê': 'C', 'dê': 'D', 'é': 'E', 'éfi': 'F', 'gê': 'G', 'agá': 'H', 'í': 'I', 'jóta': 'J', 'cá': 'K',
          'éle': 'L', 'ême': 'M', 'ene': 'N', 'ó': 'O', 'pê': 'P', 'quê': 'Q', 'érre': 'R', 'ésse': 'S', 'tê': 'T', 'u': 'U',
          'vê': 'V', 'dáblio': 'W', 'xis': 'X', 'ípsilon': 'Y', 'zê': 'Z'}
SAY = {'Múúú! Múúú!': 'Mu! Mu!', 'GRAAAU!': 'Grau! Grau!', 'Grrraaau!': 'Grau! Grau!', 'Hu, hu, hu!': 'Hu-hu! Hu-hu!',
       'Zum, zum, zum!': 'Zuum, zuum, zuum!', 'Quem faz zum, zum, zum?': 'Quem faz zuum, zuum, zuum?',
       'Chuá! Chuá!': 'Chuáá! Chuáá!', 'CHUÁ!': 'Chuáá!', 'Fuuu!': 'Fuuuu!', 'Hummm! Hummm!': 'Hum, hum!'}


def tts_text(t, voz):
    if not voz['id'].startswith('vx'):
        return t
    if t in SAY:
        return SAY[t]
    m = re.fullmatch(r'(\S+)!', t)
    if m and m.group(1) in LETTER:
        return f'Letra {LETTER[m.group(1)]}!'
    m = re.fullmatch(r'(\S+) de (.+)', t)
    if m and m.group(1) in LETTER:
        return f'{LETTER[m.group(1)]} de {m.group(2)}'
    if len(t) < 16 and t[-1] not in '.!?':
        return t[0].upper() + t[1:] + '.'
    return t


VX_PY = Path.home() / 'Library/Application Support/Central/engines/voxtral/.venv/bin/python'


def render(jobs):
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        mac = [j for j in jobs if not j['voz']['id'].startswith('vx')]
        vx = [j for j in jobs if j['voz']['id'].startswith('vx')]
        if mac:
            (t / 'jobs.json').write_text(json.dumps([{'h': j['h'], 't': j['t'], 'voz': j['voz']['id'], 'vel': j['voz']['vel']} for j in mac], ensure_ascii=False))
            subprocess.run(['swift', str(ROOT / 'tools' / 'narrar.swift'), str(t / 'jobs.json'), str(t)], check=True)
        if vx:
            (t / 'vx.json').write_text(json.dumps([{'h': j['h'], 't': tts_text(j['t'], j['voz']), 'voz': j['voz']['id']} for j in vx], ensure_ascii=False))
            subprocess.run([str(VX_PY), str(ROOT / 'tools' / 'narrar_vx.py'), str(t / 'vx.json'), str(t)], check=True)
        for j in jobs:
            src, tom, est = t / f"{j['h']}.caf", j['voz']['tom'], j['voz'].get('est', 1)
            if not src.exists():
                src = t / f"{j['h']}.wav"
            if not src.exists():
                print('sem áudio:', j['t']); continue
            # tom > 1 raises the voice (Lili, small animals), < 1 lowers it; atempo keeps the length (est < 1 stretches it)
            af = (f'aresample=48000,asetrate=48000*{tom},aresample=48000,atempo={est/tom:.5f},'
                  'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                  'loudnorm=I=-15:TP=-1.5:LRA=11')
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src), '-af', af, '-ac', '1', '-ar', '48000',
                            '-b:a', '96k', str(OUT / f"{j['h']}.mp3")], check=True)


def main():
    OUT.mkdir(exist_ok=True)
    caps = collect()
    every = {}
    for c in caps.values():
        for l in c['lines']:
            every[l['h']] = l
    todo = [l for h, l in every.items() if not (OUT / f'{h}.mp3').exists()]
    print(f'{len(every)} falas, {len(todo)} para gravar')
    if todo:
        render(todo)
    for f in OUT.glob('*.mp3'):
        if f.stem not in every:
            f.unlink()
    index = {'f': {h: 1 for h in every if (OUT / f'{h}.mp3').exists()},
             'cap': {n: list(dict.fromkeys(l['h'] for l in c['lines'])) for n, c in caps.items()},
             'texto': {h: l['t'] for h, l in every.items()},
             'voz': {h: l['v'] for h, l in every.items()}}
    (OUT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('pronto:', len(index['f']), 'arquivos em narracao/')


if __name__ == '__main__':
    main()
