# Playbook: Prototype

**Task shape:** a design choice with several plausible answers that a run can settle.

## You own

The decision and the comparison evidence. The principal owns the choice.

## Criteria

- C1: The decision is named before code (probe: the run's decisions).
- C2: An evidence path per variant (probe: the screenshots or measurements).
- C3: The choice and the rejected variants are in the decisions (probe: `algorithm show`).

## Anti

- No prototype code on main (probe: `git log` on main).

## Guards

- Build the variants outside production source, and capture the prototype on a throwaway branch, per the `prototype` skill.
- Drive each variant through `verify-<project>` (or `run`). Capture a screenshot for each, or the measured number for behaviour or timing.
- The principal picks.

## Known route

1. Name the decision the prototype settles. No decision → Feature card.
2. Build 2–3 throwaway variants with the `prototype` skill. UI variants go behind one switcher.
3. Compare on the evidence. Give tradeoffs and a recommendation, and add an unasked variant when it earns a place.
4. Record the choice and the rejected variants in the run's decisions.
5. Hand off to Feature, or to Planning when it needs several PRs.

## Principles

`the-algorithm/references/principles/experience-first.md`, `the-algorithm/references/principles/probe-what-the-claim-asserts.md`, `the-algorithm/references/principles/exhaust-the-design-space.md`.

## Reply

The decision, evidence per variant, tradeoffs and recommendation, the principal's choice or the choice still waiting, and the handoff.
