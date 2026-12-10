const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const { resolveBackend, dockerCommand } = require('./local-config.cjs');
const backend = resolveBackend(root);
const docker = dockerCommand();
const destination = path.join(root, 'backups', `local-${new Date().toISOString().replace(/[:.]/g, '-')}`);
const compose = ['compose', '--env-file', path.join(root, '.env.infrastructure.local'), '-f', path.join(root, 'compose.local.yaml')];
function run(args, options = {}) {
  const result = spawnSync(docker, args, { ...options });
  if (result.error || result.status !== 0) throw new Error(result.error?.message || result.stderr?.toString() || 'Docker command failed');
  return result.stdout;
}
const container = run([...compose, 'ps', '-q', 'postgres']).toString().trim();
if (!container) throw new Error('Start local services before backing up.');
fs.mkdirSync(destination, { recursive: true });
try {
  const dump = path.join(destination, 'database.dump');
  const fd = fs.openSync(dump, 'w');
  try { run(['exec', container, 'pg_dump', '-U', 'mahaseel', '-d', 'mahaseel_dev', '-Fc'], { stdio: ['ignore', fd, 'pipe'] }); }
  finally { fs.closeSync(fd); }
  const verifyFd = fs.openSync(dump, 'r');
  try { run(['exec', '-i', container, 'pg_restore', '--list'], { stdio: [verifyFd, 'pipe', 'pipe'] }); }
  finally { fs.closeSync(verifyFd); }
  const excluded = new Set(['node_modules', '.next', '.git', 'backups', 'downloads', 'dist', 'coverage', 'uploads', '.aws', '.codex']);
  function copySource(source, target) {
    fs.mkdirSync(target, { recursive: true });
    for (const entry of fs.readdirSync(source)) {
    if (excluded.has(entry)) continue;
    fs.cpSync(path.join(source, entry), path.join(target, entry), { recursive: true, filter: (item) => {
      if (fs.lstatSync(item).isSymbolicLink()) return false;
      return !path.relative(source, item).split(path.sep).some(part => excluded.has(part));
    } });
    }
  }
  copySource(root, path.join(destination, 'frontend'));
  copySource(backend, path.join(destination, 'backend'));
  if (fs.existsSync(path.join(backend, 'uploads'))) fs.cpSync(path.join(backend, 'uploads'), path.join(destination, 'uploads'), { recursive: true });
  fs.writeFileSync(path.join(destination, 'README.txt'), 'PRIVATE BACKUP: includes local passwords and secrets. Do not publish.\nDatabase: PostgreSQL custom dump; archive listing verified with pg_restore.\nSources exclude dependencies/build output. Reinstall using npm ci.\nRestore uploads into the backend uploads directory.\nDatabase restore must target a separate empty database first.\n');
  fs.writeFileSync(path.join(destination, 'complete.json'), JSON.stringify({ createdAt: new Date().toISOString(), databaseBytes: fs.statSync(dump).size, databaseArchiveVerified: true }, null, 2));
  console.log(`Backup complete: ${destination}`);
} catch (error) {
  fs.writeFileSync(path.join(destination, 'INCOMPLETE.txt'), error.message);
  throw error;
}
