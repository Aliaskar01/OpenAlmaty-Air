import { cp, mkdir, writeFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
// An explicit allowlist prevents scripts, credentials and Git metadata from being deployed.
for (const file of ['index.html', 'css', 'js', 'assets', 'data']) {
  await cp(file, `dist/${file}`, { recursive: true });
}
const repository = process.env.GITHUB_REPOSITORY ?? '';
if (/^[\w.-]+\/[\w.-]+$/.test(repository)) {
  await writeFile('dist/js/config.js', `export const repositoryUrl = ${JSON.stringify(`https://github.com/${repository}`)};\n`);
}
await writeFile('dist/.nojekyll', '');
console.log('Built static site in dist/');
