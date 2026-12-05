# Round 27: space opera v2.4 (confirming round) and anime sci-fi v1.1

- **Space opera v2.4:** Tracetoon PR #271 at `36087f8`. It keeps v2.3's
  western-only cast, refilled lead pool, slanted action gutters, level-panel
  motion lines and energetic `space-modern` art. It goes back to v2.1's script
  guidance: the genre notes as they were, and no callback or comeback shapes in
  the comic guide.
- **Anime sci-fi v1.1:** branch `anime-scifi` at `84c0fb0`.
  - Casts are smaller: the lead, one companion and one contact on the page.
  - The genre notes ask for one simple visual gag with a payoff the reader
    sees, a short last line lettered large, and action locations.

The model was pinned to `gpt-6.2-sol` and the canary confirmed it. The
campaign drew 2 arms × 40 comics in 56 minutes with 0 errors. Two anime comics
had no judged pair, so their arenas count 78 pairs.

## Space opera: v2.4 closes it out

Against the control (#249's package):

| Criterion | v2.1 (r24) | v2.2 (r25) | v2.3 (r26) | **v2.4 (r27)** | Close-out bar |
| --- | --- | --- | --- | --- | --- |
| Overall | 53% | 37% | 41% | **51%** [37, 64] | ≥ 55% |
| Medium | 37% | 66% | 55% | **59%** | ≥ 45% |
| Funnier | 38% | 36% | 38% | **37%** | ≥ 45% |
| Visual | 44% | 27% | 29% | **31%** | not below 44% |
| About this PR | 56% | 51% | 52% | **53%** | not below 56% |
| Veteran appeal | 54% | 50% | 48% | **59%** | |

Head to head, v2.4 beats:
- v2.3: overall 56%, about this PR 64%, veteran appeal 58%;
- v2.1: overall 53%, medium 69%.

- **The script guidance was the cost.** Reverting it brings overall back to
  v2.1's level. It keeps the medium fix (59% against the control, 69% against
  v2.1) and lifts veteran appeal.
- **Close-out under the agreed rule.** After three rounds:
  - medium passes;
  - overall is at round 24's level;
  - humor (37%) and visual (31%) stay short of the bar.

  Space opera closes on v2.4, and the humor and visual gap is recorded as the
  cost of the realistic look.
- **Part of the visual gap is the newsstand classic look,** which is now in 12
  of 40 comics (`space-classic` visual was 21% against the control in round
  26). The rest is the realistic acting against #249's cartoon and superhero
  styles.

## Anime sci-fi: still behind the one-file mecha genre

| Criterion | v1 vs `mecha` (r26) | v1.1 vs `mecha` (r27) | v1.1 vs v1 |
| --- | --- | --- | --- |
| Overall | 24% | **20%** | 50% |
| Funnier | 17% | 19% | 51% |
| About this PR | 44% | **28%** | 41% |
| Visual | 25% | **42%** | 67% |
| Medium | 55% | 65% | 67% |

- **Smaller casts help the picture.** Visual rose from 25% to 42% against the
  control, and to 67% against v1.
- **The generic-gag note hurt about-the-PR (28%).** The control wins on
  specificity:
  - it names the PR's exact identifiers;
  - it shows the original failure;
  - it makes the PR's technical twist the joke: a fake test runner becomes a
    tiny wind-up toy mech.

  v1.1's gags (tea, a security blanket) drift away from the change.
- **The one-file genre has an asset the package lacks: `jokeHooks`.** Lines
  such as "the mech will not launch until lint passes" map genre beats onto
  software moments.
- **Office-like scenes rose to 28%.** The judge counts bridges and control
  rooms as office-like.

### Next for anime sci-fi (v1.2)

- Joke hooks that map anime sci-fi beats onto software moments.
- Replace the generic-gag note: the comic's twist is the PR's own technical
  twist, made physical, and it names the PR's real terms.
- Keep the smaller casts.
- Keep bridge and control-room scenes on the big main screen.
