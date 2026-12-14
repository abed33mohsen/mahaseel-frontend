const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { resolveBackend } = require('./local-config.cjs');
function updatedEnvironment(text, values) {
  for (const [key, value] of Object.entries(values)) {
    const pattern = new RegExp('^' + key + '=.*$', 'm');
    text = pattern.test(text) ? text.replace(pattern, () => `${key}=${value}`) : text.trimEnd() + `\n${key}=${value}\n`;
  }
  return text;
}
async function configure(input, backend = resolveBackend()) {
  const email = String(input.email || '').trim().toLowerCase();
  const pass = String(input.appPassword || '').replace(/\s/g, '');
  if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) throw Object.assign(new Error(), { code: 'INVALID_EMAIL' });
  if (!/^[a-zA-Z0-9]{16}$/.test(pass)) throw Object.assign(new Error(), { code: 'INVALID_APP_PASSWORD' });
  const file = path.join(backend, '.env');
  const before = fs.readFileSync(file, 'utf8');
  const nodemailer = createRequire(path.join(backend, 'package.json'))('nodemailer');
  const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 587, secure: false, requireTLS: true, auth: { user: email, pass }, connectionTimeout: 20000, greetingTimeout: 30000, socketTimeout: 30000 });
  try { await transport.verify(); } finally { transport.close(); }
  const after = updatedEnvironment(before, { MAIL_HOST: 'smtp.gmail.com', MAIL_PORT: '587', MAIL_SECURE: 'false', MAIL_USER: email, MAIL_PASS: pass, MAIL_FROM_ADDRESS: `Mahaseel <${email}>` });
  // Keep the backup private, adjacent to .env, and do not overwrite old backups.
  const backup = file + '.before-gmail-' + Date.now();
  fs.writeFileSync(backup, before, { flag: 'wx', mode: 0o600 });
  fs.writeFileSync(file, after, { mode: 0o600 });
  console.log('SMTP authentication verified. Gmail settings saved privately. No message was sent. Restart the backend, then request a verification code.');
}
if (require.main === module) {
  let text = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { text += chunk; });
  process.stdin.on('end', async () => {
    try { await configure(JSON.parse(text)); }
    catch (error) {
      const code = error.code || 'SETUP_FAILED';
      const explanation = code === 'EAUTH' ? 'Google rejected authentication. Check 2-Step Verification and the App Password.' : code === 'INVALID_APP_PASSWORD' ? 'Enter the 16-character Google App Password, not your normal Google password.' : code === 'INVALID_EMAIL' ? 'Enter a Gmail sender address.' : 'Check the network, backend location and installed dependencies.';
      console.error(`Gmail setup failed (${code}). ${explanation} Mail settings were not activated unless SMTP verification succeeded.`);
      process.exitCode = 1;
    }
  });
}
module.exports = { updatedEnvironment };