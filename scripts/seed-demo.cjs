const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { ROOT, resolveBackend, readEnv } = require('./local-config.cjs');
const { validateDemoEnvironment, createManifest, validateManifest, illustration } = require('./demo-data.cjs');
async function seed() {
  const backend = resolveBackend();
  const env = readEnv(path.join(backend, '.env')); validateDemoEnvironment(env);
  const load = createRequire(path.join(backend, 'package.json'));
  const { Client } = load('pg'), bcrypt = load('bcrypt'), sharp = load('sharp');
  const stateFile = path.join(ROOT, '.env.demo-seed.local');
  let state;
  if (fs.existsSync(stateFile)) state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  else { state = createManifest(); fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', { flag: 'wx', mode: 0o600 }); }
  validateManifest(state);
  const db = new Client({ host: env.DB_HOST, port: Number(env.DB_PORT || 5432), user: env.DB_USERNAME, password: env.DB_PASSWORD, database: env.DB_NAME });
  await db.connect();
  let committed = false;
  try {
    await db.query('BEGIN');
    await db.query("SELECT pg_advisory_xact_lock(hashtext('mahaseel-showcase-v1'))");
    const labels = { admin: 'مدير العرض التجريبي', merchant: 'تاجر العرض التجريبي', buyer: 'مشتري العرض التجريبي' };
    for (const account of Object.values(state.accounts)) {
      const existing = await db.query('SELECT id,email,role FROM users WHERE id=$1 OR email=$2', [account.id, account.email]);
      if (existing.rowCount) {
        if (existing.rowCount !== 1 || existing.rows[0].id !== account.id || existing.rows[0].email !== account.email || existing.rows[0].role !== account.role) throw new Error('Demo account conflicts with existing data; no accounts were overwritten.');
      } else {
        const hash = await bcrypt.hash(account.password, 10);
        await db.query('INSERT INTO users (id,email,password,full_name,role,is_active,is_verified,promotion_status) VALUES ($1,$2,$3,$4,$5,true,true,$6)', [account.id, account.email, hash, labels[account.role], account.role, account.role === 'merchant' ? 'approved' : 'none']);
      }
    }
    const farm = await db.query('SELECT owner_id FROM farms WHERE id=$1', [state.farmId]);
    if (farm.rowCount && farm.rows[0].owner_id !== state.accounts.merchant.id) throw new Error('Demo farm ownership mismatch.');
    if (!farm.rowCount) await db.query('INSERT INTO farms (id,owner_id,name,display_name,manager_name,contact_phone,location_text,status,is_verified,"approvedBy","approvedAt") VALUES ($1,$2,$3,$3,$4,$5,$6,\'approved\',true,$7,NOW())', [state.farmId, state.accounts.merchant.id, 'مزرعة محاصيل — عرض تجريبي', labels.merchant, '+12025550123', 'الخليل — موقع توضيحي لبيانات العرض', state.accounts.admin.id]);
    await db.query('INSERT INTO wallets (id,merchant_id) VALUES ($1,$2) ON CONFLICT (merchant_id) DO NOTHING', [state.walletId, state.accounts.merchant.id]);
    const uploadRoot = path.resolve(backend, env.LOCAL_UPLOAD_ROOT || 'uploads');
    const images = path.join(uploadRoot, 'product'); fs.mkdirSync(images, { recursive: true });
    const base = (env.LOCAL_UPLOAD_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
    for (const product of state.products) {
      const existing = await db.query('SELECT farm_id,merchant_id FROM products WHERE id=$1', [product.id]);
      if (existing.rowCount) {
        if (existing.rows[0].farm_id !== state.farmId || existing.rows[0].merchant_id !== state.accounts.merchant.id) throw new Error('Demo product ownership mismatch.');
        continue;
      }
      const filename = product.mediaId + '.webp', image = path.join(images, filename);
      if (!fs.existsSync(image)) fs.writeFileSync(image, await sharp(Buffer.from(illustration(product))).webp({ quality: 90 }).toBuffer(), { flag: 'wx' });
      const category = await db.query('SELECT id FROM categories WHERE slug=$1 AND is_active=true LIMIT 1', [product.key]);
      await db.query('INSERT INTO products (id,farm_id,merchant_id,category_id,name,description,quantity,"availableQuantity",unit,sale_method,fixed_price,auction_start_price,auction_end_at,auction_duration_hours,status,delivery_method) VALUES ($1,$2,$3,$4,$5,$6,$7,$7,\'kg\',$8,$9,$10,$11,$12,\'active\',\'from_farm\')', [product.id,state.farmId,state.accounts.merchant.id,category.rows[0]?.id || null,product.name,'بيانات عرض تجريبية ورسوم توضيحية، وليست عروض بيع حقيقية. الدفع محاكاة محلية فقط.',product.quantity,product.auction?'auction':'fixed',product.auction?null:product.price,product.auction?product.price:null,product.auction?new Date(Date.now()+48*3600000):null,product.auction?48:null]);
      await db.query('INSERT INTO product_media (id,product_id,url,public_id,media_type,sort_order) VALUES ($1,$2,$3,$4,\'image\',0)', [product.mediaId,product.id,`${base}/uploads/product/${filename}`,`local/product/${filename}`]);
    }
    await db.query('COMMIT'); committed = true;
  } catch (error) { if (!committed) await db.query('ROLLBACK'); throw error; }
  finally { await db.end(); }
  // Clear public listing caches only. Never flush Redis or remove other sessions.
  const Redis = load('ioredis'); const redis = new Redis({ host: env.REDIS_HOST, port: Number(env.REDIS_PORT || 16379), password: env.REDIS_PASSWORD || undefined, maxRetriesPerRequest: 1 });
  redis.on('error', () => {});
  try {
    let cursor = '0'; do { const result = await redis.scan(cursor, 'MATCH', 'products:market:*', 'COUNT', 100); cursor = result[0]; if (result[1].length) await redis.del(...result[1]); } while (cursor !== '0');
  } finally { redis.disconnect(); }
  const directory = path.join(ROOT, 'downloads'); fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'demo-accounts.txt'), 'LOCAL DEMO ACCOUNTS — DO NOT SHARE OR PUBLISH\n\n' + Object.values(state.accounts).map(a => `${a.role}\nEmail: ${a.email}\nPassword: ${a.password}\n`).join('\n') + '\nInitial passwords only. If changed through the application, use the new password.\n', { mode: 0o600 });
  console.log('Demo ready: 3 accounts, 1 approved farm, 5 fixed-price products and 1 auction.');
  console.log('Account credentials: downloads/demo-accounts.txt (private; never uploaded).');
  console.log('Rerunning preserves existing accounts, stock, orders and auction deadlines.');
}
seed().catch(error => { console.error(error.message); process.exitCode = 1; });
