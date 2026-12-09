# Playbook: Session pickup

**Task shape:** resuming work a prior session, agent or handoff left behind.

## You own

The resume point. The prior trail is input; do not redo it.

## Criteria

- C1: The resume point is named before new work starts (probe: the first decision recorded in the run).
- C2: Each inherited claim the next step depends on was probed this session (probe: the probe outputs).

## Anti

- No completed step was redone (probe: the run's steps against the prior trail).

## Guards

- Re-check only the inherited claims the remaining work depends on, on the real artifact. A prior self-report is not proof.
- Name the resume point before new work starts.

## Route notes

1. Locate the trail: the Algorithm run (`algorithm list`, `algorithm show`), the VSA, a handoff note, the branch.
2. Read the last state first, then scan back for the decision points. Parse a long transcript in a subagent and keep only its reduced timeline in the main thread.
3. Reconstruct operational state: branch, what landed (`git log` and `git diff` against the base), open todos, decisions made.
4. Diff done against planned.
5. Pick the verdict: continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run.
6. Route the remaining work to its matching card. This card ends here.

## Principles

`the-algorithm/references/principles/ground-claims-in-this-session.md`, `the-algorithm/references/principles/verify-before-claiming.md`, `the-algorithm/references/principles/guard-the-context-window.md`.

## Reply

Where the prior session stopped, what you inherited and what you redid (ideally nothing), the resume point, the verdict, and the card you routed to.
