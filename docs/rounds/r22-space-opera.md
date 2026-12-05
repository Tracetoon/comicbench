# Round 22: space opera rebuilt as a genre package

**Date:** 2026-11-30
**Follows:** `docs/rounds/r21-release.md`
**Scored with:** rubric per-comic judges and the set judge (Codex), plus two arenas (Codex, both orders). No second judge, no anchored measures-v2 scale (the anchors aren't on this machine).

## The question

Tracetoon #248 moved every genre onto one shared genre engine, as data-only packages, and #249 rebuilt space opera from scratch on it. The rebuild is a researched archetype guide (105 archetypes in 10 presets, each modelled on real characters), with 36 staples, 12 settings, 140 documented fan memes and audited bodies for its non-human cast, the same pipeline anime fantasy's release uses. Did the rebuild help space opera, and does it now match the release genre?

| Arm | Tracetoon | Genre | Skill |
| --- | --- | --- | --- |
| `r22-so-package` | #249 (`bench/r22`: space-opera-package + `comic check --file`) | `genres/space-opera` package | #249's draw-cartoon |
| `r22-so-old` | rc.53 (`bench/rc53`: v1.0.0-rc.53 + `comic check --file`) | `genres/space-opera-rc53.md` (rc.53's built-in, exactly) | rc.53's |
| `r22-release` | rc.53 (`bench/rc53`) | `genres/anime-isekai-plain.md` | rc.53's |

20 dev PRs × 2 comics per arm. Arenas: new space opera against the old one and against the release.

## Results

### Arenas (new space opera's win rate, 95% case-bootstrap CI, wins–losses–ties)

| | vs old space opera (74 pairs) | vs release anime fantasy (80 pairs) |
| --- | --- | --- |
| Overall | 51% [40, 63] 31–29–14 | **59%** [49, 69] 36–21–23 |
| Funnier | **39%** [27, 50] 19–36–19 | 51% [39, 62] |
| About this PR | 51% [38, 63] | 59% [48, 71] |
| Medium | **69%** [54, 82] 45–17–12 | 41% [28, 54] |
| Visual | **33%** [23, 44] 11–36–27 | 52% [41, 63] |
| Veteran appeal | **64%** [53, 75] 40–19–15 | 54% [43, 66] |

### Per-comic rubric (0–100) and set variety

| | new space opera | old space opera | release |
| --- | --- | --- | --- |
| Comic mean | 76.0 [70.6, 79.5] | 77.6 [72.5, 81.2] | 77.8 [73.2, 80.8] |
| Set (variety) | 60 | not scored (set judge timed out twice) | 50 |
| Headline | 72.8 | — | 72.2 |
| Humor / relevance / fidelity | 3.92 / 4.13 / 4.15 | 3.87 / 4.26 / 4.13 | 4.00 / 4.13 / 4.21 |
| Audience / clarity / genre / art style | 4.03 / 3.92 / 4.46 / 4.49 | 4.18 / 4.16 / 4.58 / 4.53 | 4.15 / 3.90 / 4.69 / 4.59 |

### Checklist measures

| | new space opera | old space opera | release |
| --- | --- | --- | --- |
| Medium index (of 6) | **5.05** | 4.53 | 5.00 |
| Action or motion | 93% | 58% | 85% |
| Setting entropy | **2.03** | 1.44 | 1.76 |
| Office-like interiors | 20% | 33% | 0% |
| Deadpan punchlines | 25% | 14% | 10% |
| Memes scripted / on the page | 8 / 7 | 2 / 7 | 5 / 4 |
| Archetype reads on the page | 41/56 (73%) | n/a | 47/55 (85%) |
| Explicit backgrounds in scripts | 0/40 | 9/36 | 0/40 |
| Prompts with an open choice | **11/40** | 0/36 | 0/40 |

## Reading it

- **Space opera now matches the release genre.** Against rc.53's anime fantasy it is level on every criterion and ahead overall (59%, the interval touching even). The package delivered what it was for: space opera on the release pipeline.
- **Against the old space opera it is level overall, with a different profile.** It uses the medium far more (69%) and lands more veteran-fan nods (64%), but it is less funny (39%) and its pages are judged weaker (33%). This is the same trade anime fantasy made when it adopted assigned settings and staples (rounds 18–19: medium and veteran appeal up, humor down).
- **One visual cause is a bug, now fixed.** The package's robot body note ("sealed armour or interface ... no skin, fur or face") read as a menu, and 11 of 40 image prompts carried it. Tracetoon `47ac2b2` (on #249) makes it a decided fact, and a test holds every package's body notes to the prompt lint.
- **Representation moved with the casting model.** The old arm's required diverse archetypes put a background in 9 of 36 scripts; the generated cast, like the release's, names none. Variety now lives in the archetype variants, and this checklist doesn't see it.
- **Office-like interiors persist at 20%.** Bridges, engine rooms and launch control read as offices to the checklist even though the place check passes them.

## Caveats

One run, Codex judges only. Six arena pairs (old space opera) and one blind judgment timed out (Codex exit 143), and one comic per arm failed its gate. The old arm has no set score, so there is no headline for it.

## Next

- Rerun the space-opera package after `47ac2b2` to see how much of the visual gap the body note caused.
- Humor: the old memes paired each line with a software moment (`use`); the trope memes give an allusion only. Try a `use` line on staples and memes.
