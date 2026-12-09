# Playbook: Refactor

**Task shape:** the structure changes and the behavior does not.

## You own

The contract. A missing feature or a real bug found on the way is split out, not folded in.

Large or cross-cutting structural work does not fit this card: offer the principal `/figure-it-out`. This card is for a focused to medium change.

## Criteria

- C1: A pin captures current behavior before any structural edit (probe: the pin's commit precedes the move).
- C2: The pin passes after the move (probe: the pin, rerun).
- C3: No caller of the old interface remains (probe: a repo-wide grep for the old name).

## Anti

- No behavior change ships in this change (probe: the equivalence diff is empty).

## Guards

- Pin the current behavior first: a characterization test, a snapshot or an equivalence harness. Type check and lint are not a pin.
- Every step keeps the pin green.
- For an interface change, migrate every caller and delete the old interface in the same change. No compatibility shims.
- Prove behavior is unchanged on the real artifact; for a large reshape, diff old against new output.
- Keep the change only if it lowers what a reader must hold; otherwise revert it.

## Known route

1. Name the structure the code is missing, and the target shape you would build today.
2. Subtract before adding: delete dead code, one-caller wrappers and orphan references first.
3. Move in small steps.
4. Check every rename against strings, docs and back-references, not only the compiler.
5. Commit in order, each commit green on the pin: the subtraction first, then the reshape, then any follow-on cleanup.

## Principles

`the-algorithm/references/principles/fix-the-class-not-the-instance.md`, `the-algorithm/references/principles/change-only-what-was-asked.md`, `the-algorithm/references/principles/probe-what-the-claim-asserts.md`.

## Reply

The structure that changed, the pin it held against, the equivalence proof, and what you reverted.
