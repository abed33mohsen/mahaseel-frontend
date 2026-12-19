import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const {
  readEnv,
  resolveBackend,
  prepareEnvironment,
  backendArgument,
} = require("../scripts/local-config.cjs");
function removeFixture(directory) {
  const resolved = path.resolve(directory);
  assert.ok(resolved.startsWith(path.resolve(os.tmpdir()) + path.sep));
  assert.ok(path.basename(resolved).startsWith("mahaseel setup "));
  fs.rmSync(resolved, { recursive: true, force: true });
}
function fixture(t) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "mahaseel setup "));
  t.after(() => removeFixture(parent));
  const root = path.join(parent, "frontend with spaces"),
    backend = path.join(parent, "mahaseel-backend-main");
  fs.mkdirSync(root);
  fs.mkdirSync(path.join(backend, "src/config"), { recursive: true });
  fs.writeFileSync(
    path.join(backend, "package.json"),
    JSON.stringify({ dependencies: { "@nestjs/core": "11" } }),
  );
  fs.writeFileSync(path.join(backend, "src/config/database.config.ts"), "");
  fs.writeFileSync(
    path.join(root, ".env.infrastructure.example"),
    "DB_PASSWORD=\n",
  );
  fs.writeFileSync(
    path.join(root, ".env.example"),
    "ADMIN_SECRET=\nNEXT_PUBLIC_API_URL=http://localhost:3000/api/v1\n",
  );
  fs.writeFileSync(
    path.join(backend, ".env.example"),
    "NODE_ENV=development\nDB_HOST=127.0.0.1\nDB_PASSWORD=\nADMIN_SECRET=\nJWT_ACCESS_SECRET=\nJWT_REFRESH_SECRET=\n",
  );
  return { parent, root, backend };
}
test("setup discovers a neighbouring ZIP folder, generates matching secrets, and preserves them on rerun", (t) => {
  const { root, backend } = fixture(t);
  assert.equal(resolveBackend(root), backend);
  prepareEnvironment(root, backend);
  const server = readEnv(path.join(backend, ".env")),
    client = readEnv(path.join(root, ".env.local")),
    infra = readEnv(path.join(root, ".env.infrastructure.local"));
  assert.match(server.JWT_ACCESS_SECRET, /^[a-f0-9]{64}$/);
  assert.notEqual(server.JWT_ACCESS_SECRET, server.JWT_REFRESH_SECRET);
  assert.notEqual(server.ADMIN_SECRET, server.JWT_REFRESH_SECRET);
  assert.equal(client.ADMIN_SECRET, server.ADMIN_SECRET);
  assert.equal(infra.DB_PASSWORD, server.DB_PASSWORD);
  prepareEnvironment(root, backend);
  assert.deepEqual(readEnv(path.join(backend, ".env")), server);
});
test("saved relative backend paths survive moving the complete project folder", (t) => {
  const { parent, root, backend } = fixture(t);
  prepareEnvironment(root, backend);
  const moved = parent + " moved";
  fs.renameSync(parent, moved);
  t.after(() => removeFixture(moved));
  assert.equal(
    resolveBackend(path.join(moved, path.basename(root))),
    path.join(moved, path.basename(backend)),
  );
});
test("setup refuses conflicting credentials without changing either environment file", (t) => {
  const { root, backend } = fixture(t);
  fs.writeFileSync(
    path.join(root, ".env.infrastructure.local"),
    "DB_PASSWORD=one\n",
  );
  fs.writeFileSync(path.join(backend, ".env"), "DB_PASSWORD=two\n");
  assert.throws(() => prepareEnvironment(root, backend), /passwords differ/);
  assert.equal(
    fs.readFileSync(path.join(backend, ".env"), "utf8"),
    "DB_PASSWORD=two\n",
  );
  assert.equal(fs.existsSync(path.join(root, ".env.local")), false);
});
test("setup does not touch remote or production database settings", (t) => {
  const { root, backend } = fixture(t);
  fs.writeFileSync(path.join(backend, ".env"), "NODE_ENV=production\n");
  assert.throws(() => prepareEnvironment(root, backend), /development only/);
  fs.writeFileSync(
    path.join(backend, ".env"),
    "NODE_ENV=development\nDB_HOST=database.example.test\n",
  );
  assert.throws(() => prepareEnvironment(root, backend), /local database/);
  assert.equal(
    fs.existsSync(path.join(root, ".env.infrastructure.local")),
    false,
  );
});
test("setup rejects wrong backend folders and validates templates before writing", (t) => {
  const { root, backend } = fixture(t);
  assert.throws(() => resolveBackend(root, root), /Not a Mahaseel backend/);
  fs.unlinkSync(path.join(backend, ".env.example"));
  assert.throws(
    () => prepareEnvironment(root, backend),
    /Missing setup template/,
  );
  assert.equal(
    fs.existsSync(path.join(root, ".env.infrastructure.local")),
    false,
  );
  assert.throws(() => backendArgument(["--backend"]), /requires a folder/);
  assert.equal(
    backendArgument(["--backend", "folder with spaces"]),
    "folder with spaces",
  );
});

test("setup CLI works from a clean folder with spaces and a custom backend path", (t) => {
  const { root, backend, parent } = fixture(t);
  const customBackend = path.join(parent, "custom backend folder");
  fs.renameSync(backend, customBackend);
  const scripts = path.join(root, "scripts");
  fs.mkdirSync(scripts);
  const source = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../scripts",
  );
  for (const file of ["local-config.cjs", "setup-local.cjs"])
    fs.copyFileSync(path.join(source, file), path.join(scripts, file));
  const output = execFileSync(
    process.execPath,
    [
      path.join(scripts, "setup-local.cjs"),
      "--env-only",
      "--backend",
      customBackend,
    ],
    {
      cwd: parent,
      encoding: "utf8",
      env: { ...process.env, MAHASEEL_BACKEND_ROOT: "" },
    },
  );
  assert.match(output, /Local environment ready/);
  assert.equal(
    readEnv(path.join(customBackend, ".env")).ADMIN_SECRET,
    readEnv(path.join(root, ".env.local")).ADMIN_SECRET,
  );
  assert.equal(resolveBackend(root), customBackend);
});
test("setup refuses mismatched admin secrets before creating infrastructure settings", (t) => {
  const { root, backend } = fixture(t);
  fs.writeFileSync(
    path.join(root, ".env.local"),
    "ADMIN_SECRET=client-secret\n",
  );
  fs.writeFileSync(path.join(backend, ".env"), "ADMIN_SECRET=server-secret\n");
  assert.throws(
    () => prepareEnvironment(root, backend),
    /Admin secrets differ/,
  );
  assert.equal(
    fs.existsSync(path.join(root, ".env.infrastructure.local")),
    false,
  );
});
