// Shared headless browser launcher for the CDP check tools (film.mjs, maker-run.mjs).
// Finds a Chromium-based browser (BROWSER_PATH, or a per-platform default), starts it with a
// throwaway profile and an OS-assigned debugging port, and always kills it and removes the
// profile on exit, error, Ctrl+C or timeout.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function candidates() {
  if (process.platform === 'darwin') {
    return [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ];
  }
  if (process.platform === 'win32') {
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    return [
      `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
      `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
    ];
  }
  return ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
}

export function findBrowser() {
  const custom = process.env.BROWSER_PATH;
  if (custom) {
    if (!existsSync(custom)) throw new Error(`BROWSER_PATH does not exist: ${custom}`);
    return custom;
  }
  const list = candidates();
  const found = list.find((p) => existsSync(p));
  if (!found) throw new Error(`no Chromium-based browser found; set BROWSER_PATH to its executable. Tried:\n  ${list.join('\n  ')}`);
  return found;
}

// Returns { webSocketDebuggerUrl, close }. `close()` kills the browser and removes the profile.
export async function launchBrowser({ name = 'headless', args = [], timeoutMs = 120_000 } = {}) {
  const exe = findBrowser();
  const profile = mkdtempSync(join(tmpdir(), `${name}-`));
  const proc = spawn(exe, [
    '--headless=new',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    ...args, 'about:blank',
  ], { stdio: 'ignore' });

  let exited = false;
  let spawnError = null;
  const exitedPromise = new Promise((r) => proc.once('exit', () => { exited = true; r(); }));
  proc.once('error', (e) => { spawnError = e; exited = true; });

  const removeProfile = () => {
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  };
  // Last resort for uncaught errors / process.exit(): exit handlers must be synchronous.
  const onExit = () => { if (!exited) proc.kill(); removeProfile(); };
  process.once('exit', onExit);

  let closed = false;
  const close = async () => {
    if (closed) return;
    closed = true;
    clearTimeout(watchdog);
    if (!exited) {
      proc.kill();
      await Promise.race([exitedPromise, sleep(3000)]); // let it release the profile (Windows locks open files)
    }
    removeProfile();
    process.removeListener('exit', onExit);
  };
  const abort = async (msg, code) => {
    console.error(msg);
    await close();
    process.exit(code);
  };
  const watchdog = setTimeout(() => abort(`${name}: timed out after ${timeoutMs / 1000}s`, 1), timeoutMs);
  process.once('SIGINT', () => abort(`${name}: interrupted`, 130));

  // With --remote-debugging-port=0 the browser picks a free port and writes it to DevToolsActivePort.
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (spawnError) { await close(); throw new Error(`could not start ${exe}: ${spawnError.message}`); }
    if (exited) { await close(); throw new Error(`${exe} exited before opening a DevTools port`); }
    try {
      const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (port) {
        const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        const page = targets.find((t) => t.type === 'page');
        if (page) return { webSocketDebuggerUrl: page.webSocketDebuggerUrl, close };
      }
    } catch {}
    await sleep(200);
  }
  await close();
  throw new Error(`${exe} did not expose a DevTools page within 20s (is it a Chromium-based browser?)`);
}
