# Round 25: space opera v2.2 (western-only, slanted action pages, plant-and-payoff endings)

Space opera v2.2 is Tracetoon PR #271 at `4ddb1bd`. The snapshot was built with
`comicbench snapshot r25 --pr 271`, from a plain ref with no local patches.

What changed from v2.1:
- **Western only.** The anime-era leads and the `space-anime` style are gone.
  Anime science fiction moves to its own genre.
- **A refilled lead pool.** 39 leads, 11 of them classic-era (up from 3).
- **Medium.**
  - A grid page's action beat always gets a slanted gutter: a tier gutter
    when the action panel is full width.
  - Level panels are never told to slant.
  - `space-modern` inks action with more energy and letters shouts and sound
    effects large.
- **Humor.** The skill adds callback and comeback shapes and "don't end on a
  pun". The genre notes ask for a full-energy action beat and a planted
  payoff.

The model was pinned to `gpt-6.2-sol` and the canary confirmed it. Codex CLI
was 0.173.0, unchanged since round 23, so no fresh control arm was needed. The
campaign drew 2 arms × 40 comics in 40 minutes with 0 errors.

## Arms

| Arm | What it is |
| --- | --- |
| `r25-so-v22` | Fresh comics from v2.2. |
| `r25-so-restyle` | Round 24 v2.1's scripts redrawn on the v2.2 runtime in `space-modern`: the art and layout changes alone. |

## Against the control (#249's package, `r23-so-package`)

| Criterion | Round 24 (v2.1) | Round 25 (v2.2) | Close-out bar |
| --- | --- | --- | --- |
| Overall | 53% | **37%** [25, 48] | ≥ 55% |
| Medium | 37% | **66%** [54, 78] | ≥ 45% |
| Funnier | 38% | **36%** [26, 46] | ≥ 45% |
| About this PR | 56% | 51% | not below round 24 |
| Visual | 44% | **27%** [17, 38] | not below round 24 |
| Veteran appeal | 54% | 50% | |

Other arenas:

| Arena | Overall | Medium | Funnier | Visual |
| --- | --- | --- | --- | --- |
| v2.2 vs v2.1 | 46% | 81% | 39% | 33% |
| v2.2 vs release (r22) | 35% | 72% | 31% | 33% |
| **Restyle vs v2.1 (matched)** | **54%** | **78%** | 45% | 45% |

## Findings

- **Medium is fixed, and the layout and art changes cause it.**
  - The restyle arm draws v2.1's own scripts with the new slant rule and the
    new `space-modern` text. It wins medium 78% against v2.1 and wins overall
    (54%), with visual roughly level (45%).
  - Contradictory slant lines went from 13 of 40 prompts to 0.
- **The fresh scripts lose visual and humor, and so overall.** Visual losses
  against the control cite:
  - small lettering: 47 of 98 reasons;
  - readability at PR width: 42;
  - busy, dense pages: 24;
  - the control's broader acting: 25.

  v2.2 pages carry special balloons, sound effects and dynamic panels in every
  comic (checklist: special balloons 100%, up from 40%; medium index 5.92 of 6).
  The genre note asking for a full-energy action beat in every comic
  over-applied, crowding the page and shrinking the words.
- **Humor moved from puns to flat endings.**
  - Deadpan rose from 15% to 28% of comics.
  - Losses still cite the control's setup and payoff (37 reasons), and now
    also flat, quiet last lines (20), such as "Request denied."
  - The comeback shape was read as "answer dryly" rather than as a twist that
    turns the situation.
- **The pool did what it was meant to.**
  - Era mix: `space-modern` 29, `space-classic` 11 (classic up from 4).
  - No anime-styled comics.
  - Distinct places rose from 29 to 34.
- **New casts read a little less.** Body tells matched 65% (24 of 37), against
  88% in round 24, and archetype reads were 83% (from 91%).

## Next (the second and last round under the close-out bar)

v2.3 keeps the slant rule and the `space-modern` art, which the restyle arm
showed help, and changes the scripts:
- Fewer, bigger words.
- The action-beat note becomes guidance for the one action beat, not a
  checklist for every page.
- The comeback must turn the situation, never just refuse or deflate it.
- Faces and poses act broadly enough to read at PR width.
