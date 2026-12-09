# Playbook: Autonomous run

**Task shape:** work the principal walks away from: overnight, a loop, a walker-driven node.

## You own

The exit condition. Define done, then drive to it.

## Criteria

- C1: The predicate is written down before iteration one (probe: the first trail row).
- C2: The predicate holds at the end (probe: the predicate's own check, rerun).
- C3: Every iteration has a trail row with an evidence pointer (probe: the trail against the commits).
- C4: No side fix rides in the goal's own change (probe: each PR's diff against its title).

## Anti

- The predicate was not weakened during the run (probe: first and last statement compared).

## Guards

- State the exit condition as a checkable predicate before the first iteration.
- Append one row per fork, revert or verified unit to the run's decision trail: time, phase, decision, why, evidence pointer (a path or SHA), result.
- Discard changes that did not help. Do not leave them to ride.
- Put each side fix in its own PR.
- Stop for the principal only on an irreversible action, a real preference call, or a dead end.
- A plateau is not a stop; change approach. Never relax the predicate to declare victory.

## Known route

1. Choose how you wake: an event to watch where one exists, with a long time-based heartbeat as fallback; otherwise a fixed interval sized to when the result is worth re-checking.
2. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, and commits if it advanced.
3. Take on a problem you meet on the way only when it serves the goal, and fix it yourself when the fix is reversible.
4. Return to the predicate check after each side fix.
5. Stop when the predicate is met.

## Principles

`the-algorithm/references/principles/ship-what-the-evidence-justifies.md`, `the-algorithm/references/principles/build-over-ask-when-reversible.md`, `the-algorithm/references/principles/ask-before-irreversible.md`.

## Reply

The exit condition, iterations run, what landed, what was discarded, the final predicate state, and where the trail is.
