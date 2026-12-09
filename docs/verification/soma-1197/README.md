# Live probe: a skill written from the authoring card (soma#1197)

On 2026-12-09 a fresh subagent read only `skills/playbooks/references/authoring-a-skill.md` and Soma's `docs/skill-contract.md`, and wrote `from-card/changelog-entry/SKILL.md`. `steps-draft/changelog-entry/SKILL.md` is the same skill as a step list with no ideal result. Soma at `9c427a4`:

```text
$ bun src/cli.ts skill check docs/verification/soma-1197/from-card/changelog-entry
skill check: 1 skills, 0 violations          (exit 0)

$ bun src/cli.ts skill check docs/verification/soma-1197/steps-draft/changelog-entry
SKILL.md:8  method-section  "Steps" prescribes method outside a Route notes section
SKILL.md:1  missing-ideal-result  SKILL.md has no "Ideal result" section
skill check: 1 skills, 2 violations          (exit 1)
```
