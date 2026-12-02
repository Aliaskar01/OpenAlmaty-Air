import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

let failed = false;
let count = 0;
async function check(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) { await check(path); continue; }
    if (!/\.(?:js|mjs)$/.test(path)) continue;
    count++;
    const syntax = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
    const source = await readFile(path, 'utf8');
    const issues = [];
    if (syntax.status !== 0) issues.push(syntax.stderr || 'Syntax check failed');
    if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(source)) issues.push('Dynamic code execution');
    if (/\.innerHTML\s*=/.test(source)) issues.push('Use safe DOM text instead of innerHTML');
    if (/[\t ]+$/m.test(source)) issues.push('Trailing whitespace');
    if (!source.endsWith('\n')) issues.push('Missing final newline');
    if (issues.length) { failed = true; console.error(`${path}: ${issues.join('; ')}`); }
  }
}
for (const directory of ['js', 'scripts', 'tests']) await check(directory);
if (failed) process.exitCode = 1;
else console.log(`Syntax and lightweight safety/style lint passed: ${count} JavaScript files.`);
