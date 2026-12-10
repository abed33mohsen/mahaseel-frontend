const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, dockerCommand } = require('./local-config.cjs');
try {
  const env = path.join(ROOT, '.env.infrastructure.local');
  if (!fs.existsSync(env)) throw new Error('Run npm run setup first.');
  const result = spawnSync(dockerCommand(), ['compose', '--env-file', env, '-f', path.join(ROOT, 'compose.local.yaml'), 'up', '-d', '--wait'], { stdio: 'inherit', windowsHide: true });
  if (result.error || result.status !== 0) throw new Error('Docker services failed. Open Docker Desktop and check port conflicts.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
