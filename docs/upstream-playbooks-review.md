# Upstream playbook review

pstack's `skills/poteto-mode/playbooks/` has 23 cards. Each was read in full on
2026-10-27 against the mirror of `cursor/plugins` used for the principles port.
This page records which ones the `playbooks` member carries and why.

## Already ported

These 11 upstream cards had an adapted card in `skills/playbooks/references/`.
They moved here from Soma's the-algorithm skill unchanged, apart from their
principle pointers.

| Upstream | Card here |
| --- | --- |
| `bug-fix.md` | `bug-fix.md` |
| `feature.md` | `feature.md` |
| `refactoring.md` | `refactor.md` |
| `investigation.md` | `investigation.md` |
| `prototype.md` | `prototype.md` |
| `multi-phase-plan.md` | `planning.md` |
| `session-pickup.md` | `session-pickup.md` |
| `pause-safely.md` | `pause-safely.md` |
| `autonomous-run.md` | `autonomous-run.md` |
| `authoring-a-skill.md` | `authoring-a-skill.md` |
| `eval.md` | `eval.md` |

## Ported in a second pass

These cards were written on 2026-10-27 after the first review, adapted to Soma.

| Upstream | Card here | Adaptation |
| --- | --- | --- |
| `opening-a-pr.md` | `opening-a-pr.md` | Origin, the built-in PR tool, `deslop`, `unslop` and `interrogate` are dropped. Prose goes through `technical-writing` and `humanizer`, Blast Radius through `blast-radius`. A push needs the principal's approval or a covering grant. |
| `shipping.md` | `shipping.md` | The principal decided that agents may merge after Sage reviews. A Sage verdict on the current head replaces the independent cloud verifiers; `soma ship merge` checks it (soma#1210, S13). A finding the agent would dismiss on security, auth, secrets, data deletion or a migration escalates. |
| `perf-issue.md` | `perf-issue.md` | The control-skill, `architect` and model defaults are dropped. The baseline, the mantras and the post-fix measurement stay. |
| `hillclimb.md` | `hillclimb.md` | The trail is `show-me-your-work`. Matching a reference answer goes to `agentic-loop`. |
| `runtime-forensics.md` and `trace-forensics.md` | `forensics.md` | One card. Step 1 forks on whether a capture already exists. |
| `worktree-cleanup.md` | `cleanup.md` | The `worktree-audit` member's TypeScript script replaces `worktree-audit.sh`, so the playbooks member keeps no shell or network access. It reads Claude Code transcripts under `~/.claude/projects` and ignores the gitignore that hides them. Removal waits for the principal's approval of the list, per Soma's policy, instead of proceeding on clean worktrees. Simulator steps are dropped. |

## Not ported

| Upstream | Why |
| --- | --- |
| `babysit.md` | Soma's `pilot-review-loop` skill owns the PR review loop with its cortex reviewers. This card depends on `scripts/watch-pr` and Bugbot. Its rules on the merge frontier, one babysitter per stack, no topology changes, classifying CI before a retry and stopping at the principal's line belong in `pilot-review-loop` as a separate change. |
| `autopilot-full.md` and `autopilot-stack.md` | Both are built on many parallel cloud agents, the unported `swarm` skill and merge authority. Revisit when more machines are available (clawbox and the new Mac mini). |
| `orchestrate.md` | It needs the `orch.ts` runtime and dozens to hundreds of agents. `orienteer` and ranger fill this role. Its brief template could sharpen the own-delegated-work principle later. |
| `visual-parity.md` | Pixel-exact migration against a frozen baseline has not come up as a recurring task shape. Revisit when one does. |

## Eval card synced to `aa9d1df`

On 2026-12-09 `eval.md` was synced to upstream commit `aa9d1df` (cursor/plugins#1422), which added controls to the Eval playbook. The other cards followed in soma#1201 (below), and the member's pin moved to `aa9d1df`.

| Upstream control at `aa9d1df` | Card here |
| --- | --- |
| Scale the design to the change; use only controls that can change the merge decision | **You own** line |
| Preregistration: freeze variants, tasks, checks, exclusion rule and promote threshold | Step 1, criterion C2 |
| Paired control arm on identical `(task, model)` cells | Steps 1 and 4 |
| Negative-control task | Step 1 |
| Ablation (minimal subset or leave-one-out) for multi-part edits | Step 1 |
| Deterministic checks first; rubric only for subjective dimensions | Steps 1 and 5 |
| Pilot the baseline for ceiling or floor effects | Step 3 |
| `k >= 2` trials per cell, spread or `pass^k`, gaps inside noise inconclusive | Step 4 |
| Judge from another vendor; skip it when deterministic checks decide | Step 5, through arena Phase C |
| Swapped-order pairwise judging, flips as ties, verbosity-bias check | Step 5 |
| Treatment opened the variant, control read no sibling variant, git history or other run | Step 6 |
| Intention-to-treat totals before any per-protocol slice | Step 6 |
| Blinded baseline-versus-variant pairs for prose or judgment | Step 7 and the Reply line |

Omitted: the line that runs dispatch-only agents on `claude-opus-5-5-medium-fast`, and "per the Subagents section". Soma keeps model routing out of card prose (soma#1194 decision D1: model-specific text lives in route notes that name their model), and the pack has no Subagents section. The `agent-transcripts/` path and the warning against globbing `~/.cursor/projects/*/` are Cursor paths; the card keeps the rule as "from its transcript or trail".

## Contract cards (soma#1201)

On 2026-12-09 the cards were re-ported to upstream `aa9d1df`, which matches upstream HEAD (`cdc384e`) for the playbooks directory, and then rewritten as contract cards. Upstream's changes since `c742dd6`, card by card:

| Upstream change | Card here |
| --- | --- |
| `multi-phase-plan.md` cut to five steps; adds the perf box (metric, trunk baseline, failing number) and review before merge for a PR that changes an interaction | `planning.md` Guards |
| `opening-a-pr.md` cut to three paragraphs | `opening-a-pr.md`: the format moved to criterion C4, the method to the Route notes |
| Default models and the fast-or-standard speed choice changed in bug fix, feature, refactoring, perf issue, hillclimb, autonomous run, forensics, session pickup and cleanup | Nothing: the cards never carried model routing |
| `how` replaced by "trace the subsystem" in bug fix, feature, investigation, refactoring, perf issue and hillclimb | Nothing: the pack ships `how`, and the investigation card already routes through `TraceMechanics` |
| `babysit.md`, `orchestrate.md`, `autopilot-*.md`, `shipping.md` watcher wording | Nothing: not ported, or Cursor-only |

A contract card states **You own**, **Criteria**, **Anti**, **Guards** and **Reply**. A step that was a guard (an evidence, permission, review or safety boundary, such as reproducing on the named surface before the fix or pushing only under approval) moved under Guards, and the remaining steps sit under optional **Route notes** the agent may follow, shorten or replace. The section was first named Known route; on 2026-12-09 it took the skill contract's name, `Route notes`, where a route note without `(model: …)` is a route any model may take (soma#1194). `test/playbooks.test.ts` holds each card's guards from before the move, so a guard lost in a later edit fails the suite. The shipping card's merge preconditions moved into `soma ship merge` (soma#1210, S13); the card names the grant and the verb and keeps the escalation guard.

## Authoring card and the skill contract (soma#1197)

On 2026-12-09 `authoring-a-skill.md` left upstream's wording. Upstream at `aa9d1df` says "Tell it to do the thing", which asks an author for instructions. The card here asks for the five kinds of Soma's skill contract (ideal result, tools, guards, facts and gotchas, route notes for a named model) and runs `soma skill check` before review. Upstream's keepers stay: extend an existing skill before adding one, keep only prose that changes a decision, point at structural sources, validate frontmatter and links. A re-port keeps this card's You own, Criteria, Anti and Guards.

## `no-prose`

The `no-prose` member is a port of upstream `pstack/skills/no-prose/SKILL.md` at `aa9d1df`. Adaptations: the inventory names Soma and Claude Code locations next to Cursor's; the principle is read from Soma's `encode-lessons-in-structure.md`; the judge comes from arena Phase C. Three guards are added from Soma's policy: edit the source, never an installed or projected copy; changes to the principal's behavior policy or purpose text are proposals; deleting a whole skill, card or doc waits for the principal's yes. A probe on `skills/worktree-audit` is in [`verification/soma-1195/`](verification/soma-1195/no-prose-worktree-audit.md).

## Gap list for the skill lint (S1) and the ablation runner (S3)

What these two ports already cover of soma#1196 (S1, `soma skill check`) and soma#1199 (S3, the ablation runner), and what those nodes still build.

**S1.** `no-prose` is an agent procedure, not a deterministic check, so S1's stop condition does not fire.

- Covered: the rule that a mechanically enforceable claim becomes a check (Step 2), which is what S1 is; byte counts before and after (Step 1).
- Not covered: every S1 violation class (method section outside route notes, ceremony, dead path, model name, missing ideal result), file-and-line reports, an exit code, the shrink-only baseline, and failing on an unreadable directory. `no-prose` classifies claims as restating code, enforceable or judgment; it never inspects the shape of the prose that remains. The probe shows the two find different things in the same file.

**S3.** The Eval card and `no-prose` Steps 3 and 4 specify the experiment; nothing in either runs it.

- Covered as design: preregistered prune rule and threshold; arms that match S3's old, new and none (`no-prose`'s Conditions A, B and C, though its B is "domain-only", not a rewritten variant); replicates per cell; blind grading by sanitized label; a judge from another family (arena Phase C); swapped order; deterministic checks before the judge; transcript audit of opened files and leaks; intention-to-treat totals.
- Not covered: the one command that runs a task set across variants; a sandboxed Soma home per arm; the task-set and rubric file formats and the refusal to start without a rubric; the stub executor and judge seam; side effects extracted from transcripts into the report; tokens, wall time and cost per variant; the `could-not-run` verdict on a judge or task failure; and who confirms the rubric (S3 requires the principal's confirmation, the card only freezes it).
