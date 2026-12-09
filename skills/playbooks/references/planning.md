# Playbook: Planning

**Task shape:** an accepted design that needs more than one PR.

## You own

The slices, their blockers and live probes. The principal owns the go to execute.

## Criteria

- C1: Every slice has a live probe separate from the suite (probe: the filed slices).
- C2: The structure check is clean (probe: `soma graph audit`).
- C3: The blockers form a DAG (probe: the audit).

## Anti

- No implementation in the planning run (probe: `git status`).

## Guards

- Each slice carries a deliverable, acceptance criteria and a live probe: the command or verify-skill run that shows it working. Tests alone don't count. A slice that can move performance names its metric, the trunk baseline measured first, and the number that fails.
- A slice that changes an interaction waits for the principal's review before merge.
- No plan file unless the principal asks; one would go in `docs/plans/` and be deleted on completion.
- Hand back and stop. Execution starts only on the principal's go.

## Route notes

1. 1–2 PRs with an obvious approach → skip; run Feature.
2. Settle open questions with the Prototype card first.
3. Slice into vertical, independently verifiable PRs with explicit blockers (`to-tickets` rules; expand-contract for wide refactors).
4. File the slices: as orienteer build nodes on a map (build-brief), otherwise with `to-tickets`.
5. Run the structure check (`soma graph audit`) and fix what it reports.

## Principles

`the-algorithm/references/principles/analysis-is-read-only.md`, `the-algorithm/references/principles/sequence-verifiable-units.md`, `the-algorithm/references/principles/one-probe-per-criterion.md`.

## Reply

The filed slices, blockers, live probes and audit result, and the go still waiting on the principal.
