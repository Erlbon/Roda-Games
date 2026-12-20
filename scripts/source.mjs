import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '..');

export const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, stdio: 'inherit' });

/** Fetches the pinned commit of one entry in sources.json into work/<name> and returns that entry. */
export function fetchSource(name) {
    const entry = JSON.parse(readFileSync(resolve(root, 'sources.json'), 'utf8'))[name];
    const dir = resolve(root, 'work', name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    run('git', ['init', '-q'], dir);
    run('git', ['fetch', '-q', '--depth', '1', entry.repo, entry.commit], dir);
    run('git', ['checkout', '-q', 'FETCH_HEAD'], dir);
    return { ...entry, dir };
}

/** An empty out/<name> folder. */
export function outDir(name) {
    const dir = resolve(root, 'out', name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    return dir;
}
