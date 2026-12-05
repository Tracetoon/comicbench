# Round 24: space opera v2.1 (space-saga comic styles)

**Date:** 2026-12-03
**Follows:** `docs/rounds/r24-probe.md`, `docs/rounds/r23-space-opera-v2.md`
**Scored with:** rubric per-comic judges, the set judge, the checklist, four cross arenas and three matched arenas. Everything ran on Codex with every call pinned to `gpt-6.2-sol`, judged in both orders.

## The question

Round 23's v2 lost to #249's package 39% overall, with visual at 16%. The probe found the cause in the `space-cinematic` preset and picked a replacement on fixed scripts.

v2.1 (Tracetoon #250 at `99909d8`) ships these changes:
- **Styles by era:** `space-modern` (modern licensed space-saga comic, moody variant), the probe's clean `space-classic`, and the unchanged `space-anime`. Close-ups get a sharp simplified set instead of a camera blur.
- **Body tells at page size:** no tell is fine, faint or palm-sized.
- **One big screen** may carry a change that happens on a screen.

Do fresh comics, written for v2.1, catch #249?

| Arm | Tracetoon | Genre | Skill |
| --- | --- | --- | --- |
| `r24-so-v21` | `bench/r24` (space-opera-v2 `99909d8` + `comic check --file`) | v2.1 package | #250's |

References:
- `r23-so-package`: the control, #249 redrawn in round 23 on the same model and Codex 0.173.0;
- `r23-so-v2`;
- `r22-release`;
- `r24-modern-moody`: v2's scripts in the moody look.

## Results

### Arenas (v2.1's win rate, 95% case-bootstrap CI, wins–losses–ties)

| | vs control (#249) | vs round 23 v2 | vs release (r22) | vs v2's scripts in the same look |
| --- | --- | --- | --- | --- |
| Overall | **53%** [40, 65] 26–22–32 | 57% [46, 69] | 41% [29, 54] | 53% [41, 66] |
| Visual | **44%** [33, 56] 23–32–25 | **75%** [64, 85] | 49% [40, 57] | 46% |
| Medium | 37% [26, 48] 24–45–11 | 59% | 42% | 51% |
| Funnier | 38% [26, 51] 21–40–19 | 56% | 35% | 56% |
| About this PR | 56% [44, 69] | 46% | 57% | 51% |
| Veteran appeal | 54% | 55% | 44% | 59% |

By style, against the control:

| Style | Pairs | Overall | Visual |
| --- | --- | --- | --- |
| `space-modern` | 60 | 17–19 | 20–20 |
| `space-anime` | 12 | 5–2 | 1–9 |
| `space-classic` (first take) | 8 | 4–1 | 2–3 |

### Per-comic rubric and set

| | v2.1 | control | round 23 v2 |
| --- | --- | --- | --- |
| Comic mean | 74.5 [68.3, 79.4] | 75.8 [71.1, 79.5] | 73.6 |
| Set / headline | 50 / 69.6 | 50 / 70.7 | 60 / 70.9 |
| Art style / clarity / humor | 4.45 / 3.95 / 3.87 | 4.38 / 4.05 / 3.92 | 3.90 / 3.77 / 3.62 |

### Checklist measures

| | v2.1 | control | round 23 v2 |
| --- | --- | --- | --- |
| Office-like interiors | **5%** | 23% | 8% |
| Prompts with an open choice | 0/40 | 9/40 | 0/40 |
| Aliens in the script (body drawn as described) | **9 (9)** | 2 (1) | 10 (7) |
| Bodies match their description | **21/24 (88%)** | 13/15 (87%) | 14/21 (67%) |
| Archetype reads | 52/57 (91%) | 49/56 (88%) | 50/57 (88%) |
| Lead speaks the last line | **58%** | 58% | 75% |
| PR words on one big screen | 11/40 | n/a | 0/40 |
| Action or motion / slanted, inset or breakout panels | 83% / 25 | 88% / 26 | 78% / 26 |
| Medium index (of 6) | 4.67 | 4.95 | 4.70 |
| Styles | modern 30, anime 6, classic 4 | 7 cartoon styles | cinematic 31, anime 6, classic 3 |

## The classic look, from a 1977 issue

The user then supplied a 1977 newsstand issue of a licensed space-saga comic as the classic-era reference. It shows:
- yellowed newsprint and cream balloons;
- loose brush-and-pen inks with heavy feathering and big spotted blacks;
- flat, muted, slightly off-register four-color laid down as fields behind the figures;
- bold italic emphasis words and huge outlined sound effects.

A second probe (`campaigns/r24-classic-probe.json`) redrew round 23's 40 scripts in that look as `r24-classic-newsstand`, matched against the first classic take, round 23's art and the control.

| Newsstand classic vs | first classic | round 23 v2 | control |
| --- | --- | --- | --- |
| Overall | 35% [25, 46] | 73% [64, 81] | 48% [35, 59] |
| Visual | **9%** [4, 14] 0–33–7 | 73% | 35% |
| Medium | 57% | 75% | 40% |
| About this PR | 38% | 39% | 53% |
| Funnier | 45% | 53% | 49% |

Rubric: comic mean 77.1, art style 4.77 (its own style, followed closely).

The judge prefers the clean take for legibility at PR width. Of 66 reasons, 62 cite cleaner or crisper art, 49 readability and 26 contrast. **The user chose the newsstand look anyway** (Tracetoon `f4db661`). Round 24's 4 classic comics used the first take.

## Reading it

- **v2.1 catches #249.** Overall is 53%, up from v2's 39% against the same control. Visual is 44% (from 16%), level for `space-modern` (20–20), and about-the-PR leans v2.1's way (56%). The style fix carried most of it: v2.1 beats round 23's v2 75% on visual.
- **The package fixes hold under fresh scripts:**
  - office-like interiors fell to 5%;
  - bodies match 88% (from 67%), now that tells read at page size;
  - every scripted alien's body is drawn as described;
  - the lead no longer gets the last word in three comics of four (58%, from 75%);
  - the big screen carried the PR in 11 comics.
- **Medium and humor still trail #249**, at 37% and 38%. Medium losses cite the control's slanted, kinetic panels and impact lines (59 of 90 reasons). v2.1 draws as many slanted panels (25 vs 26), but the action reads less energetically in a realistic style than in #249's cartoon and superhero styles. Humor losses cite the control's callbacks and dry comebacks (38 of 80). This is the price of the realistic look the user asked for. It is not a regression in the package.
- **`space-anime` is the weak style on visual** (1–9 against the control). It has never been retuned.
- **Against the release, space opera v2.1 is behind** (41% overall, funnier 35%).

## Caveats

One run per arm. The control is round 23's redraw of #249, so this round's runtime differs (`runtimeHash` changed; Codex is still 0.173.0). Two v2.1 comics were gated. The newsstand classic was measured only by restyling fixed scripts.

## Next

- Medium and humor: try action panels drawn with the same energy in the realistic look (impact lines, motion streaks, sound effects in the art), and staple and meme `use` lines that set up a callback.
- Retune `space-anime` the way `space-modern` was: clean line, sharp sets behind dialogue, no "cinematic framing".
