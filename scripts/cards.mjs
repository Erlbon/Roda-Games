// Takes each game's card picture, for Roda's Games room: cards/<page name>.jpg in every package folder given.
// Usage: node scripts/cards.mjs out/littlejs out/puzzles
// CHROME names the browser and CHROME_USER_DATA_DIR its profile folder, when the defaults will not do.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve, sep } from 'node:path';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };

let folder;
const server = createServer((req, res) => {
    const file = resolve(folder, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(folder + sep) || !existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const profile = process.env.CHROME_USER_DATA_DIR ?? mkdtempSync(join(tmpdir(), 'cards-'));
const program = process.env.CHROME ?? (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome');
const chrome = spawn(program, ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--remote-debugging-port=0',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--mute-audio', 'about:blank']);
const portFile = join(profile, 'DevToolsActivePort');
for (let i = 0; !existsSync(portFile); i++) {
    if (i > 150) throw new Error('Chrome did not start');
    await sleep(200);
}
await sleep(500);
const [port] = readFileSync(portFile, 'utf8').split('\n');
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => socket.addEventListener('open', r));
let last = 0;
const waiting = new Map();
socket.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
});
const send = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++last, m => m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result));
    socket.send(JSON.stringify({ id: last, method, params }));
});
const run = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;

const width = 960, height = 720;
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

for (const given of process.argv.slice(2)) {
    folder = resolve(given);
    const cards = join(folder, 'cards');
    mkdirSync(cards, { recursive: true });
    const games = JSON.parse(readFileSync(join(folder, 'games.json'), 'utf8'));
    for (const game of games) {
        // the games library is dark in every one of Roda's themes, so the cards are too
        await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${game.page}?theme=dark` });
        await sleep(2000);
        const started = await run(`(() => {
            const b = [...document.querySelectorAll('button')].find(b => /^\\W*(play|start)\\b/i.test(b.textContent) && b.offsetParent);
            b?.click();
            return !!b;
        })()`);
        if (started) await sleep(800);
        // a puzzle is one canvas on a page of text: the card shows the canvas alone
        const board = game.kind === 'Puzzles' ? await run(`(() => {
            const r = document.querySelector('canvas')?.getBoundingClientRect();
            return r && { x: r.x, y: r.y, width: r.width, height: r.height };
        })()`) : null;
        const clip = board ?? { x: 0, y: 0, width, height };
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true, clip: { ...clip, scale: 480 / clip.width } });
        writeFileSync(join(cards, `${basename(game.page, '.html')}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    console.log(`${given}: ${games.length} cards`);
}
socket.close();
chrome.kill();
server.close();
