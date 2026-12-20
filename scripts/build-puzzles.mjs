// Needs Emscripten (emcmake), CMake, Perl and Halibut: CI runs it in the emscripten/emsdk container.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fetchSource, outDir, root, run } from './source.mjs';

const source = fetchSource('puzzles');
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
writeFileSync(footer, "<p align=\"center\"><small>From Simon Tatham's Portable Puzzle Collection, MIT licence.</small></p>\n");
run('perl', [resolve(source.dir, 'html', 'jspage.pl'), footer, ...names.map(n => resolve(source.dir, 'html', `${n}.html`))], js);

// The pages link to ../doc/<chapter>.html#<chapter>.
run('halibut', ['--html', '-Chtml-template-fragment:%k', '-Chtml-template-filename:%k.html', resolve(source.dir, 'puzzles.but')], doc);

const catalogue = names.map(name => {
    const first = readFileSync(resolve(source.dir, 'html', `${name}.html`), 'utf8').split('\n')[0];
    return { name: first.replace(/^(?:[^:=]+(?:=[^:]+)?:)+/, '').trim(), page: `js/${name}.html`, kind: 'Puzzles' };
}).sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(resolve(out, 'games.json'), JSON.stringify(catalogue, null, 2) + '\n');

writeFileSync(resolve(out, 'index.html'), `<!DOCTYPE html>
<meta charset="utf-8">
<title>Simon Tatham's Portable Puzzle Collection</title>
<h1>Puzzles</h1>
<ul>
${catalogue.map(g => `<li><a href="${g.page}">${g.name}</a></li>`).join('\n')}
</ul>
`);
copyFileSync(resolve(source.dir, 'LICENCE'), resolve(out, 'LICENCE'));
writeFileSync(resolve(out, 'CREDITS.txt'), `Simon Tatham's Portable Puzzle Collection, MIT licence (see LICENCE).
${source.repo} at ${source.commit}
`);
console.log(`${catalogue.length} puzzles`);
