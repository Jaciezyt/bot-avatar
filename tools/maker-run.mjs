// Run tools/maker-test.html headless: build a pack from two images, screenshot the pose grid,
// print rig + notes, optionally save the pack.
// usage: node tools/maker-run.mjs <url of maker-test.html?...> <out.png> [pack.json]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [URL_, PNG, PACK] = process.argv.slice(2);
const PORT = 9300 + Math.floor(Math.random() * 600); // not fixed: a leftover Chrome on it would answer with stale pages
const browserPath = process.env.BROWSER_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const angleFlags = process.platform === 'darwin' ? ['--use-angle=metal'] : [];
const chrome = spawn(browserPath, [
  '--headless=new', ...angleFlags, '--hide-scrollbars', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'maker-run-'))}`, '--window-size=1400,900', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.length) break; } catch {}
  await sleep(200);
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const logs = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') logs.push('[exception] ' + (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
  if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) logs.push(`[console.${msg.params.type}] ` + msg.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.result.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url: URL_ });
for (let i = 0; i < 240 && !(await evaluate('!!window.__done')); i++) await sleep(250);
const err = await evaluate('window.__error || ""');
const out = await evaluate('document.getElementById("out").textContent');
const size = JSON.parse(await evaluate('JSON.stringify([document.documentElement.scrollWidth, document.documentElement.scrollHeight])'));
await send('Emulation.setDeviceMetricsOverride', { width: Math.max(1400, size[0]), height: size[1], deviceScaleFactor: 1, mobile: false });
await sleep(800);
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
writeFileSync(PNG, Buffer.from(shot.result.data, 'base64'));
if (PACK) writeFileSync(PACK, await evaluate('JSON.stringify(window.__pack || null)'));
console.log(err ? 'ERROR ' + err : out);
console.log('logs:', logs.length ? logs.join('\n') : '(none)');
ws.close();
chrome.kill();
process.exit(0);
