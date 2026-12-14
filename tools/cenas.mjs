// Opens a page in headless Chrome (real time, real frames) and saves screenshots at given moments.
// node tools/cenas.mjs <url> <output-prefix> <ms> [ms...]   ->  <prefix>-<ms>.png
// Also prints window.__estado() (if the page defines it) at each moment.
// NOSHOT=1 skips the screenshots; PARAR=<text> stops as soon as the state contains that text.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , url, prefix, ...times] = process.argv;
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cenas-'))}`, '--window-size=1280,720', url,
], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const wait = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); } });
const call = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
// headless Chrome's window leaves less than 720 px for the page: pin the page to exactly 1280x720
await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
const t0 = Date.now();
for (const t of times.map(Number).sort((a, b) => a - b)) {
  await sleep(Math.max(0, t - (Date.now() - t0)));
  if (!process.env.NOSHOT) {
    const shot = await call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(`${prefix}-${t}.png`, Buffer.from(shot.data, 'base64'));
  }
  const st = await call('Runtime.evaluate', { expression: 'window.__estado?JSON.stringify(window.__estado()):""', returnByValue: true });
  const v = st.result && st.result.value;
  console.log(t, v);
  if (process.env.PARAR && v && v.includes(process.env.PARAR)) break;
}
ws.close(); chrome.kill();
process.exit(0);
