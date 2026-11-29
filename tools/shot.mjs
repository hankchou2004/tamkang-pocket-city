#!/usr/bin/env node
// Check images of the map in headless Chrome: six turns (every 60°, tilted 60°) and a top view around a plot point,
// each saved, and all seven on one sheet (<out>.png) to look at in one go. Console errors are printed (exit 1 if any).
//   node tools/shot.mjs _site --at 168,-62 [--zoom 18.6] [--time 2026-11-27T19:30] [--wx rain] [--out shots/check]
// The site folder is served on a free local port; the base map's tiles come from OpenFreeMap (network needed).
// Chrome: set CHROME if it is not found on its own. Node 22+ (WebSocket, fetch).
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import http from 'node:http';

const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const site = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : '_site');
const [px, py] = (opt('at') || '0,0').split(',').map(Number), zoom = +(opt('zoom') || 18.6);
const out = path.resolve(opt('out') || 'shots/check'), W = 900, H = 700;
const query = new URLSearchParams({ at: opt('time') || '2026-11-27T12:00', wx: opt('wx') || 'clear' });
fs.mkdirSync(out, { recursive: true });

// the site, served (the page fetches nothing of its own, but file:// pages cannot be scripted the same way everywhere)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  const f = path.join(site, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(site) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}`;

const chromePath = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  .filter(Boolean).find(p => { try { return fs.statSync(p).isFile(); } catch { return false; } });
if (!chromePath) { console.error('Chrome not found: set CHROME'); process.exit(2); }
const port = 9300 + Math.floor(Math.random() * 600), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tku-shot-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars',
  '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws; for (let i = 0; i < 100 && !ws; i++) { await sleep(150); try { const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch {} }
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map(), errors = [];
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' ')); });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result?.result?.value; };
const finish = code => { chrome.kill(); server.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(code); }, 400); };

try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${base}/index.html?${query}` });
  // the campus is built and the town's buildings are in
  for (let i = 0; i < 90; i++) { await sleep(1000); if (await ev(`!!(window.__world && __world.landmarks > 0 && __world.queue === 0)`)) break; }
  await ev(`(() => { const s = document.createElement('style'); s.textContent = '.bar,.fab,#toast,.loading,.maplibregl-ctrl-bottom-right{display:none!important}'; document.head.appendChild(s); })()`);
  const views = [0, 60, 120, 180, 240, 300].map(b => ({ name: `turn-${b}`, bearing: b, pitch: 60 })).concat([{ name: 'top', bearing: 0, pitch: 0 }]);
  const files = [];
  for (const v of views) {
    await ev(`new Promise(r => { __map.jumpTo({ center: __world.toLngLat([${px}, ${py}]), zoom: ${zoom}, bearing: ${v.bearing}, pitch: ${v.pitch} });
      __map.once('idle', () => setTimeout(r, 400)); setTimeout(r, 15000); })`);
    for (let i = 0; i < 30; i++) { if (await ev(`__world.queue === 0`)) break; await sleep(300); }
    await sleep(300);
    const s = await send('Page.captureScreenshot', { format: 'png' }), f = path.join(out, v.name + '.png');
    fs.writeFileSync(f, Buffer.from(s.result.data, 'base64')); files.push([v, s.result.data]);
  }
  // one sheet: four across, two down, half size
  const cells = files.map(([v, b64]) => `<figure><img src="data:image/png;base64,${b64}"><figcaption>${v.name === 'top' ? '正上方' : '方位 ' + v.bearing + '°'}</figcaption></figure>`).join('');
  await send('Emulation.setDeviceMetricsOverride', { width: 4 * W / 2 + 40, height: 2 * (H / 2 + 24) + 30, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
  await ev(`document.write(${JSON.stringify(`<style>body{margin:0;padding:8px;background:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,${W / 2}px);gap:8px}
    figure{margin:0}img{width:${W / 2}px;height:${H / 2}px;display:block}figcaption{padding:3px 0;color:#555}</style>${cells}`)}); document.close(); true`);
  await sleep(600);
  const sheet = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(out + '.png', Buffer.from(sheet.result.data, 'base64'));
  console.log(`${out}.png (and ${files.length} views in ${path.relative(process.cwd(), out)}/), at ${px},${py} zoom ${zoom}, ${query}`);
  if (errors.length) { console.log('console errors:'); for (const e of [...new Set(errors)].slice(0, 10)) console.log('  ' + e); finish(1); } else { console.log('console: no errors'); finish(0); }
} catch (e) { console.error(e.message); finish(2); }
