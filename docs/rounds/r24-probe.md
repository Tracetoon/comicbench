# Round 24 probe: space opera's art style on fixed scripts

**Date:** 2026-12-03
**Follows:** `docs/rounds/r23-space-opera-v2.md`
**Scored with:** rubric per-comic judges, checklist and seven matched arenas (Codex, both orders). Every call is pinned to `gpt-6.2-sol`.

## The question

Round 23 lost on visual (16% against #249), mostly to the `space-cinematic` preset. The user's examples of modern licensed space-saga comics define the target: "not literally photorealistic people, but a comic style flat drawing but very clear lines and visually detailed drawings".

Three new looks, all with the same linework:
- clean black ink outlines;
- realistic anatomy and drawn faces with clear natural expressions;
- flat color with hard cel shadows;
- spotted blacks;
- machinery in thinner, quieter line.

Each look also replaces the camera-blur background line with a simplified, sharp set. How do they do when nothing else changes?

| Arm | Scripts | Style |
| --- | --- | --- |
| `r24-modern-moody` | round 23 v2's 40 scripts, unchanged | modern space-saga comic, one mood color per scene, deep shadows |
| `r24-modern-bright` | same | modern space-saga comic, bright local colors, open sets |
| `r24-classic` | same | 1970s–80s newsstand comic: brush-and-pen inks, flat printed color, light halftone |

These are new comicbench restyle arms (`scriptsFrom` + `style`): the author step is skipped, and a matched arena pairs each script with its own redraw. The Tracetoon under test is `bench/r24-probe`.

## Results

### The same script, redrawn (win rate against round 23's page)

| | Modern moody | Modern bright | Classic |
| --- | --- | --- | --- |
| Visual | 78% [69, 86] 24–2–14 | **91%** [83, 98] 34–1–5 | **90%** [84, 96] 32–0–8 |
| Overall | 61% [54, 69] | **76%** [66, 86] | **80%** [71, 88] |
| Medium | 64% | 61% | 66% |
| Funnier | **36%** [24, 49] | 51% | 61% |
| About this PR | 57% | 53% | 55% |

The 31 scripts round 23 drew in `space-cinematic`:

| | Visual (new–old) | Overall | Funnier |
| --- | --- | --- | --- |
| Moody | 21–0 | 10–4 | 5–17 |
| Bright | 28–0 | 18–1 | 10–8 |
| Classic | 29–0 | 19–1 | 12–9 |

### Moody vs bright

Moody wins visual 67% (16–2–22). Overall is even (48%), and so is humor (50%).

### Against #249's control

Matched pairs here are a random quarter of the cross pairs, with different scripts on each side.

| | Moody | Bright | Classic |
| --- | --- | --- | --- |
| Overall | 40% | 45% | 48% |
| Visual | 38% | 55% | 49% |
| Medium | 36% | 33% | 34% |
| Funnier | 38% | 40% | 48% |

### Rubric and checklist

| | v2 as drawn | Moody | Bright | Classic |
| --- | --- | --- | --- | --- |
| Comic mean | 73.6 | **77.8** | **77.8** | 77.0 |
| Art style / clarity | 3.90 / 3.77 | 4.30 / 4.00 | 4.28 / 3.93 | **4.77** / 3.90 |
| Render look | 34 color comic, 6 anime | 40 color comic | 40 color comic | 40 color comic |
| Misread redraws | 1 | 0 | 1 | 0 |

For reference, the control's comic mean was 75.8.

## Reading it

- **The style was the visual problem, and the fix works.** On identical scripts, every new look beats round 23's pages on visual by 78–91%, and against the control visual is now level (bright 55%, classic 49%). The judge's round 23 complaints (flat acting, busy textures) are gone, and so is the painted look.
- **Bright beats the original by more; moody wins the head to head.** Moody's dark palette impresses next to bright, but against the original it gains less and loses humor (36%). Its humor losses cite staging details more than darkness, so part of that is redraw noise.
- **Classic works as a period look.** It has the highest style adherence (4.77) and the best overall against the original (80%).
- **What's left against the control is the scripts.** Medium is 33–36% and humor 38–48%, because the probe kept v2's scripts on purpose. Round 24 authors fresh scripts with v2.1's package changes: one big screen for on-screen changes, and body tells that read at page size.

## Next

The user picks the modern variant (and confirms classic) from the side-by-side sheet. Then v2.1 ships the picked preset as `space-modern`, and round 24 runs it against the control.
