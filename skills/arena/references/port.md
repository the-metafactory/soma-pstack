# Arena port

Source: `cursor/plugins`, `pstack/skills/arena/`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

Upstream contains only `SKILL.md`, which is present here. No upstream file is omitted, and upstream dropped no file. Since the earlier pin `c742dd6`, upstream changed its runner and judge defaults and rewrote Phase A step 3 and Phase C around them. `scripts/codex-sandbox.ts` is Soma's own and is unchanged.

The confirmed [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result` verbatim. Upstream's phases sit under `Route notes` with their letters and names, one heading level down, because interrogate and the eval card cite them. Model names sit under `Route notes (model: opus, fable)`, which holds Soma's existing roster and judge default. No upstream model slug is taken, and no new routing note is added.

The description, explicit-invocation flag, command and keyword triggers and manifest permissions are unchanged. The member on main has no `route:`, `nudge:` or `soma-skill.json` to carry forward. The manifest updates only the upstream commit.

## Soma adaptations kept

- Runners come from the principal's roster, or a default of three seats in two families (two sub-agents and a confined codex runner) in place of upstream's host rules file. Upstream's host-specific `auto` and `inherit-parent` entries and its slug-prefix family table have nothing to act on without that file.
- Every codex seat starts through `scripts/codex-sandbox.ts`, which interrogate and `show-me-your-work` also use.
- The judge is picked by vendor through a sub-agent or model CLI, one judge per parent vendor in place of upstream's pool. A remote judge uses only a host declared in the manifest, through an authenticated CLI.
- Worktree candidates report a path, branch and commit, and the parent copies every candidate into one labeled tree for the judge.
- Added rules: never write a candidate yourself; stop when there is no sub-agent tool and no model CLI; keep candidate worktrees for the principal to remove; save the judge's model identity; treat a candidate's rationale as a claim about its artifact; record which candidate the judge shared a family with.
- Principle names point at Soma's `the-algorithm` skill. Upstream's `prove-it-works` is `verify-before-claiming`.
- The subagent wording is substrate-neutral.

The binding rules among these are collected under `Guards`, so they hold when a model takes another route. No adaptation is dropped. The earlier source note's lists of added rules and adaptations moved here.
