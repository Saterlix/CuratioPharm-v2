import { build } from 'vite';
import { copyFile, writeFile, readFile } from 'node:fs/promises';

await build({ base: process.env.VITE_BASE_URL || '/CuratioPharm-v2/' });
// The frontend-only Pages copy does not need the Telegram Mini App SDK.
// Keep third-party availability out of its startup path.
const html = (await readFile('dist/index.html', 'utf8')).replace(/\s*<script src="https:\/\/telegram\.org\/js\/telegram-web-app\.js" async><\/script>/, '');
await writeFile('dist/index.html', html);
// GitHub serves this document for deep links while preserving their pathname.
await copyFile('dist/index.html', 'dist/404.html');
await writeFile('dist/.nojekyll', '');
await writeFile('dist/build-info.json', JSON.stringify({
    target: 'github-pages',
    frontendRef: process.env.GITHUB_SHA || 'local',
    builtAt: new Date().toISOString(),
}));
