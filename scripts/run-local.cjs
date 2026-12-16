const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { spawn, spawnSync } = require('node:child_process');
const { ROOT, resolveBackend, readEnv, dockerCommand, backendArgument } = require('./local-config.cjs');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const occupied = port => new Promise(resolve => { const socket = net.connect({ port, host: '127.0.0.1' }); socket.once('connect', () => { socket.destroy(); resolve(true); }); socket.once('error', () => { socket.destroy(); resolve(false); }); });
async function waitFor(port, child) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (child.exitCode !== null || child.signalCode) throw new Error(`Server on port ${port} stopped. Check downloads/startup.`);
    if (await occupied(port)) return;
    await pause(1000);
  }
  throw new Error(`Timed out starting port ${port}. Check downloads/startup.`);
}
const marker = 'mahaseel-local-' + require('node:crypto').randomBytes(16).toString('hex');
const started = [];
(async () => {
  const backend = resolveBackend(ROOT, backendArgument());
  for (const file of [path.join(ROOT, '.env.local'), path.join(ROOT, '.env.infrastructure.local'), path.join(backend, '.env'), path.join(ROOT, 'node_modules/next/dist/bin/next'), path.join(backend, 'dist/main.js'), path.join(ROOT, '.next/BUILD_ID')]) if (!fs.existsSync(file)) throw new Error('Run npm run setup first. Missing: ' + file);
  const settings = readEnv(path.join(backend, '.env'));
  if (settings.PORT && settings.PORT !== '3000') throw new Error('The local launcher expects backend PORT=3000. Start manually for custom ports.');
  for (const port of [3000, 3001]) if (await occupied(port)) throw new Error(`Port ${port} is already in use. Stop the existing server before starting this launcher.`);
  const docker = dockerCommand();
  const ready = spawnSync(docker, ['info', '--format', '{{.ServerVersion}}'], { stdio: 'ignore', windowsHide: true });
  if (ready.status !== 0) throw new Error('Open Docker Desktop and wait until it is ready, then retry.');
  const services = spawnSync(docker, ['compose', '--env-file', path.join(ROOT, '.env.infrastructure.local'), '-f', path.join(ROOT, 'compose.local.yaml'), 'up', '-d', '--wait'], { stdio: 'inherit', windowsHide: true });
  if (services.status !== 0) throw new Error('Docker services failed. Check Docker and port conflicts.');
  const logs = path.join(ROOT, 'downloads/startup'); fs.mkdirSync(logs, { recursive: true });
  function server(name, cwd, args) {
    const out = fs.openSync(path.join(logs, name + '.log'), 'a'), err = fs.openSync(path.join(logs, name + '-error.log'), 'a');
    let child;
    try { child = spawn(process.execPath, ['--title=' + marker, ...args], { cwd, windowsHide: true, detached: true, stdio: ['ignore', out, err] }); }
    finally { fs.closeSync(out); fs.closeSync(err); }
    child.on('error', error => console.error(name + ': ' + error.message));
    started.push(child); return child;
  }
  const api = server('backend', backend, ['--max-old-space-size=512', 'dist/main.js']);
  await waitFor(3000, api);
  const frontend = server('frontend', ROOT, ['--max-old-space-size=512', 'node_modules/next/dist/bin/next', 'start', '-p', '3001']);
  await waitFor(3001, frontend);
  fs.writeFileSync(path.join(ROOT, '.env.runtime.local'), JSON.stringify({ marker, backend: api.pid, frontend: frontend.pid }, null, 2));
  for (const child of started) child.unref();
  console.log('Ready: http://localhost:3001 | Local mail: http://localhost:8025');
  console.log('Logs: ' + logs);
  console.log('Stop servers: npm run stop:local (or Stop-Mahaseel.cmd). Docker data is kept.');
})().catch(error => {
  // نوقف فقط السيرفرات التي شغّلها هذا الأمر.
  for (const child of started) {
    if (child.pid && child.exitCode === null && !child.signalCode) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      else { try { process.kill(-child.pid, 'SIGTERM'); } catch { /* لا نوقف باقي العملية عند فشل هذه الخطوة. */ } }
    }
    child.unref();
  }
  console.error(error.message); process.exitCode = 1;
});
