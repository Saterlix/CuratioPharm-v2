import { build } from 'vite';
import { copyFile, writeFile } from 'node:fs/promises';

await build({ base: process.env.VITE_BASE_URL || '/CuratioPharm-v2/' });
// GitHub serves this document for deep links while preserving their pathname.
await copyFile('dist/index.html', 'dist/404.html');
await writeFile('dist/.nojekyll', '');
await writeFile('dist/build-info.json', JSON.stringify({
    target: 'github-pages',
    frontendRef: process.env.GITHUB_SHA || 'local',
    builtAt: new Date().toISOString(),
}));
