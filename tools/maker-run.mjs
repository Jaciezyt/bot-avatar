// Run tools/maker-test.html headless: build a pack from two images, screenshot the pose grid,
// print rig + notes, optionally save the pack.
// usage: node tools/maker-run.mjs <url of maker-test.html?...> <out.png> [pack.json]
import { writeFileSync } from 'node:fs';
import { launchBrowser } from './headless.mjs';

const [URL_, PNG, PACK] = process.argv.slice(2);
// The page itself may take up to 60 s (see the __done loop below); leave room for start-up and the screenshot.
const browser = await launchBrowser({ name: 'maker-run', timeoutMs: 120_000, args: ['--window-size=1400,900'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ws = new WebSocket(browser.webSocketDebuggerUrl);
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
await browser.close();
process.exit(0);
