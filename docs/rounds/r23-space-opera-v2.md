# Round 23: space opera v2 (era-matched cinematic styles)

**Date:** 2026-12-02
**Follows:** `docs/rounds/r22-space-opera.md`
**Scored with:** rubric per-comic judges, the set judge and seven arenas (Codex, both orders), every call pinned to `gpt-6.2-sol` (round 22's model). A first run on Codex's new default model is kept as a replicate (below).

## The question

Round 22 found the rebuilt space opera (Tracetoon #249) level with the old one overall but behind on humor and visuals. A review of its 40 comics found 9 causes. Tracetoon #250 ("Space opera v2") fixes them:

- The art style now follows the lead's era. There are three new presets: `space-cinematic` (modern film and TV), `space-classic` (1970s–80s practical-effects film) and `space-anime`. All three draw realistic proportions and faces "never cartoon exaggeration", as asked. The `space-opera` preset is retuned the same way.
- The PR's words go large on physical things (hull stencils, crate labels, door signs) instead of on consoles.
- Settings that read as offices are gone.
- Each low-read archetype gets a drawable tell.
- More aliens carry tech and piloting jobs.
- Androids get their own body base, and every presentation is one decided body.
- Memes are offered weighted by priority and fit to the cast; staple topics are narrowed; Tracetoon's PR footer no longer matches them.

Does v2 beat #249's package, and do the era styles help?

| Arm | Tracetoon | Genre | Skill |
| --- | --- | --- | --- |
| `r23-so-v2` | #250 (`bench/r23`: space-opera-v2 + `comic check --file`) | v2 package (styles by the lead's era) | #250's |
| `r23-so-v2-free` | same | v2 package without `style_by_era` or the realism note (the author picks the style, as in round 22) | #250's |
| `r23-so-package` | #249 (`bench/r22`) | #249's package: round 22's `r22-so-package` arm, redrawn today as a control | #249's |

References: `r22-so-package` and `r22-release` from round 22. 20 dev PRs × 2 comics per arm.

## First, a model confound (and a fix)

The first run of this round used `gpt-5.6-terra` for every author, judge and arena call. Round 22 used `gpt-6.2-sol`. Codex 0.173.0 moved its default model, and campaigns run on "codex default" with the user config ignored, so both manifests read "codex default" and nothing flagged the change. (Tracetoon's drawing call reads the user's Codex config, so pages were drawn by the same model, `gpt-6.1-sol`, in both rounds.)

That run said v2 beat round 22's package 80% overall (visual 64%, medium 88%). With the model pinned back, the same comparison is 37%. **Never compare rounds drawn on different author or judge models.** `3a45e8c` adds a campaign `model` that reaches every author, judge, checklist and arena call. The canary now logs the model Codex reports and fails the run on a mismatch. The terra run is kept in `results/r23-terra-run/` as a replicate of the style comparison under another judge.

## Results (all `gpt-6.2-sol`)

### The control: no drift since round 22

Round 22's package redrawn today, against itself in round 22: overall **48%** [36, 59], funnier 52%, about this PR 46%, medium 56%, visual 59%, veteran appeal 43%. Today's runtime (Codex 0.173.0, this checkout) draws round 22's arm as well as round 22 did, so the arenas below measure v2.

### Arenas (the second arm's win rate, 95% case-bootstrap CI, wins–losses–ties)

| | v2 vs control (#249 today) | v2-free vs control | v2 vs v2-free (era styles) | v2 vs round 22 package | v2 vs release (r22) |
| --- | --- | --- | --- | --- | --- |
| Overall | **39%** [26, 51] 19–37–24 | **36%** [22, 51] 20–42–18 | 53% [41, 66] 25–20–35 | 37% [26, 49] | 40% [30, 50] |
| Funnier | 39% [28, 50] | 44% [34, 55] | 41% [31, 52] | 36% [25, 49] | 33% [21, 44] |
| About this PR | 56% [43, 68] | 39% [25, 53] | 57% [46, 68] | 49% [36, 63] | 61% [51, 71] |
| Medium | **27%** [18, 36] 16–53–11 | 45% [32, 57] | 38% [26, 50] | 36% [22, 50] | 34% [24, 46] |
| Visual | **16%** [8, 26] 5–60–15 | **26%** [16, 37] 12–50–18 | **32%** [22, 44] 15–44–21 | 16% [8, 26] | 23% [13, 33] |
| Veteran appeal | 51% [41, 61] | 48% [36, 61] | 50% [39, 61] | 39% [26, 53] | 41% [30, 53] |

### Per-comic rubric (0–100) and set variety

| | v2 | v2-free | control | r22 package | r22 release |
| --- | --- | --- | --- | --- | --- |
| Comic mean | 73.6 [68.2, 77.6] | 74.2 [69.8, 77.4] | 75.8 [71.1, 79.5] | 76.0 [70.6, 79.5] | 77.8 |
| Set (variety) | 60 | 42.5 | 50 | 60 | 50 |
| Headline | 70.9 | 67.8 | 70.7 | 72.8 | 72.2 |
| Humor / clarity / art style | 3.62 / 3.77 / **3.90** | 3.82 / 3.85 / 4.31 | 3.92 / 4.05 / 4.38 | 3.92 / 3.92 / 4.49 | 4.00 / 3.90 / 4.59 |
| Relevance / fidelity / genre | 4.31 / 4.21 / 4.46 | 4.13 / 4.05 / 4.38 | 4.21 / 4.05 / 4.28 | 4.13 / 4.15 / 4.46 | 4.13 / 4.21 / 4.69 |

### Checklist measures

| | v2 | v2-free | control | r22 package |
| --- | --- | --- | --- | --- |
| Office-like interiors | **8%** | 13% | 23% | 20% |
| Prompts with an open choice | **0/40** | 0/40 | 9/40 | 11/40 |
| Aliens in the script (body read on the page) | **10 (7)** | 4 (2) | 2 (1) | 1 (1) |
| Archetype reads on the page | 50/57 (88%) | 43/54 (80%) | 49/56 (88%) | 41/56 (73%) |
| Bodies match their description | **14/21 (67%)** | 13/22 (59%) | 13/15 (87%) | 20/22 (91%) |
| Action or motion | **78%** | 88% | 88% | 93% |
| Medium index (of 6) | 4.70 | 5.03 | 4.95 | 5.05 |
| Lead speaks the last line | 75% | 78% | 58% | 74% |
| Tropes used (staples or memes) | 5 | 3 | 8 | 8 |
| Assigned style kept | 40/40 | n/a | n/a | n/a |
| Styles | cinematic 31, anime 6, classic 3 | space-opera 10, classic 8, cinematic 8, anime 8, others 6 | space-opera 11, ligne-claire 9, euro-humor 5, superhero 4, silver-age 4, shonen 4, Saturday 3 | 7 cartoon styles |

### Visual by style (v2 vs v2-free, same run)

| v2-free's style vs v2's | pairs | visual: v2 won–v2-free won |
| --- | --- | --- |
| space-opera vs space-cinematic | 18 | 0–17 |
| space-anime vs space-cinematic | 10 | 1–7 |
| ligne-claire vs space-cinematic | 6 | 0–6 |
| space-classic vs space-cinematic | 11 | 0–4 |
| space-cinematic vs space-cinematic | 13 | 5–3 |
| space-classic vs space-anime | 4 | 4–0 |

## Reading it

- **v2 as built is a step back from #249** on the round-22 judge: 36–39% overall against the control with either style rule. The package fixes landed: office-like interiors are down from 23% to 8%, no prompt offers a choice, and aliens are scripted in a quarter of comics. They don't outweigh what was lost.
- **Visual and medium carry most of the loss, and the cinematic preset is the main cause.** `space-cinematic` loses on visual to almost every other style (0–17 against the retuned `space-opera`). In 122 visual reasons where round 22's page won, 67 praise "expressive" faces and poses, and 48 fault v2's page for clutter, dense texture or detail. The preset asks for "subtle expression" and "heavy practical detail", which reads as flat acting on busy backgrounds at PR width. Its "film-still composition" also costs action (78% vs 88–93%) and medium (27%).
- **The judge isn't asking for cartoon faces.** The retuned `space-opera` preset (grounded proportions, clean inks, flat color, no exaggeration) is what beat `space-cinematic` 17–0. Readable acting and clean silhouettes are compatible with the realism the request asked for.
- **Humor slipped too** (39–44% funnier). The control's wins cite callbacks and dry comebacks ("Round up to a swamp"). Its PR wins cite concrete mechanisms (the 40-line cutoff, the `e` expansion), several of them shown on terminals. v2's "never on consoles, wrist screens or holograms" note may push those away.
- **Fine body tells don't read.** Bodies matching their description fell from 87% to 67%. The misses are a forehead ridge, a wrist port, a drone's size: one-body presentations made tells precise but too small for a 760 px page.
- **Archetype reads didn't improve over the control** (88% each). Round 22's 73% was a low draw.
- **Judges disagree about the realistic look.** On `gpt-5.6-terra` the same v2 comics beat v2-free 57% overall and 59% on visual, and beat round 22's package 80%. The sol judge, used for every round before this one, says the opposite. Which judge tracks readers here is open.

## Caveats

One run per model. Era styles vs free choice is a within-run comparison, but v2-free still used the new presets in 24 of 40 comics, so it isn't a pure "old styles" arm. One comic per arm was gated by the respect check. The control and v2 differ in everything #250 changed at once (package data, presets, engine, skill), so the content and style effects aren't separated beyond what the style table shows.

## Next

- Rework `space-cinematic` and `space-classic` toward a clean-line realistic graphic novel. Keep realistic proportions and no caricature. Faces act clearly at a glance, inks are crisp, silhouettes bold, backgrounds simplified behind balloons, and the comic devices (speed lines, impact bursts) are drawn in. Drop "subtle expression", "heavy practical detail" and "film-still composition". Then rerun v2 against this control.
- Make body tells silhouette-scale (a crest, a horn, a coloured faceplate), never millimetre details.
- Let a UX PR show its change on one large screen when the change is on a screen, instead of banning screens outright.

## Replicate on `gpt-5.6-terra` (first run, every call on terra)

| | v2 vs r22 package | v2-free vs r22 package | v2 vs v2-free | v2 vs r22 release |
| --- | --- | --- | --- | --- |
| Overall | 80% [72, 88] | 83% [75, 90] | 57% [46, 69] | 75% [63, 86] |
| Funnier | 45% | 48% | 48% | 44% |
| About this PR | 86% | 90% | 51% | 86% |
| Medium | 88% | 83% | 59% | 82% |
| Visual | 64% | 63% | 59% | 54% |
| Veteran appeal | 49% | 51% | 54% | 55% |

These cross-round numbers compare `gpt-6.2-sol` scripts with `gpt-5.6-terra` scripts under a terra judge, so they measure the model change as much as v2. Only the v2 vs v2-free column is like for like.
