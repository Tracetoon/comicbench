#!/usr/bin/env bun
/**
 * comicbench: score one draw-cartoon skill with one genre across frozen cases.
 *
 *   comicbench validate [cases-dir]
 *   comicbench packet <case-dir> --skill <file> [--skill <file>...] --genre <genre.md> --out <dir>
 *   comicbench score <run-dir>
 *   comicbench snapshot <name> (--ref <ref> | --pr <n>) [--tracetoon <checkout>]
 *
 * The author, drawing and judging runners come next (docs/plan.md, Phase 2).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { caseProblems, loadCases } from './cases.ts';
import { readGenre } from './genre.ts';
import { comicPacketFiles, type GenreOption } from './packet.ts';
import { RUBRIC_VERSION } from './rubric.ts';
import { judgmentProblems, report, respectRates, type ComicJudgment, type SetJudgment } from './score.ts';

function args(argv: string[]): { positional: string[]; flags: Map<string, string[]> } {
  const positional: string[] = [];
  const flags = new Map<string, string[]>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith('--')) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error(`${a} needs a value`);
      flags.set(a.slice(2), [...(flags.get(a.slice(2)) ?? []), value]);
      i++;
    } else positional.push(a);
  }
  return { positional, flags };
}

export function validate(root: string): { ok: boolean; lines: string[] } {
  const cases = loadCases(root);
  const lines: string[] = [];
  let ok = cases.length > 0;
  if (!cases.length) lines.push(`No cases under ${root}.`);
  for (const c of cases) {
    const problems = caseProblems(c.dir);
    if (problems.length) ok = false;
    lines.push(problems.length ? `${c.meta.id}: ${problems.join('; ')}` : `${c.meta.id}: ok (${c.meta.split})`);
  }
  return { ok, lines };
}

/** Writes the author packet for one frozen case; the author never sees facts.json. */
export function writePacket(
  caseDir: string,
  opts: {
    skillFiles: string[];
    genre: string;
    out: string;
    checkCommand?: string;
    /** The command that checks the gags file (round 14 on, a genre with pitches). */
    gagsCheckCommand?: string;
    /** The round's earlier comics (newest first), as production's recentComics. */
    recentComics?: Record<string, unknown>[];
    /** Pin the genre so the repeat rule doesn't refuse a round's shared genre. */
    pinGenre?: boolean;
    /** Scenes per genre id, when the Tracetoon under test has a scene library. */
    sceneOptions?: Record<string, unknown[]>;
    /** A casting suggestion, when the Tracetoon under test rotates casting. */
    castHint?: string;
    /** The personas offered, when the Tracetoon under test offers a cast for the genre. */
    castOffer?: GenreOption['castOffer'];
    /** A required diverse archetype, for a genre without a cast offer. */
    requiredCast?: GenreOption['requiredCast'];
    /** The whole option as the Tracetoon under test builds it (round 11 on); overrides the fields above. */
    option?: Partial<GenreOption>;
    /** Memes offered and the assigned style, when the Tracetoon under test has them. */
    memeOffer?: GenreOption['memeOffer'];
    assignedStyle?: string;
  },
): string[] {
  const problems = caseProblems(caseDir);
  if (problems.length) throw new Error(`${caseDir}: ${problems.join('; ')}`);
  mkdirSync(opts.out, { recursive: true });
  const out = resolve(opts.out);
  const files = comicPacketFiles({
    brief: readFileSync(join(caseDir, 'brief.md'), 'utf8'),
    description: readFileSync(join(caseDir, 'description.md'), 'utf8'),
    genres: [
      {
        ...readGenre(opts.genre),
        ...(opts.castOffer ? { archetypes: opts.castOffer.personas.map((p) => p.name), castOffer: opts.castOffer } : {}),
        ...(opts.memeOffer?.length ? { memeOffer: opts.memeOffer } : {}),
        ...(opts.assignedStyle ? { assignedStyle: opts.assignedStyle } : {}),
        ...(opts.requiredCast ? { requiredCast: opts.requiredCast } : {}),
        ...(opts.option ?? {}),
      },
    ],
    ...(opts.recentComics ? { recentComics: opts.recentComics } : {}),
    ...(opts.pinGenre ? { pinnedGenre: readGenre(opts.genre).id } : {}),
    ...(opts.sceneOptions ? { sceneOptions: opts.sceneOptions } : {}),
    ...(opts.castHint ? { castHint: opts.castHint } : {}),
    skillFiles: opts.skillFiles.map((f) => resolve(f)),
    patchPath: resolve(caseDir, 'changes.patch'),
    out: { comic: join(out, 'comic.json'), design: join(out, 'comic-design.json'), gags: join(out, 'comic-gags.json') },
    ...(opts.gagsCheckCommand ? { gagsCheckCommand: opts.gagsCheckCommand } : {}),
    // `comic check --file` (a Tracetoon release after 1.0.0-rc.45) lints outside a run;
    // the packet's own context and brief give it the repeat and anchor checks.
    checkCommand:
      opts.checkCommand ??
      `tracetoon comic check --file ${join(out, 'comic.json')} --context ${join(out, 'context.json')} --evidence ${join(out, 'brief.md')}`,
  });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(opts.out, name), text);
  return Object.keys(files).map((f) => join(opts.out, f));
}

/** Reads <run>/judgments/<case>/<sample>.json and <run>/set.json; writes <run>/report.json. */
export function scoreRun(runDir: string) {
  const dir = join(runDir, 'judgments');
  if (!existsSync(dir)) throw new Error(`No judgments in ${dir}.`);
  const judgments: ComicJudgment[] = [];
  for (const c of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()))
    for (const f of readdirSync(join(dir, c.name)).filter((n) => n.endsWith('.json'))) {
      const j = JSON.parse(readFileSync(join(dir, c.name, f), 'utf8').replace(/^\uFEFF/, '')) as ComicJudgment;
      j.case ??= c.name;
      j.sample ??= Number(f.replace(/\.json$/, ''));
      const bad = judgmentProblems(j);
      if (bad.length) throw new Error(`${c.name}/${f}: ${bad.join('; ')}`);
      judgments.push(j);
    }
  const setPath = join(runDir, 'set.json');
  const set = existsSync(setPath) ? (JSON.parse(readFileSync(setPath, 'utf8').replace(/^\uFEFF/, '')) as SetJudgment) : undefined;
  const r = { rubricVersion: RUBRIC_VERSION, ...report(judgments, set), respect: respectRates(judgments) };
  writeFileSync(join(runDir, 'report.json'), JSON.stringify(r, null, 2) + '\n');
  return r;
}

const fmt = (n: number | null) => (n === null || Number.isNaN(n) ? 'n/a' : n.toFixed(1));
const fmt2 = (n: number) => (Number.isNaN(n) ? 'n/a' : n.toFixed(2));

if (import.meta.main) {
  try {
    const [cmd, ...rest] = process.argv.slice(2);
    const { positional, flags } = args(rest);
    if (cmd === 'validate') {
      const r = validate(resolve(positional[0] ?? 'cases'));
      console.log(r.lines.join('\n'));
      process.exit(r.ok ? 0 : 1);
    } else if (cmd === 'packet') {
      const [caseDir] = positional;
      const genre = flags.get('genre')?.[0];
      const out = flags.get('out')?.[0];
      const skillFiles = flags.get('skill') ?? [];
      if (!caseDir || !genre || !out || !skillFiles.length)
        throw new Error('usage: comicbench packet <case-dir> --skill <file> --genre <genre.md> --out <dir>');
      const checkCommand = flags.get('check')?.[0];
      console.log(
        writePacket(resolve(caseDir), {
          skillFiles,
          genre,
          out: resolve(out),
          ...(checkCommand ? { checkCommand } : {}),
        }).join('\n'),
      );
    } else if (cmd === 'score') {
      if (!positional[0]) throw new Error('usage: comicbench score <run-dir>');
      const r = scoreRun(resolve(positional[0]));
      console.log(
        `Comics: ${r.comics} (scored ${r.scored}, gated ${r.gated}, unknown ${r.unknown})\n` +
          `Comic score: ${fmt(r.comicMean)} [${fmt(r.comicCI[0])}, ${fmt(r.comicCI[1])}]\n` +
          `Set score: ${fmt(r.set)}\nDiagnostic score: ${fmt(r.headline)} (rubric v${r.rubricVersion})\n` +
          `Respect: ${r.respect.failed}/${r.respect.assessed} failed, ${r.respect.unassessed} unassessed`,
      );
    } else if (cmd === 'compare') {
      const [a, b] = positional;
      if (!a || !b) throw new Error('usage: comicbench compare <round-a> <round-b>');
      const { compareRounds } = await import('./compare.ts');
      const r = compareRounds(resolve(a), resolve(b));
      const f1 = (n: number) => (Number.isNaN(n) ? 'n/a' : n.toFixed(1));
      const f2 = (n: number) => (Number.isNaN(n) ? 'n/a' : n.toFixed(2));
      const side = (s: typeof r.a) =>
        `${s.round}: ${s.comics} comics, score ${f1(s.score)}; first draft clean ${s.author.firstClean}/${s.author.comics}, tries ${f2(s.author.meanTries)}\n` +
        `  criteria ${Object.entries(s.criteria).map(([k, v]) => `${k} ${f2(v)}`).join(', ')}\n` +
        `  gate failures ${Object.entries(s.gateFails).map(([k, v]) => `${k} ${v}`).join(', ')}`;
      console.log(
        `${side(r.a)}\n${side(r.b)}\n` +
          `B - A over ${r.cases} shared cases: ${f1(r.delta.mean)} [${f1(r.delta.ci[0])}, ${f1(r.delta.ci[1])}]; B higher on ${r.delta.wins}, lower on ${r.delta.losses}, tied ${r.delta.ties}`,
      );
      if (flags.get('json')) console.log(JSON.stringify(r, null, 2));
    } else if (cmd === 'datasets' && positional[0] === 'fetch') {
      const { datasetRelease, fetchDataset } = await import('./datasets.ts');
      const d = datasetRelease(positional[1]);
      const out = flags.get('out')?.[0];
      const dir = await fetchDataset(d, out ? resolve(out) : undefined);
      console.log(`Dataset verified: ${d.id}@${d.version}\nCases: ${dir}`);
    } else if (cmd === 'run') {
      const need = (k: string) => {
        const v = flags.get(k)?.[0];
        if (!v) throw new Error(`run needs --${k} (see README: Running a round)`);
        return v;
      };
      const { runRound } = await import('./round.ts');
      const split = (flags.get('split')?.[0] ?? 'dev') as 'dev' | 'sealed' | 'all';
      const stopAfter = flags.get('stop-after')?.[0];
      if (stopAfter !== undefined && stopAfter !== 'check') throw new Error('run --stop-after accepts check');
      const result = await runRound({
        cases: resolve(need('cases')),
        split,
        skill: resolve(need('skill')),
        genre: resolve(need('genre')),
        samples: Number(flags.get('samples')?.[0] ?? 2),
        out: resolve(need('out')),
        tracetoon: resolve(need('tracetoon')),
        jobs: Number(flags.get('jobs')?.[0] ?? 3),
        ...(flags.get('model')?.[0] ? { model: flags.get('model')![0]! } : {}),
        ...(flags.get('only')?.[0] ? { only: flags.get('only')![0]!.split(',') } : {}),
        ...(flags.get('author')?.[0] ? { author: flags.get('author')![0] as 'sandbox' | 'inline' } : {}),
        ...(stopAfter ? { stopAfter } : {}),
        ...(flags.get('draw-jobs')?.[0] ? { drawJobs: Number(flags.get('draw-jobs')![0]) } : {}),
      });
      const errors = result.states.filter((s) => s.status === 'error').length;
      if (result.stage === 'check') {
        const checked = result.states.filter((s) => s.status === 'checked').length;
        console.log(`Round ${result.name}: ${checked}/${result.states.length} scripts checked, ${errors} errors\nCheckpoint: ${join(result.out, 'script-report.json')}`);
      } else {
        const r = result.report;
        console.log(
          `Round ${result.name}: ${r.comics} judged comics (gated ${r.gated}, unknown ${r.unknown}), ${errors} errors\n` +
            `Comic score: ${fmt(r.comicMean)} [${fmt(r.comicCI[0])}, ${fmt(r.comicCI[1])}]\n` +
            `Set score: ${fmt(r.set)}\nHeadline: ${fmt(r.headline)} (rubric v${r.rubricVersion})`,
        );
      }
    } else if (cmd === 'reliability') {
      const round = positional[0];
      const tracetoon = flags.get('tracetoon')?.[0];
      const model2 = flags.get('model-2')?.[0];
      if (!round || !tracetoon || !model2) throw new Error('usage: comicbench reliability <round> --tracetoon <dir> --model-2 <model> [--share 0.3] [--repeat-share 0.1]');
      const { runReliability } = await import('./reliability.ts');
      const r = await runReliability({
        round: resolve(round),
        tracetoon: resolve(tracetoon),
        model2,
        share: Number(flags.get('share')?.[0] ?? 0.3),
        repeatShare: Number(flags.get('repeat-share')?.[0] ?? 0.1),
        jobs: Number(flags.get('jobs')?.[0] ?? 3),
      });
      const line = (name: string, a: typeof r.secondJudge) =>
        `${name} (${a.pairs} comics): ` + Object.entries(a.criteria).map(([k, v]) => `${k} α=${fmt2(v.alpha)}`).join(', ');
      console.log(`${line(`second judge ${r.model2}`, r.secondJudge)}\n${line('same judge again', r.repeat)}${r.errors.length ? `\nerrors: ${r.errors.length}` : ''}`);
    } else if (cmd === 'calibrate') {
      const round = positional[0];
      const tracetoon = flags.get('tracetoon')?.[0];
      if (!round || !tracetoon) throw new Error('usage: comicbench calibrate <round> --tracetoon <dir> [--cases 5] [--pairwise true]');
      const cal = await import('./calibrate.ts');
      const model = flags.get('model')?.[0];
      const out = flags.get('out')?.[0];
      if (flags.get('craft')?.[0] === 'true') {
        if (!out) throw new Error('Craft calibration needs --out to keep the reference round intact.');
        const { runCraftCalibration } = await import('./calibrate-craft.ts');
        const r = await runCraftCalibration({ reference: resolve(round), out: resolve(out), tracetoon: resolve(tracetoon), model });
        for (const fixture of r.results) {
          const misses = Object.entries(fixture.verdicts).flatMap(([name, pass]) => pass ? [] : [name]);
          console.log(`${fixture.id}: ${misses.length ? misses.join(', ') : 'matched'}`);
        }
        if (!r.passed) process.exitCode = 1;
      } else if (flags.get('respect')?.[0] === 'true') {
        const r = await cal.runRespectCalibration({
          out: resolve(out ?? round), tracetoon: resolve(tracetoon), model, model2: flags.get('model-2')?.[0],
        });
        console.log(`Respect calibration: ${r.results.filter((row) => row.hit).length}/${r.results.length} matched${r.passed ? '' : ' (UNCALIBRATED)'}`);
      } else if (flags.get('pairwise')?.[0] === 'true') {
        const only = flags.get('only')?.[0] as keyof typeof cal.PAIRWISE_TARGETS | undefined;
        const r = await cal.runPairwiseCalibration({ round: resolve(round), tracetoon: resolve(tracetoon), jobs: Number(flags.get('jobs')?.[0] ?? 3), model, only, out: out ? resolve(out) : undefined });
        console.log(Object.entries(r.controls).map(([k, v]) => `${k}: the original won ${v.won}/${v.of} on ${v.target}${v.pass ? '' : ' (UNCALIBRATED)'}`).join('\n'));
      } else {
        const r = await cal.runCalibration({ round: resolve(round), tracetoon: resolve(tracetoon), cases: Number(flags.get('cases')?.[0] ?? 5), jobs: Number(flags.get('jobs')?.[0] ?? 3) });
        console.log(Object.entries(r.controls).map(([k, v]) => `${k}: ${v.hits}/${v.of} noticed (${v.expect})${v.pass ? '' : ' (UNCALIBRATED)'}`).join('\n'));
      }
    } else if (cmd === 'anchors') {
      const [sub, target] = positional;
      const tracetoon = flags.get('tracetoon')?.[0];
      if (!target || !tracetoon || (sub !== 'freeze' && sub !== 'check')) throw new Error('usage: comicbench anchors freeze <round> --tracetoon <dir> [--out anchors] | anchors check <anchors-dir> --tracetoon <dir> --label <name>');
      const cal = await import('./calibrate.ts');
      if (sub === 'freeze') {
        const r = await cal.freezeAnchors({ round: resolve(target), tracetoon: resolve(tracetoon), out: resolve(flags.get('out')?.[0] ?? 'anchors') });
        console.log(r.items.map((i) => `${i.id}: ${i.runs} runs`).join('\n'));
      } else {
        const label = flags.get('label')?.[0];
        if (!label) throw new Error('anchors check needs --label');
        const r = await cal.checkAnchors({ dir: resolve(target), tracetoon: resolve(tracetoon), label });
        console.log(Object.entries(r.drift).map(([k, v]) => `${k}: ${fmt2(v.mean)}${v.flagged ? ' DRIFT' : ''}`).join('\n'));
      }
    } else if (cmd === 'arena') {
      const [a, b] = positional;
      const pairing = flags.get('pairing')?.[0];
      if (!a || !b || (pairing !== undefined && pairing !== 'matched')) {
        throw new Error('usage: comicbench arena <round-a> <round-b> [--out <dir>] [--model <model>] [--model-2 <model>] [--share-2 0.3] [--only a,b] [--pairing matched]');
      }
      const { runArena, ARENA_CRITERIA } = await import('./arena.ts');
      const m2 = flags.get('model-2')?.[0];
      const { out, report } = await runArena({
        a: resolve(a),
        b: resolve(b),
        ...(flags.get('model')?.[0] ? { model: flags.get('model')![0]! } : {}),
        ...(flags.get('out')?.[0] ? { out: resolve(flags.get('out')![0]!) } : {}),
        ...(m2 ? { model2: m2, share2: Number(flags.get('share-2')?.[0] ?? 0.3) } : {}),
        ...(flags.get('only')?.[0] ? { only: flags.get('only')![0]!.split(',') } : {}),
        ...(pairing ? { pairing } : {}),
        jobs: Number(flags.get('jobs')?.[0] ?? 3),
      });
      console.log(`${report.b} vs ${report.a}: ${report.pairs}/${report.plannedPairs} pairs judged (win rate of ${report.b}; ties count half):`);
      for (const c of ARENA_CRITERIA) {
        const r = report.criteria[c.id]!;
        console.log(`  ${c.id}: ${(100 * r.winRate).toFixed(0)}% [${(100 * r.ci[0]).toFixed(0)}, ${(100 * r.ci[1]).toFixed(0)}]  (${r.wins} won, ${r.losses} lost, ${r.ties} tied, ${r.flips} flipped with order)`);
      }
      const raw = report.rawOverall!;
      console.log(`  raw overall: ${(100 * raw.winRate).toFixed(0)}% over ${raw.pairs} pairs`);
      const gate = report.respect;
      console.log(`  respect: ${gate.aForfeits} A forfeits, ${gate.bForfeits} B forfeits, ${gate.doubleForfeits} double forfeits, ${gate.incomplete} incomplete pairs`);
      if (report.secondJudge) console.log(`  second judge ${report.secondJudge.model}: kappa ${Object.entries(report.secondJudge.kappa).map(([k, v]) => `${k} ${fmt2(v as number)}`).join(', ')}`);
      if (report.errors.length) console.log(`  errors: ${report.errors.length}`);
      console.log(`Arena: ${join(out, 'arena.json')}`);
    } else if (cmd === 'script-audit') {
      const [a, b] = positional;
      const out = flags.get('out')?.[0];
      const jobs = Number(flags.get('jobs')?.[0] ?? 3);
      if (!a || !b || !out || !Number.isInteger(jobs) || jobs < 1) {
        throw new Error('usage: comicbench script-audit <round-a> <round-b> --out <dir> [--jobs 3]');
      }
      const { runScriptAudit } = await import('./script-audit.ts');
      const audit = await runScriptAudit({ a: resolve(a), b: resolve(b), out: resolve(out), jobs });
      const completed = audit.results.filter((r) => !('error' in r)).length;
      console.log(`Audited ${completed}/${audit.results.length} script pairs. Results: ${join(resolve(out), 'script-audit.json')}`);
    } else if (cmd === 'checklist') {
      const round = positional[0];
      if (!round) throw new Error('usage: comicbench checklist <round> [--jobs 3]');
      const { REPRESENTATION_ITEMS, runChecklist } = await import('./checklist.ts');
      const s = await runChecklist({ round: resolve(round), jobs: Number(flags.get('jobs')?.[0] ?? 3) });
      const pct = (x: number) => `${(100 * x).toFixed(0)}%`;
      console.log(
        `${s.round}: ${s.comics} comics; office-like ${pct(s.officeLike)}, deadpan ${pct(s.deadpan)}, image carries joke ${pct(s.imageCarriesJoke)}; medium index ${fmt2(s.mediumIndex)} of 6\n` +
          `  medium: ${Object.entries(s.medium).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}\n` +
          `  settings: ${Object.entries(s.settings).map(([k, v]) => `${k} ${v}`).join(', ')} (entropy ${fmt2(s.settingEntropy)})\n` +
          `  punchlines: ${Object.entries(s.punchlines).map(([k, v]) => `${k} ${v}`).join(', ')}${s.errors.length ? `\n  errors: ${s.errors.length}` : ''}`,
      );
      for (const { id, label } of REPRESENTATION_ITEMS) {
        const authored = s.representation.authored[id]!;
        const published = s.representation.published[id]!;
        console.log(`  ${label}: ${authored.observed}/${authored.assessed} in script, ${published.observed}/${published.assessed} on page`);
      }
      for (const window of s.representation.windows) {
        console.log(`  Comics ${window.from}–${window.to}: ${window.observed}/${window.assessed} with evidenced LGBTQ+ representation${window.gap ? ' (review guidance)' : ''}`);
      }
      const { spaceConflict, roleRead, backgrounds } = s.diagnostics;
      const coverage = (value: { observed: number; assessed: number }) => `${value.observed}/${value.assessed}`;
      console.log(`  Space conflict: ${coverage(spaceConflict.considered)} considered, ${coverage(spaceConflict.selected)} selected, ${coverage(spaceConflict.scripted)} scripts, ${coverage(spaceConflict.rendered)} pages`);
      console.log(`  Recognizable roles: ${coverage(roleRead)} assessed, ${roleRead.intended} intended`);
      console.log(`  Explicit backgrounds: ${backgrounds.comicsWithBackground}/${backgrounds.assessed} scripts`);
      if (s.places.assessed) console.log(`  Places: ${s.places.distinctLooks} distinct over ${s.places.assessed}, largest ${pct(s.places.topShare ?? NaN)} ("${s.places.topLook}")`);
      console.log(`  Render look: ${Object.entries(s.renderLooks).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ') || 'n/a'}`);
      console.log(`  Nemesis on page: ${coverage(s.castRoles.nemesisOnPage)}; party member lands the punchline: ${coverage(s.castRoles.partyPunchline)}`);
      if (s.memes.offered || s.memes.onPage.observed) console.log(`  Memes: ${s.memes.offered} offered, ${s.memes.scripted} scripted (${s.memes.outsideOffer} outside the offer, ${s.memes.repeats} repeats), ${coverage(s.memes.onPage)} on the page`);
      console.log(`  Backgrounds by panel focus: ${coverage(s.backgroundFocus)}`);
      const L = s.leads;
      console.log(`  Main character: ${coverage(L.mainCharacter)} with a clear lead; assigned lead is the protagonist ${coverage(L.leadMatches)}; lead in at least half the panels ${L.leadPanelShare.atLeastHalf}/${L.leadPanelShare.comics}; axes ${Object.entries(L.axes).map(([k, v]) => `${k} ${v}`).join(', ') || 'n/a'}`);
      if (s.isekai) console.log(`  Isekai cast: ${s.isekai.comics} comics; archetype reads ${s.isekai.archetypeRead.observed}/${s.isekai.archetypeRead.assessed} on-page characters; cast distinct ${coverage(s.isekai.castDistinct)}; place on page ${coverage(s.isekai.placeOnPage)}; ${s.isekai.distinctArchetypes} distinct archetypes over ${s.isekai.onPage} on the page; presets ${Object.entries(s.isekai.presets).map(([k, v]) => `${k} ${v}`).join(', ')}`);
      if (s.promptLint.comics) console.log(`  Prompt lint: ${s.promptLint.withHits}/${s.promptLint.comics} prompts with an open choice${s.promptLint.hits.length ? `: ${s.promptLint.hits.slice(0, 3).join(' | ')}` : ''}`);
      if (s.misread.reviewed) console.log(`  Misread review: ${s.misread.reviewed} reviewed, ${s.misread.redrawn} redrawn (${s.misread.redraws} redraws), ${s.misread.gated} gated`);
      console.log(`  Genre cast: ${coverage(s.genreCast.offGenre)} comics with an off-genre character, ${coverage(s.genreCast.stylingTells)} with a styling tell; required archetype on the page ${coverage(s.genreCast.requiredOnPage)} of ${s.genreCast.required}`);
      for (const c of s.genreCast.offGenreCharacters.slice(0, 12)) console.log(`    off-genre: ${c}`);
      if (s.cast) console.log(`  Cast offers: ${s.cast.withPersonas}/${s.cast.comics} scripts list personas, ${s.cast.distinctUsed} distinct used, largest ${pct(s.cast.topShare ?? NaN)}, ${s.cast.outsideOffer} outside the offer; side-only ${s.cast.sideOnlyKept}/${s.cast.sideOnly} kept to side characters`);
    } else if (cmd === 'snapshot') {
      const name = positional[0];
      const ref = flags.get('ref')?.[0];
      const pr = flags.get('pr')?.[0];
      if (!name || (!ref && !pr))
        throw new Error('usage: comicbench snapshot <name> (--ref <branch|tag|commit> | --pr <number>) [--tracetoon <checkout>] [--cache .comicbench-cache]');
      const { snapshot } = await import('./snapshot.ts');
      const s = snapshot({
        name,
        ...(ref ? { ref } : {}),
        ...(pr ? { pr: Number(pr) } : {}),
        repo: flags.get('tracetoon')?.[0] ?? process.env.COMICBENCH_TRACETOON ?? resolve('..', 'tracetoon'),
        cache: flags.get('cache')?.[0] ?? '.comicbench-cache',
      });
      console.log(`${s.reused ? 'Already built' : 'Built'} ${s.name}: ${s.ref} at ${s.commit.slice(0, 12)}`);
      console.log(`  campaign arm: "tracetoon": "${s.tracetoon}", "skill": "${s.skill}"`);
    } else if (cmd === 'campaign') {
      const specFile = positional[0];
      if (!specFile) throw new Error('usage: comicbench campaign <spec.json> [--slots 24] [--judge-slots 12] [--draw-slots 24] [--canary 3] [--keep-awake off]');
      const { runCampaign } = await import('./campaign.ts');
      const r = await runCampaign({
        spec: JSON.parse(readFileSync(resolve(specFile), 'utf8').replace(/^\uFEFF/, '')),
        ...(flags.get('slots')?.[0] ? { slots: Number(flags.get('slots')![0]) } : {}),
        ...(flags.get('judge-slots')?.[0] ? { judgeSlots: Number(flags.get('judge-slots')![0]) } : {}),
        ...(flags.get('draw-slots')?.[0] ? { drawSlots: Number(flags.get('draw-slots')![0]) } : {}),
        ...(flags.get('canary')?.[0] ? { canary: Number(flags.get('canary')![0]) } : {}),
        ...(flags.get('keep-awake')?.[0] === 'off' ? { keepAwake: false } : {}),
      });
      if (r.stopped || r.errors.length) process.exitCode = 1;
    } else if (cmd === 'review') {
      const round = positional[0];
      if (!round) throw new Error('usage: comicbench review <round> [<round>...] [--arena <arena-dir>...] [--script-audit <dir>...] [--tracetoon <dir>] [--out <dir>]');
      const { buildReview } = await import('./review.ts');
      const compare = flags.get('compare')?.[0];
      const tracetoon = flags.get('tracetoon')?.[0];
      const out = buildReview({
        round: resolve(round),
        ...(compare ? { compare: resolve(compare) } : {}),
        rounds: positional.slice(1).map((r) => resolve(r)),
        arenas: (flags.get('arena') ?? []).map((a) => resolve(a)),
        scriptAudits: (flags.get('script-audit') ?? []).map((a) => resolve(a)),
        ...(tracetoon ? { tracetoon: resolve(tracetoon) } : {}),
        out: resolve(flags.get('out')?.[0] ?? join(round, 'review')),
      });
      console.log(`Review page: ${join(out, 'index.html')}`);
    } else {
      console.error('usage: comicbench <validate|packet|score|run|campaign|script-audit|compare|arena|checklist|reliability|calibrate|anchors|review|datasets fetch> ...');
      process.exit(2);
    }
  } catch (e) {
    console.error(`comicbench: ${(e as Error).message}`);
    process.exit(1);
  }
}
