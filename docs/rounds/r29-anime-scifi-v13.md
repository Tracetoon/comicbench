# Round 29: anime sci-fi v1.3, classic mecha cast like characters

Anime sci-fi v1.3 is Tracetoon branch `anime-scifi` at `23022d8`. It adds two
things to v1.2:

- **30 mecha archetypes (U01–U30).** Each is anchored on two or three real
  machines and written as a general type. Each keeps its design family's
  signature silhouette cues in original colors and markings, with a list of
  the exact machines it must never copy, and has a signature move and a joke
  engine of its own.
- **Crossover casting.** Machines join the cast as party members. Two presets
  always cast one: the mech squad and the combining team. A new
  `super_robot_crossover` preset fields machines from different lineages
  together, as crossover robot games do. A `mecha_cap` keeps one or two on the
  page.

Why: the user's human judges prefer v1.1 over the one-file mecha genre, the
reverse of the AI judge. They found the comics lacking nods to classic mecha
designs, because the package had forced every mech to be generic.

The model was pinned to `gpt-6.2-sol`. The campaign drew 1 arm × 40 comics in
29 minutes with 0 errors.

## Results (AI judge)

| Criterion | vs `mecha` (control) | vs v1.1 (r27) | vs v1.2 (r28) |
| --- | --- | --- | --- |
| Overall | 28% | **62%** | 45% |
| Veteran appeal | 48% | **56%** | **55%** |
| About this PR | 52% | 68% | 56% |
| Funnier | 13% | 46% | 30% |
| Visual | 21% | 36% | 40% |
| Medium | 73% | 45% | 47% |

- **The machines reach the page.**
  - 33 of 40 casts include a mecha.
  - 23 of the 30 machines appear.
  - The most used are the rocket-fist robot, the colossal war machine, the
    gentleman giant and the beast machine.
- **Veteran appeal rises** against both earlier versions (55–56%), as the nods
  were meant to do.
- **Humor drops** against v1.2 (30%) and the control (13%). The machines take
  page space and beats from the joke.
- **Deadpan falls to 5%** (v1.2: 15%), and office-like scenes to 10%.

The AI judge still prefers the one-file genre. The human judges' preference
decides this genre's readiness, so the side-by-side page is the input that
matters: https://codex-dev.browsecode.org/comicbench/r29/compare.html.
