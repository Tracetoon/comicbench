/**
 * Tracetoon snapshots for rounds, from plain git refs: a ref (or a pull
 * request's head) of a Tracetoon checkout is archived into
 * `.comicbench-cache/tracetoon-<name>` with its dependencies installed, its
 * draw-cartoon skill is copied to `.comicbench-cache/skills/<name>`, and
 * `snapshot.json` records which commit it is. A campaign arm then names the
 * two folders. A snapshot is never rewritten in place: rounds pin its runtime
 * hash, so a different commit needs a new name.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkRuntime } from './round.ts';

export const SNAPSHOT_FILE = 'snapshot.json';
const NAME = /^[a-z0-9][a-z0-9._-]{0,60}$/;
const SKILL = join('plugin', 'skills', 'tracetoon-draw-cartoon');

export interface SnapshotInfo {
  name: string;
  /** The ref asked for: a branch, tag or commit, or `pull/<n>/head`. */
  ref: string;
  commit: string;
  /** The Tracetoon checkout it was archived from. */
  repo: string;
  tracetoon: string;
  skill: string;
  createdAt: string;
}

function git(repo: string, args: string[]): string {
  const r = Bun.spawnSync(['git', '-C', repo, ...args], { stdout: 'pipe', stderr: 'pipe' });
  if (r.exitCode !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr.toString().trim()}`);
  return r.stdout.toString().trim();
}

function run(cwd: string, cmd: string[]): void {
  const r = Bun.spawnSync(cmd, { cwd, stdout: 'pipe', stderr: 'pipe' });
  if (r.exitCode !== 0) throw new Error(`${cmd.join(' ')} failed in ${cwd}: ${(r.stderr.toString() || r.stdout.toString()).trim().slice(-2000)}`);
}

/** The snapshot recorded in a Tracetoon folder, if it was made by `comicbench snapshot`. */
export function readSnapshot(tracetoon: string): SnapshotInfo | undefined {
  const file = join(tracetoon, SNAPSHOT_FILE);
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as SnapshotInfo) : undefined;
}

export function snapshot(opts: { name: string; ref?: string; pr?: number; repo: string; cache: string }): SnapshotInfo & { reused: boolean } {
  if (!NAME.test(opts.name)) throw new Error(`Snapshot name "${opts.name}": use lowercase letters, digits, dots, dashes and underscores.`);
  if ((opts.ref === undefined) === (opts.pr === undefined)) throw new Error('Give exactly one of --ref <ref> or --pr <number>.');
  const repo = resolve(opts.repo);
  if (!existsSync(join(repo, '.git')) && !existsSync(join(repo, 'HEAD'))) throw new Error(`${repo} is not a git checkout of Tracetoon.`);
  let ref = opts.ref!;
  let target = ref;
  if (opts.pr !== undefined) {
    if (!Number.isInteger(opts.pr) || opts.pr < 1) throw new Error('--pr takes a pull request number.');
    ref = `pull/${opts.pr}/head`;
    git(repo, ['fetch', '--quiet', 'origin', `${ref}`]);
    target = 'FETCH_HEAD';
  }
  const commit = git(repo, ['rev-parse', '--verify', '--end-of-options', `${target}^{commit}`]);
  const cache = resolve(opts.cache);
  const tracetoon = join(cache, `tracetoon-${opts.name}`);
  const skill = join(cache, 'skills', opts.name);
  const existing = existsSync(tracetoon) ? readSnapshot(tracetoon) : undefined;
  if (existsSync(tracetoon)) {
    if (existing?.commit === commit && existsSync(skill)) return { ...existing, reused: true };
    throw new Error(
      existing
        ? `${tracetoon} already holds ${existing.commit.slice(0, 7)} (${existing.ref}); rounds pin a snapshot, so name this one differently.`
        : `${tracetoon} already exists and wasn't made by comicbench snapshot; pick another name.`,
    );
  }
  if (existsSync(skill)) throw new Error(`${skill} already exists; pick another name.`);

  // Built beside its final place, then moved in, so a failed build never looks like a snapshot.
  const partial = `${tracetoon}.partial`;
  const tar = `${tracetoon}.tar`;
  rmSync(partial, { recursive: true, force: true });
  mkdirSync(partial, { recursive: true });
  try {
    git(repo, ['archive', '--format=tar', '-o', tar, commit]);
    run(partial, ['tar', '-xf', tar]);
    const pkg = JSON.parse(readFileSync(join(partial, 'package.json'), 'utf8')) as { scripts?: Record<string, string> };
    if (pkg.scripts?.['dependencies:prepare']) run(partial, ['bun', 'run', 'dependencies:prepare']);
    run(partial, ['bun', 'install', ...(existsSync(join(partial, 'bun.lock')) ? ['--frozen-lockfile'] : [])]);
    if (!existsSync(join(partial, SKILL, 'SKILL.md'))) throw new Error(`${commit.slice(0, 7)} has no ${SKILL}/SKILL.md.`);
    checkRuntime(partial);
    renameSync(partial, tracetoon);
  } catch (e) {
    rmSync(partial, { recursive: true, force: true });
    throw e;
  } finally {
    rmSync(tar, { force: true });
  }
  mkdirSync(join(cache, 'skills'), { recursive: true });
  cpSync(join(tracetoon, SKILL), skill, { recursive: true });
  const info: SnapshotInfo = { name: opts.name, ref, commit, repo, tracetoon, skill, createdAt: new Date().toISOString() };
  writeFileSync(join(tracetoon, SNAPSHOT_FILE), JSON.stringify(info, null, 2) + '\n');
  return { ...info, reused: false };
}
