# Playbook: Authoring a skill

**Task shape:** creating or changing a skill, a doctrine file, or a reference an agent will read.

## You own

What the skill asks for, not how the agent gets there. A skill holds five kinds of content: the ideal result, tools, guards, facts and gotchas, and optional route notes, scoped to named models with `(model: …)` (Soma's `docs/skill-contract.md`). A procedure that must run the same way every time is code: a script, a CLI verb or a check. Keep only prose that changes a decision.

## Criteria

- C1: `SKILL.md` states the ideal result: what done looks like, the deliverable's format and the taste it is judged by (probe: its `## Ideal result` section).
- C2: Every other line is a tool (an exact command, path, flag or API shape), a guard (a permission, evidence, review or safety boundary) or a fact or gotcha (dated where it can go stale) (probe: read each section against the five kinds).
- C3: `soma skill check <skill-dir>` exits 0 on a new skill, and adds no violation to a changed skill's baseline (probe: its output).
- C4: Frontmatter has `name` and `description`, and the `description` says when to use the skill and when not (probe: read the head of the file).
- C5: The projected copy matches the source (probe: diff after install).

## Anti

- A draft that lists steps for the agent and names no ideal result is not ready for review (probe: `soma skill check` reports `method-section` or `missing-ideal-result`).
- No step list or model name outside a `Route notes` section (probe: `soma skill check`).
- No rule a check already enforces is restated in prose (probe: grep the doctrine for it).

## Guards

- Run `soma skill check <skill-dir>` before you ask for review. A new skill has no violation; a changed skill adds none to its baseline.
- Validate before you call it done: frontmatter has `name` and `description`, every referenced file exists, links resolve.
- Project it with `soma install` and read the projected copy once.
- A route note written for one model names it as `Route notes (model: …)` and stays only while it changes the result on that model.

## Route notes

1. Check that no existing skill or reference already covers this; extend it instead of adding a second home.
2. Write the ideal result first, then the `description`: when to use the skill and when not.
3. Turn each instruction to do X, then Y into the result it serves, a tool or a guard. A sequence that must not vary becomes a script the skill names under Tools.
4. Point at structural sources (types, schemas, other skills by path) instead of restating them, and move bulk facts into `references/` files read on demand.
5. Add a test where the skill has structure a test can hold (a table that parses, a pointer that resolves).

## Principles

`the-algorithm/references/principles/encode-lessons-in-structure.md`, `the-algorithm/references/principles/fix-the-class-not-the-instance.md`.

## Reply

What the skill is for, its ideal result, the key design decisions, and the `soma skill check` output.
