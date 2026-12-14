// Records a chapter (or the ABC) as an mp4 video with its sound, ready for YouTube or a TV.
// node tools/gravar_video.mjs <chapter number | abc> <out.mp4> [width=1920] [height=1080]
//
// Headless Chrome cannot capture its own tab, so the picture and the sound are recorded apart and joined:
// the picture comes from Chrome's screencast (one JPEG per new frame, with its time), the sound from a
// MediaRecorder on the page's master gain (A.out). Both are placed on the same wall clock, then ffmpeg turns
// the frames into 30 fps H.264 and lays the sound under them.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, symlinkSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [, , what, outArg, wArg = '1920', hArg = '1080'] = process.argv;
if (!what || !outArg) { console.error('uso: node tools/gravar_video.mjs <capítulo|abc> <saida.mp4>'); process.exit(1); }
const out = resolve(outArg), Wd = +wArg, Hd = +hArg;
const work = mkdtempSync(join(tmpdir(), 'gravar-')), site = join(work, 'site'), frames = join(work, 'frames');
mkdirSync(site); mkdirSync(frames);

// a copy of the page with a small hook to read the story state and record the sound
const HOOK = `window.__rec={st:()=>ST&&{n:ST.cap.n,done:!!ST.done},abc:()=>window.__abcN||0,
 audio(){const d=A.ctx.createMediaStreamDestination();A.out.connect(d);const r=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});
  this.ch=[];r.ondataavailable=e=>this.ch.push(e.data);this.r=r;return new Promise(ok=>{r.onstart=()=>ok(Date.now());r.start(1000)})},
 async stop(){this.r.stop();await new Promise(r=>setTimeout(r,800));const b=new Uint8Array(await new Blob(this.ch).arrayBuffer());let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)}};`;
let page = readFileSync(join(ROOT, 'index.html'), 'utf8').replace('/*TEST*/', HOOK);
// the ABC: count each letter card set, so the recording stops after one full alphabet
page = page.replace('function abcCards(i){', 'function abcCards(i){window.__abcN=(window.__abcN||0)+1;');
writeFileSync(join(site, 'index.html'), page);
for (const f of ['capitulos.js', 'narracao', 'musicas']) symlinkSync(join(ROOT, f), join(site, f));

const port = 8800 + Math.floor(Math.random() * 150), cport = 9400 + Math.floor(Math.random() * 400);
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: site, stdio: 'ignore' });
const hash = what === 'abc' ? '' : `#cap=${what}`;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${cport}`, `--user-data-dir=${join(work, 'chrome')}`, `--window-size=${Wd},${Hd}`, '--force-device-scale-factor=1',
  '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `http://127.0.0.1:${port}/index.html${hash}`], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => { try { chrome.kill(); srv.kill(); } catch { } rmSync(work, { recursive: true, force: true }); process.exit(code); };

let target;
for (let i = 0; i < 80 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${cport}/json`)).json()).find(t => t.type === 'page'); } catch { } }
if (!target) { console.error('o Chrome não abriu'); done(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const wait = new Map(), shots = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); }
  if (m.method === 'Page.screencastFrame') {
    const { data, metadata, sessionId } = m.params, f = join(frames, `${String(shots.length).padStart(6, '0')}.jpg`);
    writeFileSync(f, Buffer.from(data, 'base64')); shots.push({ f, t: metadata.timestamp * 1000 });
    ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId } }));
  }
});
const call = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x, g = false) => { const r = await call('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, userGesture: g }); return r.result ? r.result.value : undefined; };

await sleep(3000); // fonts and the first frames
await ev('window.__emoOK'); // every Noto figure loaded before the first frame
await call('Page.enable');
await call('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: Wd, maxHeight: Hd, everyNthFrame: 1 });
await sleep(300);
// start: the chapter's own button (#cap=N), or the ABC mode; then hook the sound right after the audio exists
const t0 = Date.now();
await ev(what === 'abc' ? `document.getElementById('go').click();document.querySelector('#bar [data-m="abc"]').click();document.body.classList.add('rec')` : `document.getElementById('go').click()`, true);
const audio0 = await ev('__rec.audio()');
console.log(`gravando ${what}...`);

const limit = Date.now() + (+process.env.MAXS || 20 * 60) * 1000; // MAXS=<seconds> cuts a test recording short
let seen = 0, still = 0, restarts = 0;
for (; ;) {
  await sleep(1000);
  if (Date.now() > limit) { console.error('chegou no tempo máximo: parando'); break; }
  // the screencast sometimes stops sending frames for good (14/12/2026: chapters cut at 1-2 minutes): restart it
  if (shots.length === seen) { if (++still >= 2) { restarts++; still = 0; await call('Page.stopScreencast');
    await call('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: Wd, maxHeight: Hd, everyNthFrame: 1 }); } }
  else { seen = shots.length; still = 0; }
  if (what === 'abc') { if ((await ev('__rec.abc()')) > 26) { await sleep(1500); break; } }
  else { const s = await ev('__rec.st()'); if (s && s.done) { await sleep(7000); break; } }
}
const wall = Date.now() - t0;
await call('Page.stopScreencast');
if (restarts) console.log(`a captura parou e foi religada ${restarts} vez(es)`);
const a64 = await ev('__rec.stop()');
if (!a64) { console.error('o som não foi gravado'); done(1); }
writeFileSync(join(work, 'audio.webm'), Buffer.from(a64, 'base64'));
ws.close(); chrome.kill(); srv.kill();

// frames -> concat list with each frame's own duration, starting at the click (t0)
const first = shots.findIndex(s => s.t >= t0 - 40);
const use = shots.slice(Math.max(0, first));
let list = '';
for (let i = 0; i < use.length; i++) {
  const d = i + 1 < use.length ? (use[i + 1].t - use[i].t) / 1000 : 1 / 30;
  list += `file '${use[i].f}'\nduration ${Math.max(0.001, d).toFixed(4)}\n`;
}
list += `file '${use[use.length - 1].f}'\n`;
writeFileSync(join(work, 'list.txt'), list);
const offset = ((audio0 - use[0].t) / 1000).toFixed(3); // the sound starts this many seconds after the first frame
const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(work, 'list.txt'),
  '-itsoffset', offset, '-i', join(work, 'audio.webm'),
  '-map', '0:v', '-map', '1:a', '-vf', `fps=30,scale=${Wd}:${Hd}:flags=lanczos,format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-af', 'aresample=async=1:first_pts=0', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
const fps = use.length / ((use[use.length - 1].t - use[0].t) / 1000);
console.log(r.status === 0 ? `pronto: ${out} (${use.length} quadros, ${fps.toFixed(1)} por segundo, som +${offset}s)` : 'o ffmpeg falhou');
const span = use[use.length - 1].t - use[0].t;
if (span < wall * 0.97) { console.error(`as imagens cobrem só ${(span / 1000).toFixed(0)} de ${(wall / 1000).toFixed(0)} segundos: grave de novo`); done(1); }
if (fps < 20) { console.error('poucos quadros por segundo: o Mac estava ocupado demais, grave de novo'); done(1); }
done(r.status === 0 ? 0 : 1);
