# Playbook: Authoring a skill

**Task shape:** creating or changing a skill, a doctrine file, or a reference an agent will read.

## You own

The skill's voice. Keep only prose that changes a decision.

## Criteria

- C1: Frontmatter has `name` and `description` (probe: read the head of the file).
- C2: Every pointer in the skill resolves (probe: the bundled-skill reference test, or a grep and stat).
- C3: The projected copy matches the source (probe: diff after install).

## Anti

- No rule a check already enforces is restated in prose (probe: grep the doctrine for it).

## Guards

- Validate before you call it done: frontmatter has `name` and `description`, every referenced file exists, links resolve.
- Project it with `soma install` and read the projected copy once.

## Known route

1. Check that no existing skill or reference already covers this; extend it instead of adding a second home.
2. Write the trigger first: the `description` names when to use it and when not.
3. Tell the agent what to do; explain why only where the rule is confusing without a reason.
4. Point at structural sources (types, schemas, other skills by path) instead of restating them.
5. Move bulk detail into `references/` files read on demand; keep the entry file short.
6. Add a test where the skill has structure a test can hold (a table that parses, a pointer that resolves).

## Principles

`the-algorithm/references/principles/encode-lessons-in-structure.md`, `the-algorithm/references/principles/fix-the-class-not-the-instance.md`.

## Reply

What the skill does, the key design decisions, and the validation output.
