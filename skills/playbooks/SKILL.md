---
name: playbooks
description: "Playbook cards: one contract card per task shape (bug fix, investigation, feature, prototype, planning, refactor, session pickup, pause, autonomous run, skill authoring, eval, opening a PR, shipping, perf issue, hillclimb, forensics, cleanup). Soma projects this index into every substrate's always-loaded working method, so pick a card from there."
disable-model-invocation: true
---

# Playbooks

## Ideal result

The run follows the card that fits its task shape, including the card's deliverable, criteria, guards and reply. Algorithm runs apply the mode and tier before selecting the card. A change of task shape is recorded, and a run with no matching card records that fact.

## Routing

A playbook card is the contract for one task shape: what you own, the criteria, the anti-criteria, the guards and the reply. Cards apply in every mode: `soma install` projects this index into each substrate's always-loaded rules, so a NATIVE turn routes to a card too. Route in this order:

1. In an Algorithm run, mode and effort tier first, from the classifier (`algorithm classify`; the Effort tier section of `the-algorithm/references/algorithm.md` for overrides).
2. Then the card whose task shape matches, from the table below. One card per run; when a task changes shape mid-run (an investigation that turns into a fix), switch cards and record the switch as a decision.
3. No card matches: run without one and record that in the run's decisions. For multi-phase work, offer the principal `/figure-it-out`, which designs a playbook for the task. A shape that keeps recurring without a card is a candidate for a new one.

| Card | Task shape |
| --- | --- |
| `references/bug-fix.md` | something that worked is broken, throws or regressed |
| `references/investigation.md` | a how or why question, or a choice between alternatives; no change asked |
| `references/feature.md` | new behavior, a new command or surface |
| `references/prototype.md` | a design choice with several plausible answers that a run can settle |
| `references/planning.md` | an accepted design that needs more than one PR |
| `references/refactor.md` | the structure changes, the behavior does not |
| `references/session-pickup.md` | resuming what a prior session or handoff left |
| `references/pause-safely.md` | the principal says stop, or the substrate signals the context is about to run out |
| `references/autonomous-run.md` | work the principal walks away from |
| `references/authoring-a-skill.md` | creating or changing a skill or doctrine file |
| `references/eval.md` | testing whether a variant changes behavior |
| `references/opening-a-pr.md` | a change is ready for review |
| `references/shipping.md` | landing reviewed PRs under a grant to merge after Sage review |
| `references/perf-issue.md` | something is too slow or uses too much, against a measurable target |
| `references/hillclimb.md` | sustained improvement of one metric over many attempts |
| `references/forensics.md` | a diagnosis from a profile, heap snapshot, trace or other runtime signal |
| `references/cleanup.md` | reclaiming disk from stale worktrees, agent scratch and caches |

Using a card:

- Its **Guards** bind on every run. A guard you cannot meet is reported, never skipped silently.
- Its **Route notes**, when it has them, give a route that has worked before. Follow it, shorten it or take another way; the criteria and guards decide whether the work is done.
- In an Algorithm run, its **Criteria** and **Anti** are templates: rewrite each for the task and pass them to `algorithm new --criterion "C1:…"` and `--anti-criterion`.
- Its **Principles** are the ones that most often decide that shape. They live in the-algorithm skill, so a card names each as `the-algorithm/references/principles/<name>.md`, relative to the Soma skills directory; the full vocabulary is `the-algorithm/references/principles.md`.
- Its **Reply** lists what the final message must contain.

Adapted in part from pstack (MIT, © 2026 Lauren Tan); notice in the pack's `NOTICE.md`.
