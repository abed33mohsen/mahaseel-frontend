const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, resolveBackend, prepareEnvironment, backendArgument } = require('./local-config.cjs');
function run(args, cwd) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit', windowsHide: true });
  if (result.error || result.status !== 0) throw new Error('Command failed. Resolve the error above, then rerun setup.');
}
try {
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Install Node.js 22 or newer.');
  const backend = resolveBackend(ROOT, backendArgument());
  prepareEnvironment(ROOT, backend);
  console.log('Local environment ready. Existing non-empty values were preserved.');
  if (!process.argv.includes('--env-only')) {
    const npmCli = process.env.npm_execpath || path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
    if (!fs.existsSync(npmCli)) throw new Error('Run setup through npm: npm run setup');
    if (!process.argv.includes('--skip-install')) {
      run([npmCli, 'ci'], backend);
      run([npmCli, 'ci'], ROOT);
    }
    if (!process.argv.includes('--skip-build')) {
      run(['--max-old-space-size=512', 'node_modules/@nestjs/cli/bin/nest.js', 'build'], backend);
      run(['--max-old-space-size=768', 'node_modules/next/dist/bin/next', 'build', '--webpack'], ROOT);
    }
    console.log('Setup complete. Open Docker Desktop, then run npm run start:local (or Start-Mahaseel.cmd on Windows).');
    console.log('After startup, optional demo accounts/products: npm run demo:seed (or Demo-Mahaseel.cmd).');
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
