# Round 26: space opera v2.3, and anime sci-fi's first round

Two genres in one campaign, both built from plain refs with `comicbench snapshot`:
- **Space opera v2.3:** Tracetoon PR #271 at `755f9e7`. It is v2.2 plus script
  guidance:
  - fewer, bigger words, with at most two short balloons a panel;
  - an action beat carried by motion and one sound effect;
  - broad poses with realistic faces;
  - endings that turn the situation.
- **Anime sci-fi v1:** branch `anime-scifi` at `70f7710`. It is a full package:
  100 archetypes across retro, nineties and modern anime, with three era style
  candidates. It is drawn against a control: the one-file `mecha` genre it would
  replace, on the same Tracetoon.

The model was pinned to `gpt-6.2-sol` and the canary confirmed it. The campaign
drew 3 arms × 40 comics in 45 minutes with 0 errors.

## Space opera against the control (#249's package)

| Criterion | Round 24 (v2.1) | Round 25 (v2.2) | Round 26 (v2.3) | Close-out bar |
| --- | --- | --- | --- | --- |
| Overall | 53% | 37% | **41%** [31, 51] | ≥ 55% |
| Medium | 37% | 66% | **55%** | ≥ 45% |
| Funnier | 38% | 36% | **38%** | ≥ 45% |
| Visual | 44% | 27% | **29%** | not below 44% |
| About this PR | 56% | 51% | 52% | not below 56% |

v2.3 head to head with v2.2: overall 53%, funnier 57%, visual 58%, medium 45%.
Against the release: overall 35%.

### By style and by lead (against the control)

| | Round 24 | Round 25 | Round 26 |
| --- | --- | --- | --- |
| `space-modern` visual | 50% (n=60) | 29% (n=58) | 32% (n=56) |
| `space-classic` visual | 44% (n=8) | 20% (n=22) | 21% (n=24) |
| New leads (M29–M42), overall / visual | — | 34% / 21% | 47% / 37% |
| Older leads, overall / visual | — | 39% / 32% | 36% / 23% |

- **The visual drop is in the scripts, across both styles.** It is not the new
  leads: in round 26, comics led by them do better than the rest.
- **The art and layout changes hold up.** Round 25's restyle arm drew v2.1's
  scripts with them: 54% overall, and visual level with v2.1.
- **The suspects are the new script guidance.**
  - The callback and comeback shapes.
  - The genre notes.
  - Judges keep citing a small, quiet last balloon ("the second comic's tiny
    closing line").
- **The newsstand classic look costs visual on top** (21%), as round 24's probe
  predicted. It is now drawn in 12 of 40 comics instead of 4, because the lead
  pool has more classic leads.

### Close-out

Two rounds have run under the bar (25 and 26). Medium passes. Humor, overall
and visual don't. Under the agreed rule, space opera closes, and the gap is
recorded as the cost of the realistic look. Which version closes is the
remaining decision:
- v2.3 as tested;
- or v2.3's content and art with v2.1's script guidance, the combination the
  round 25 restyle points to.

## Anime sci-fi v1 against the one-file mecha genre

| Criterion | Against `mecha` (control) | Against the release |
| --- | --- | --- |
| Overall | **24%** [18, 31] | 51% |
| Funnier | **17%** | 36% |
| Visual | 25% | 45% |
| Medium | 55% | 60% |
| About this PR | 44% | 57% |
| Veteran appeal | 37% | 49% |

- **The light mecha genre wins on humor with tight, physical
  setup-and-payoff gags.** Examples: a duck peeking over a wall of printouts,
  a missing staircase solved by unfolding code, a mech napping on a cushion.
  The control's authors also drew in the anime sci-fi candidate styles (21 of
  40 comics), so style isn't what separates them.
- **The package comics are less tidy.** Its comics are:
  - office-like in 18% of cases (control: 3%);
  - deadpan in 25% (control: 13%);
  - matched on body tells only 59% of the time (48 of 82).

  The control has the higher per-comic rubric (82.2 against 78.1), though its
  settings barely vary (entropy 0.34: nearly every comic is in a hangar).
- **By era style against the control** (overall / visual / funnier):
  - modern: 31% / 34% / 9%;
  - nineties: 21% / 16% / 16%;
  - retro: 25% / 30% / 22%.

### Next for anime sci-fi

1. Tighten the package toward joke-first comics:
   - a simple genre gag around the PR's moment, with a visible plant and
     payoff;
   - fewer characters on the page;
   - no workplace interiors;
   - body tells that read.
2. Rerun against the control.
3. Run the style probe once it is competitive.
