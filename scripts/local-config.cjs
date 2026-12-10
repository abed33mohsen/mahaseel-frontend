const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).flatMap(line => {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    return match ? [[match[1], match[2].trim().replace(/^(['"])(.*)\1$/, '$2')]] : [];
  }));
}
function fillEnv(file, template, values) {
  let text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : fs.readFileSync(template, 'utf8');
  const current = readEnv(file);
  for (const [key, value] of Object.entries(values)) {
    if (current[key]) continue;
    const pattern = new RegExp('^' + key + '=.*$', 'm');
    text = pattern.test(text) ? text.replace(pattern, () => `${key}=${value}`) : text.trimEnd() + `\n${key}=${value}\n`;
  }
  fs.writeFileSync(file, text);
}
function validBackend(directory) {
  try { return !!JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8')).dependencies?.['@nestjs/core'] && fs.existsSync(path.join(directory, 'src/config/database.config.ts')); } catch { return false; }
}
function resolveBackend(root = ROOT, explicit) {
  const settingsPath = path.join(root, '.env.launcher.local');
  const settings = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, 'utf8')) : {};
  const selected = explicit || process.env.MAHASEEL_BACKEND_ROOT || settings.backend;
  if (selected) {
    const result = path.resolve(root, selected);
    if (!validBackend(result)) throw new Error('Not a Mahaseel backend folder: ' + result);
    return result;
  }
  const parent = path.dirname(root);
  const candidates = fs.readdirSync(parent, { withFileTypes: true }).filter(entry => entry.isDirectory() && /^mahaseel-(backend|master)(-(main|master))?$/i.test(entry.name)).map(entry => path.join(parent, entry.name)).filter(validBackend);
  if (candidates.length !== 1) throw new Error('Place mahaseel-backend beside the frontend, or run: npm run setup -- --backend "path/to/backend"');
  return candidates[0];
}
function prepareEnvironment(root, backend) {
  const infrastructure = path.join(root, '.env.infrastructure.local');
  const backendEnv = path.join(backend, '.env');
  const frontendEnv = path.join(root, '.env.local');
  const infra = readEnv(infrastructure), server = readEnv(backendEnv), client = readEnv(frontendEnv);
  if (server.NODE_ENV && server.NODE_ENV !== 'development') throw new Error('Setup is for local development only; existing NODE_ENV was left unchanged.');
  if (server.DB_HOST && !['localhost', '127.0.0.1'].includes(server.DB_HOST)) throw new Error('Setup requires a local database; existing settings were left unchanged.');
  if (infra.DB_PASSWORD && server.DB_PASSWORD && infra.DB_PASSWORD !== server.DB_PASSWORD) throw new Error('Database passwords differ. Existing files were not changed.');
  if (server.ADMIN_SECRET && client.ADMIN_SECRET && server.ADMIN_SECRET !== client.ADMIN_SECRET) throw new Error('Admin secrets differ. Existing files were not changed.');
  const secret = () => crypto.randomBytes(32).toString('hex');
  const databasePassword = infra.DB_PASSWORD || server.DB_PASSWORD || secret();
  const adminSecret = server.ADMIN_SECRET || client.ADMIN_SECRET || secret();
  // Validate all templates before creating any files.
  for (const file of [path.join(root, '.env.infrastructure.example'), path.join(root, '.env.example'), path.join(backend, '.env.example')]) if (!fs.existsSync(file)) throw new Error('Missing setup template: ' + file);
  fillEnv(infrastructure, path.join(root, '.env.infrastructure.example'), { DB_PASSWORD: databasePassword });
  fillEnv(backendEnv, path.join(backend, '.env.example'), { DB_PASSWORD: databasePassword, ADMIN_SECRET: adminSecret, JWT_ACCESS_SECRET: secret(), JWT_REFRESH_SECRET: secret() });
  fillEnv(frontendEnv, path.join(root, '.env.example'), { ADMIN_SECRET: adminSecret });
  fs.writeFileSync(path.join(root, '.env.launcher.local'), JSON.stringify({ backend: path.relative(root, backend) }, null, 2) + '\n');
}
function dockerCommand() {
  if (process.env.DOCKER_PATH) return process.env.DOCKER_PATH;
  if (spawnSync('docker', ['--version'], { windowsHide: true, stdio: 'ignore' }).status === 0) return 'docker';
  const candidates = [];
  if (process.platform === 'win32') {
    candidates.push(path.join(process.env.ProgramFiles || 'C:/Program Files', 'Docker/Docker/resources/bin/docker.exe'));
    const registry = spawnSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Docker Desktop', '/v', 'InstallLocation'], { encoding: 'utf8', windowsHide: true });
    const location = registry.stdout?.match(/InstallLocation\s+REG_SZ\s+([^\r\n]+)/)?.[1]?.trim();
    if (location) candidates.push(path.join(location, 'resources/bin/docker.exe'));
  }
  const found = candidates.find(file => fs.existsSync(file));
  if (!found) throw new Error('Install/start Docker Desktop and put docker on PATH, or set DOCKER_PATH.');
  return found;
}
function backendArgument(args = process.argv.slice(2)) {
  const at = args.indexOf('--backend');
  if (at < 0) return undefined;
  if (!args[at + 1] || args[at + 1].startsWith('--')) throw new Error('--backend requires a folder path.');
  return args[at + 1];
}
module.exports = { ROOT, readEnv, fillEnv, validBackend, resolveBackend, prepareEnvironment, dockerCommand, backendArgument };
