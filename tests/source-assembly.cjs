'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { assemble } = require('../tools/build.cjs');
const root = path.resolve(__dirname, '..');
const artifact = 'index.html';
const files = fs.readdirSync(path.join(root, 'src'), { recursive: true });
const scripts = files.filter(p => /\.js(?:\.part)?$/.test(p));
assert(scripts.length > 10, 'Source modules must exist');
for (const name of scripts) {
  const p = path.join(root, 'src', name);
  new vm.Script(fs.readFileSync(p, 'utf8'), { filename: p });
}
const built = assemble();
for (const match of built.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
  if (match[2].trim()) new vm.Script(match[2], { filename: 'assembled inline script' });
}
assert(Buffer.from(built).equals(fs.readFileSync(path.join(root, artifact))), 'Generated artifact must equal source assembly');
// Verify the build guard with a throwaway copy: no writes to the actual project.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rakety-assembly-'));
try {
  fs.cpSync(path.join(root, 'src'), path.join(temp, 'src'), { recursive: true });
  fs.mkdirSync(path.join(temp, 'tools'));
  fs.copyFileSync(path.join(root, 'tools', 'build.cjs'), path.join(temp, 'tools', 'build.cjs'));
  fs.copyFileSync(path.join(root, artifact), path.join(temp, artifact));
  const run = (...args) => spawnSync(process.execPath, ['tools/build.cjs', ...args], { cwd: temp, encoding: 'utf8' });
  assert.equal(run('--check').status, 0);
  fs.appendFileSync(path.join(temp, 'src', scripts[0]), '\n// isolated assembly test\n');
  assert.notEqual(run('--check').status, 0, 'Stale deploy artifact must fail CI');
  assert.equal(run().status, 0, 'Build must regenerate artifact');
  assert.equal(run('--check').status, 0, 'Regenerated artifact must pass');
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
console.log(`PASS ${scripts.length} independent source syntax checks, deterministic assembly, and stale-artifact guard`);
