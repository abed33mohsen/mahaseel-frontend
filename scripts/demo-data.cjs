const crypto = require('node:crypto');
const PRODUCTS = [
  { key: 'tomatoes', name: 'بندورة — عرض تجريبي', price: 6, quantity: 80, color: '#e95750' },
  { key: 'cucumbers', name: 'خيار — عرض تجريبي', price: 5, quantity: 65, color: '#3d9465' },
  { key: 'potatoes', name: 'بطاطا — عرض تجريبي', price: 4, quantity: 100, color: '#bc935f' },
  { key: 'oranges', name: 'برتقال — عرض تجريبي', price: 7, quantity: 55, color: '#f4a23b' },
  { key: 'strawberries', name: 'فراولة — عرض تجريبي', price: 15, quantity: 30, color: '#e65878' },
  { key: 'grapes', name: 'عنب — مزاد تجريبي', price: 40, quantity: 12, color: '#8655b2', auction: true },
];
function validateDemoEnvironment(env) {
  if (env.NODE_ENV !== 'development' || !['127.0.0.1', 'localhost'].includes(env.DB_HOST) || env.DB_NAME !== 'mahaseel_dev' || env.PAYMENT_MODE !== 'demo' || env.UPLOAD_STORAGE !== 'local') {
    throw new Error('Demo data requires development mode, local mahaseel_dev database, demo payments and local uploads. No data was changed.');
  }
}
function createManifest() {
  return { version: 1, farmId: crypto.randomUUID(), walletId: crypto.randomUUID(), accounts: Object.fromEntries(['admin', 'merchant', 'buyer'].map(role => [role, { id: crypto.randomUUID(), email: `${role}@showcase.mahaseel.test`, password: crypto.randomBytes(18).toString('base64url'), role }])), products: PRODUCTS.map(product => ({ ...product, id: crypto.randomUUID(), mediaId: crypto.randomUUID() })) };
}
function validateManifest(state) {
  const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
  const roles = ['admin', 'merchant', 'buyer'];
  if (state?.version !== 1 || !uuid.test(state.farmId) || !uuid.test(state.walletId) || Object.keys(state.accounts || {}).length !== 3 || state.products?.length !== PRODUCTS.length) throw new Error('Invalid demo manifest. Restore the original private manifest.');
  const ids = [state.farmId, state.walletId];
  for (const role of roles) {
    const account = state.accounts[role];
    if (!account || account.role !== role || account.email !== role + '@showcase.mahaseel.test' || !uuid.test(account.id) || typeof account.password !== 'string' || account.password.length < 16) throw new Error('Invalid demo account manifest. No accounts were changed.');
    ids.push(account.id);
  }
  for (let i = 0; i < PRODUCTS.length; i++) {
    const product = state.products[i];
    if (product.key !== PRODUCTS[i].key || !uuid.test(product.id) || !uuid.test(product.mediaId)) throw new Error('Invalid demo product manifest.');
    ids.push(product.id, product.mediaId);
  }
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate IDs in demo manifest.');
}
function illustration(product) {
  const leaf = '<path d="M300 180q-25-90 55-80-3 70-55 80" fill="#43895d"/><path d="M299 182q-65-40-100-2 55 45 100 2" fill="#579d68"/>';
  let shape;
  if (product.key === 'grapes') shape = [[260,230],[330,220],[375,275],[295,285],[235,300],[340,345],[280,360],[310,420]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="48" fill="${product.color}" stroke="#f1e7fa" stroke-width="4"/>`).join('');
  else if (product.key === 'cucumbers') shape = '<g transform="rotate(-28 300 310)"><rect x="200" y="160" width="95" height="310" rx="48" fill="#38865d"/><rect x="300" y="180" width="95" height="290" rx="48" fill="#62aa78"/><path d="M225 210v205M325 230v190" stroke="#b7ddb5" stroke-width="8" stroke-linecap="round"/></g>';
  else if (product.key === 'potatoes') shape = '<ellipse cx="250" cy="290" rx="108" ry="130" fill="#c69e6e" transform="rotate(-20 250 290)"/><ellipse cx="375" cy="350" rx="95" ry="110" fill="#d8b88a"/><g fill="#9c774f"><circle cx="225" cy="250" r="6"/><circle cx="275" cy="330" r="5"/><circle cx="365" cy="310" r="6"/><circle cx="400" cy="385" r="5"/></g>';
  else if (product.key === 'strawberries') shape = '<path d="M190 230q110-90 220 0 30 80-110 220-140-140-110-220" fill="#e65878"/><path d="m300 245-70-50 55 5 15-50 20 50 55-10z" fill="#4a9266"/><g fill="#ffe0a0"><ellipse cx="250" cy="290" rx="5" ry="9"/><ellipse cx="330" cy="290" rx="5" ry="9"/><ellipse cx="285" cy="340" rx="5" ry="9"/><ellipse cx="345" cy="345" rx="5" ry="9"/><ellipse cx="300" cy="390" rx="5" ry="9"/></g>';
  else shape = `<circle cx="300" cy="310" r="135" fill="${product.color}"/><ellipse cx="255" cy="260" rx="32" ry="55" fill="#fff" opacity=".17" transform="rotate(35 255 260)"/>${leaf}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="560" viewBox="0 0 600 560"><rect width="600" height="560" fill="#f2edf8"/><circle cx="300" cy="285" r="205" fill="#fff" opacity=".7"/><ellipse cx="300" cy="475" rx="160" ry="20" fill="#d8cde4"/>${shape}<path d="M55 70h70M55 70v70M545 490h-70M545 490v-70" fill="none" stroke="#d4c4e5" stroke-width="5" stroke-linecap="round"/></svg>`;
}
module.exports = { PRODUCTS, validateDemoEnvironment, createManifest, validateManifest, illustration };
