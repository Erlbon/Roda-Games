// Needs Emscripten (emcmake), CMake, Perl and Halibut: CI runs it in the emscripten/emsdk container.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fetchSource, outDir, root, run } from './source.mjs';
import { patchPuzzlesSource } from '../themes/puzzles/patch-puzzles.mjs';

const source = fetchSource('puzzles');
patchPuzzlesSource(source.dir);
const out = outDir('puzzles');
const build = resolve(root, 'work', 'puzzles-build');
const js = resolve(out, 'js');
const doc = resolve(out, 'doc');
mkdirSync(js);
mkdirSync(doc);

// Upstream targets older browsers than this Emscripten still builds for; WebView2 is far newer than these.
run('emcmake', ['cmake', '-S', source.dir, '-B', build, '-DCMAKE_BUILD_TYPE=Release',
    '-DMIN_FIREFOX_VERSION=79', '-DMIN_CHROME_VERSION=85']);
run('cmake', ['--build', build, '--parallel']);

// Upstream's html folder holds the text of each puzzle's page; only the puzzles the build made get one.
const names = readdirSync(build).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))
    .filter(name => existsSync(resolve(source.dir, 'html', `${name}.html`))).sort();
if (!names.length) throw new Error('the build made no puzzles');
for (const name of names)
    for (const ext of ['js', 'wasm']) copyFileSync(resolve(build, `${name}.${ext}`), resolve(js, `${name}.${ext}`));

const footer = resolve(root, 'work', 'footer.html');
writeFileSync(footer, '<p class="roda-credit">Based on <a href="https://www.chiark.greenend.org.uk/~sgtatham/puzzles/" target="_blank" rel="noopener">Portable Puzzle Collection</a> by Simon Tatham</p>\n');
run('perl', [resolve(source.dir, 'html', 'jspage.pl'), footer, ...names.map(n => resolve(source.dir, 'html', `${n}.html`))], js);

// Copy Roda-Games offline Jost font and shared theme layer.
cpSync(resolve(root, 'themes', 'fonts'), resolve(out, 'fonts'), { recursive: true });
copyFileSync(resolve(root, 'themes', 'puzzles', 'roda-theme.css'), resolve(js, 'roda-theme.css'));
copyFileSync(resolve(root, 'themes', 'puzzles', 'roda-theme.js'), resolve(js, 'roda-theme.js'));

// The pages link to ../doc/<chapter>.html#<chapter>.
run('halibut', ['--html', '-Chtml-template-fragment:%k', '-Chtml-template-filename:%k.html', resolve(source.dir, 'puzzles.but')], doc);

const catalogue = names.map(name => {
    const first = readFileSync(resolve(source.dir, 'html', `${name}.html`), 'utf8').split('\n')[0];
    return { name: first.replace(/^(?:[^:=]+(?:=[^:]+)?:)+/, '').trim(), page: `js/${name}.html`, kind: 'Puzzles' };
}).sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(resolve(out, 'games.json'), JSON.stringify(catalogue, null, 2) + '\n');

writeFileSync(resolve(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Simon Tatham's Portable Puzzle Collection</title>
<link rel="stylesheet" href="js/roda-theme.css">
<style>
  @font-face { font-family: 'Jost'; font-weight: 400; src: url('fonts/Jost-Regular.ttf') format('truetype'); }
  @font-face { font-family: 'Jost'; font-weight: 600; src: url('fonts/Jost-SemiBold.ttf') format('truetype'); }
  @font-face { font-family: 'Jost'; font-weight: 700; src: url('fonts/Jost-Bold.ttf') format('truetype'); }
  ul.grid { list-style: none; padding: 0; margin: 18px 0 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
  ul.grid a {
    display: block; padding: 11px 14px; text-align: center; font-weight: 600; letter-spacing: 0.04em;
    color: var(--rg-text); background: linear-gradient(180deg, var(--rg-raised-top) 0%, var(--rg-raised-bot) 100%);
    border: 1px solid var(--rg-line); border-top-color: var(--rg-line-hi);
    box-shadow: 0 2px 5px var(--rg-bot-sh), inset 0 1px 0 var(--rg-top-hl);
    clip-path: polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px);
  }
  ul.grid a:hover { border-color: var(--rg-accent); color: var(--rg-accent); text-decoration: none; }
</style>
<script src="js/roda-theme.js"></script>
</head>
<body>
<h1>Puzzles</h1>
<p class="roda-credit">Based on <a href="https://www.chiark.greenend.org.uk/~sgtatham/puzzles/" target="_blank" rel="noopener">Portable Puzzle Collection</a> by Simon Tatham</p>
<hr>
<ul class="grid">
${catalogue.map(g => `<li><a href="${g.page}">${g.name}</a></li>`).join('\n')}
</ul>
</body>
</html>
`);
copyFileSync(resolve(source.dir, 'LICENCE'), resolve(out, 'LICENCE'));
writeFileSync(resolve(out, 'CREDITS.txt'), `Simon Tatham's Portable Puzzle Collection, MIT licence (see LICENCE).
${source.repo} at ${source.commit}

The typeface fonts/Jost-*.ttf is Jost by Owen Earl (indestructible type*), SIL Open Font License 1.1 (see fonts/Jost-OFL.txt).

Changed by Roda-Games: added an offline Roda Deco / Tactile Light / Phosphor visual theme layer for the puzzle pages and canvas rendering.
`);
console.log(`${catalogue.length} puzzles`);
