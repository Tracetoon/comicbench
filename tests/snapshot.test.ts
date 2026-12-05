import { describe, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readSnapshot, snapshot } from '../src/snapshot.ts';

function git(cwd: string, ...args: string[]) {
  const r = Bun.spawnSync(['git', '-C', cwd, ...args], { stdout: 'pipe', stderr: 'pipe' });
  if (r.exitCode !== 0) throw new Error(r.stderr.toString());
  return r.stdout.toString().trim();
}

/** A tiny stand-in for a Tracetoon checkout: a CLI whose `comic check --help` may or may not know --file. */
function fakeTracetoon(withFile: boolean) {
  const repo = mkdtempSync(join(tmpdir(), 'cb-tt-'));
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.email', 'bench@example.com');
  git(repo, 'config', 'user.name', 'bench');
  mkdirSync(join(repo, 'src'));
  mkdirSync(join(repo, 'plugin', 'skills', 'tracetoon-draw-cartoon'), { recursive: true });
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'fake-tracetoon', private: true }));
  writeFileSync(join(repo, 'src', 'cli.ts'), `console.log(${JSON.stringify(withFile ? 'Usage: comic check [--run <id>] [--file <path>]' : 'Usage: comic check [--run <id>]')});\n`);
  writeFileSync(join(repo, 'plugin', 'skills', 'tracetoon-draw-cartoon', 'SKILL.md'), '# draw-cartoon\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', 'one');
  return repo;
}

describe('comicbench snapshot', () => {
  test('archives a plain ref with its skill and records the commit', () => {
    const repo = fakeTracetoon(true);
    const cache = mkdtempSync(join(tmpdir(), 'cb-cache-'));
    const s = snapshot({ name: 'main', ref: 'main', repo, cache });
    expect(s.reused).toBe(false);
    expect(s.commit).toBe(git(repo, 'rev-parse', 'HEAD'));
    expect(existsSync(join(cache, 'tracetoon-main', 'src', 'cli.ts'))).toBe(true);
    expect(readFileSync(join(cache, 'skills', 'main', 'SKILL.md'), 'utf8')).toBe('# draw-cartoon\n');
    expect(readSnapshot(join(cache, 'tracetoon-main'))?.ref).toBe('main');
    // The same commit again is reused; a different commit under the same name is refused.
    expect(snapshot({ name: 'main', ref: 'main', repo, cache }).reused).toBe(true);
    writeFileSync(join(repo, 'src', 'extra.ts'), 'export {};\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'two');
    expect(() => snapshot({ name: 'main', ref: 'main', repo, cache })).toThrow(/name this one differently/);
  });

  test('refuses a runtime without comic check --file and leaves nothing behind', () => {
    const repo = fakeTracetoon(false);
    const cache = mkdtempSync(join(tmpdir(), 'cb-cache-'));
    expect(() => snapshot({ name: 'old', ref: 'main', repo, cache })).toThrow(/comic check --file/);
    expect(existsSync(join(cache, 'tracetoon-old'))).toBe(false);
    expect(existsSync(join(cache, 'tracetoon-old.partial'))).toBe(false);
    expect(existsSync(join(cache, 'skills', 'old'))).toBe(false);
  });

  test('asks for exactly one of a ref or a pull request, and a plain name', () => {
    const repo = fakeTracetoon(true);
    const cache = mkdtempSync(join(tmpdir(), 'cb-cache-'));
    expect(() => snapshot({ name: 'x', repo, cache })).toThrow(/exactly one/);
    expect(() => snapshot({ name: 'x', ref: 'main', pr: 3, repo, cache })).toThrow(/exactly one/);
    expect(() => snapshot({ name: '../escape', ref: 'main', repo, cache })).toThrow(/Snapshot name/);
  });
});
