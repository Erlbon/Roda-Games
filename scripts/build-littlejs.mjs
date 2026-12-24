import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { fetchSource, outDir, root } from './source.mjs';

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

// Each catalogue entry is one line. Off-site entries need the network and are not all free to share; 'construction' is
// upstream's own mark for unfinished games; leaveOut names the ones that copy a famous game.
const listFile = resolve(out, 'games.js');
const dropped = [];
const list = readFileSync(listFile, 'utf8').split('\n').filter(line => {
    const file = line.match(/^\s*\{\s*file:\s*'([^']+)'/)?.[1];
    if (!file || !(/\burl:\s*'/.test(line) || /\bcategory:\s*'construction'/.test(line) || source.leaveOut.includes(file))) return true;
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

// Apply Roda-Games theme layer (Jost OFL font + 3 Roda Deco looks: Deco / Metal Light / Phosphor).
cpSync(resolve(root, 'themes', 'fonts'), resolve(out, 'fonts'), { recursive: true });
cpSync(resolve(root, 'themes', 'littlejs', 'textures'), resolve(out, 'textures'), { recursive: true });
cpSync(resolve(root, 'themes', 'littlejs', 'roda-theme.css'), resolve(out, 'templates', 'roda-theme.css'));
cpSync(resolve(root, 'themes', 'littlejs', 'roda-theme.js'), resolve(out, 'templates', 'roda-theme.js'));
cpSync(resolve(root, 'themes', 'littlejs', 'roda-materials.js'), resolve(out, 'templates', 'roda-materials.js'));
cpSync(resolve(root, 'themes', 'littlejs', 'roda-launcher.css'), resolve(out, 'roda-launcher.css'));

// Theme the launcher index.html with Jost and Roda Deco tokens.
const indexPath = resolve(out, 'index.html');
let indexHtml = readFileSync(indexPath, 'utf8');
indexHtml = indexHtml.replace(
    '<link rel="stylesheet" href="arcade.css">',
    '<link rel="stylesheet" href="arcade.css">\n<link rel="stylesheet" href="roda-launcher.css">'
);
writeFileSync(indexPath, indexHtml);

const loaderPath = resolve(out, 'templates', 'engineLoader.js');
let loader = readFileSync(loaderPath, 'utf8');
const loaderInject = `
    // Roda-Games shared theme layer.
    document.write('<link rel="stylesheet" href="../templates/roda-theme.css">');
    document.write('<script src="../templates/roda-theme.js"><\\/script>');
    document.write('<script src="../templates/roda-materials.js"><\\/script>');
`;
loader = loader.replace(/\}\s*$/, `${loaderInject}}\n`);
writeFileSync(loaderPath, loader);

// Make shared screen shake honour reduced motion.
const fxPath = resolve(out, 'templates', 'gameFx.js');
let fx = readFileSync(fxPath, 'utf8');
fx = fx.replace(
    'if (!(amount > 0) || !(duration > 0)) return;',
    'if (!(amount > 0) || !(duration > 0)) return;\n    if (window.RodaTheme && RodaTheme.reducedMotion()) return;'
);
writeFileSync(fxPath, fx);

// Per-game graphics: patches/<page>.mjs rewrites games/<page>.html, patches/cards.mjs the shared card deck.
const tools = {
    swap(text, from, to) {
        if (!text.includes(from)) throw new Error(`marker not found: ${from.slice(0, 80)}`);
        return text.replace(from, () => to);
    },
    /** Replaces from the start marker up to, not including, the end marker. */
    between(text, start, end, to) {
        const i = text.indexOf(start), j = text.indexOf(end, i + start.length);
        if (i < 0 || j < 0) throw new Error(`markers not found: ${start.slice(0, 80)} ... ${end.slice(0, 80)}`);
        return text.slice(0, i) + to + text.slice(j);
    },
};
const patches = resolve(root, 'themes', 'littlejs', 'patches');
for (const name of readdirSync(patches).sort()) {
    const page = name.replace(/\.mjs$/, '');
    const file = resolve(out, page === 'cards' ? 'templates/cards.js' : `games/${page}.html`);
    const { default: patch } = await import(pathToFileURL(resolve(patches, name)));
    try {
        writeFileSync(file, patch(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), tools));
    } catch (e) {
        throw new Error(`${name}: ${e.message}`);
    }
}

writeFileSync(resolve(out, 'CREDITS.txt'), `LittleJS Arcade by Frank Force, MIT licence (see LICENSE).
${source.repo.replace(/\.git$/, '')} at ${source.commit}

The emoji font games/twemoji.ttf is Twemoji, (c) Twitter, Inc and contributors, CC BY 4.0:
https://creativecommons.org/licenses/by/4.0/

The typeface fonts/Jost-*.ttf is Jost by Owen Earl (indestructible type*), SIL Open Font License 1.1 (see fonts/Jost-OFL.txt).

The wood pictures textures/dark-walnut.jpg and textures/light-maple.jpg come from Erlbon/East-Delta, where scripts/wood.py draws them. No photograph is used.

Changed by Roda-Games: unfinished games, games that copy a famous one and entries that loaded from other sites are removed, only the release build of the engine is included, and a Roda Deco / Metal Light / Phosphor visual theme layer is applied.
`);
console.log(`${catalogue.length} games, left out: ${dropped.join(', ')}`);
