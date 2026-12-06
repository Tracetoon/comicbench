# Round 28: anime sci-fi v1.2

Anime sci-fi v1.2 is Tracetoon branch `anime-scifi` at `217d0c5`. Compared
with v1.1, it changes three things:
- **The PR's own twist.** The genre notes ask for the PR's own technical twist
  made physical, the PR's real terms on the props and in the lines, and the
  failure shown before the payoff.
- **Joke hooks.** Eight hooks map anime sci-fi beats onto software moments.
- **Kept from v1.1:** smaller casts and action locations.

The model was pinned to `gpt-6.2-sol`. The campaign drew 1 arm × 40 comics in
32 minutes with 0 errors; 2 comics had no judged pair.

## Results

| Criterion | v1 vs `mecha` (r26) | v1.1 vs `mecha` (r27) | **v1.2 vs `mecha`** | v1.2 vs v1.1 | v1.2 vs release |
| --- | --- | --- | --- | --- | --- |
| Overall | 24% | 20% | **35%** [24, 46] | 64% | **62%** |
| About this PR | 44% | 28% | **54%** | 71% | 60% |
| Funnier | 17% | 19% | **28%** | 55% | 47% |
| Visual | 25% | 42% | **29%** | 39% | 45% |
| Medium | 55% | 65% | 68% | 43% | 68% |

- **Tying the joke to the PR worked.**
  - About this PR went from 28% to 54% against the control.
  - Overall went from 20% to 35%.
  - v1.2 beats v1.1 (64%) and now beats the release (62%).
- **Style isn't what separates it from the one-file genre.** The control's
  comics drawn in the same anime sci-fi candidate styles win visual against
  v1.2:

  | Control style | Visual win rate | Comics |
  | --- | --- | --- |
  | Retro | 84% | 16 |
  | Nineties | 64% | 14 |
  | Modern | 73% | 11 |

  Its `shonen-action` comics win visual 88% of the time.

  So a style probe won't close the gap. The difference is in what v1.2's
  scripts put on the page:
  - a generated cast with detailed archetype designs, whose body tells match
    only 61% of the time;
  - office-like rooms in 18% of comics.

  The one-file genre's authors invent simple characters instead.

## Next

The remaining gap is visual and humor, and it lives in the package's casting:
- Simplify what a generated cast asks the image to draw: one bold silhouette
  tell per character instead of a full costume recipe.
- Run the style probe once visual is level, so the era looks are chosen on
  competitive comics.
