# Playbook: Eval

**Task shape:** testing whether a variant (a prompt, a skill, a model, doctrine) changes behavior.

## You own

The experiment design. Blind it, run it, explain the result. Scale the design to the change: a mechanical fix needs no full eval, and a control belongs in the design only when it could change the merge decision.

## Criteria

- C1: Baseline and variant are named, reproducible states (probe: the tag or commit resolves).
- C2: The preregistration (variants, tasks, checks, exclusion rule, threshold) was written before the first run (probe: its timestamp or commit against the first run's).
- C3: No directory, file or prompt a candidate sees holds a banned word from the Guards (probe: grep the candidate's paths and prompt).
- C4: Each result carries run count and spread (probe: the results table).

## Anti

- The judge never saw a model or variant name (probe: the judge's input).

## Guards

- Preregister before any run: freeze the variants, the tasks, the grading checks, the exclusion rule and the promote threshold. Hold the checks and the rubric back from candidates.
- A prompt names no eval, rubric or comparison, does not say other candidates exist, and asks for design notes in general, never for a list of the skills, principles or files it applied.
- No directory, file or prompt a candidate sees holds `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate` or `arena`; the codex runner's `-C` directory, which arena's Phase B names `/tmp/arena-<slug>/candidate-<n>`, gets a project-shaped name too.
- The judge is not the producer and comes from a vendor other than yours, on a model family picked by [`arena`](../../arena/SKILL.md) Phase C (Cross-judge). It sees outputs by sanitized label and the subjective rubric only, and scores both sets on one scale (the registry's `JudgeOutput`). In pairwise judging, swap the A/B order across two passes and count an order flip as a tie, then check whether the winners are simply the longer outputs.
- Check what each candidate actually did from its transcript or trail, not from its own report: confirm that the treatment arm opened the variant and that the control never read sibling variants, git history or other runs. Grade chain-following from the files it opened and the shape of its code.
- When runs drop out or ignore the manipulation, report intention-to-treat totals over all assigned runs before any per-protocol slice.
- Call a gap inside the noise inconclusive.
- Read every output yourself and compare to the judge. A disagreement means bias or an ambiguous rubric.

## Known route

1. Pair the variant with an unmodified control arm on identical `(task, model)` cells. Add a negative-control task when the edit could over-trigger or bloat unrelated work. For a multi-part edit, run an ablation (a minimal subset or leave-one-out) so dead clauses do not ride along. Define deterministic behavioral checks first, and write a rubric of 3 to 6 concrete criteria only for the subjective dimensions a judge must score.
2. Record the baseline and the variant as reproducible states (a tag, a commit, a config).
3. Write organic task prompts, as a user would type them. Pilot the baseline once to rule out a ceiling or floor effect before scaling up.
4. Run the candidates on the same prompt per `(task, model)` cell, each in its own working directory with a project-shaped name, on models picked by [`arena`](../../arena/SKILL.md) Phase A (Frame) step 3. Run at least two independent trials per cell when run-to-run variance could flip the verdict; report the spread or `pass^k`.
5. Grade with the deterministic checks first, and skip the judge when they decide the outcome. Otherwise score with one judge.
6. When the output is prose or judgment a person reads, include blinded baseline-versus-variant pairs so the principal can judge quality directly.
7. Explain the number: run count, spread, and what else it could be measuring.

## Principles

`the-algorithm/references/principles/explain-the-number.md`, `the-algorithm/references/principles/surface-conflicts.md`.

## Reply

The variant under test, the checks and the rubric, the per-candidate notes, the judge's verdict (if one ran), the blinded pairs (when prose or judgment matters), your synthesis, and whether to promote, trim or reject the variant.
