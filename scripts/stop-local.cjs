const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT } = require('./local-config.cjs');
try {
  const file = path.join(ROOT, '.env.runtime.local');
  if (!fs.existsSync(file)) { console.log('No servers recorded by this launcher.'); process.exit(0); }
  const state = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!/^mahaseel-local-[a-f0-9]{32}$/.test(state.marker)) throw new Error('Unrecognized runtime file; no processes stopped.');
  for (const name of ['frontend', 'backend']) {
    const pid = state[name];
    if (!Number.isInteger(pid) || pid < 1) throw new Error('Invalid runtime PID; no further processes stopped.');
    const command = process.platform === 'win32'
      ? spawnSync('powershell.exe', ['-NoProfile', '-Command', `(Get-CimInstance Win32_Process -Filter 'ProcessId = ${pid}').CommandLine`], { encoding: 'utf8', windowsHide: true })
      : spawnSync('ps', ['-p', String(pid), '-o', 'args='], { encoding: 'utf8' });
    if (command.error) throw command.error;
    if (!command.stdout?.trim() && (command.status === 0 || process.platform !== 'win32')) continue;
    const owned = command.stdout.includes('--title=' + state.marker) || (process.platform !== 'win32' && command.stdout.trim() === state.marker);
    if (command.status !== 0 || !owned) throw new Error(`Cannot verify ${name} process ownership; it was left running.`);
    if (process.platform === 'win32') {
      const stopped = spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      if (stopped.status !== 0) throw new Error('Could not stop ' + name);
    } else process.kill(-pid, 'SIGTERM');
  }
  fs.unlinkSync(file);
  console.log('Project servers stopped. Docker services and data were kept.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
