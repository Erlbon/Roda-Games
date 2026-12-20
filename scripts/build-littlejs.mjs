import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { fetchSource, outDir } from './source.mjs';

const source = fetchSource('littlejs');
const out = outDir('littlejs');

const keep = [
    'index.html', 'arcade.css', 'games.js', 'manifest.json', 'LICENSE', 'README.md', 'games', 'templates', 'images',
    // The release build is what the games load by default; the other engine builds are for debugging.
    'dist/littlejs.release.js', 'dist/box2d.wasm.js', 'dist/box2d.wasm.wasm',
];
for (const path of keep) cpSync(resolve(source.dir, path), resolve(out, path), { recursive: true });
// Pictures for the project's own web page only.
for (const path of ['images/screenshots.png', 'images/social_image.png']) rmSync(resolve(out, path), { force: true });

// Each catalogue entry is one line. Off-site entries need the network and are not all free to share.
const listFile = resolve(out, 'games.js');
const dropped = [];
const list = readFileSync(listFile, 'utf8').split('\n').filter(line => {
    const file = line.match(/^\s*\{\s*file:\s*'([^']+)'/)?.[1];
    if (!file || !(/\burl:\s*'/.test(line) || source.leaveOut.includes(file))) return true;
    dropped.push(file);
    rmSync(resolve(out, 'games', file), { force: true });
    return false;
}).join('\n');
writeFileSync(listFile, list);

const games = runInNewContext(`${list}\n;GAMES`, {});
if (games.some(g => g.url)) throw new Error('games.js still has an off-site entry');

const page = readFileSync(resolve(out, 'index.html'), 'utf8');
const labels = Object.fromEntries([...page.matchAll(/\{\s*key:\s*'(\w+)',\s*label:\s*'([^']+)'/g)].map(m => [m[1], m[2]]));
const catalogue = games.map(g => ({ name: g.name, page: `games/${g.file}`, kind: labels[g.category] ?? g.category }));
const missing = catalogue.filter(g => !existsSync(resolve(out, g.page)));
if (missing.length) throw new Error(`no page for ${missing.map(g => g.page).join(', ')}`);
writeFileSync(resolve(out, 'games.json'), JSON.stringify(catalogue, null, 2) + '\n');

writeFileSync(resolve(out, 'CREDITS.txt'), `LittleJS Arcade by Frank Force, MIT licence (see LICENSE).
${source.repo.replace(/\.git$/, '')} at ${source.commit}

The emoji font games/twemoji.ttf is Twemoji, (c) Twitter, Inc and contributors, CC BY 4.0:
https://creativecommons.org/licenses/by/4.0/

Changed by Roda-Games: entries that loaded from other sites are removed, and only the release build of the engine is included.
`);
console.log(`${catalogue.length} games, left out: ${dropped.join(', ')}`);
