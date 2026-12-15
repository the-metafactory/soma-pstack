# Automate me port

Source: `cursor/plugins`, `pstack/skills/automate-me/SKILL.md`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

The upstream directory contains only `SKILL.md`, which is present here. No upstream file is omitted or deleted. Since the previous pin, upstream removed only the choice of fast or standard speed for mining subagents. The prior Soma port already omitted that choice.

`Ideal result` and `Result of a requested mode skill` together hold the text confirmed in the [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) verbatim, split under two headings because of `test/ideal-result-section.test.ts`. The principal's ruling of 2026-12-11 on [node 84](https://github.com/the-metafactory/soma-pstack/issues/84) scopes it: a proposal across the four Soma home surfaces is the default, and the personal mode skill is the result only when the principal explicitly asks for one.

The Soma adaptation from main is retained:

- The description, explicit-invocation flag and `/automate-me` command trigger are unchanged. Main has no `route:`, `nudge:` or `soma-skill.json` to carry forward.
- The arc manifest keeps its identity and description, and updates its upstream pin.
- The four surfaces, the per-substrate transcript stores, the two-slice bar, the covered-rule check, the short interview and the row-by-row approval rule stay. The boundaries are under `Guards`, commands and paths under `Tools`, and the former numbered steps under `Route notes`.
- Subagent guidance stays substrate-neutral, with a cheaper model for mining. No model routing note is added.

Changed by this re-port:

- The ruling restores upstream's mode-skill deliverable as an on-request route: update in place, the handle, grouped sections, frontmatter advice and `disable-model-invocation`. The manifest's write list gains `~/.soma/skills/*-mode/**` for it.
- The Cursor transcript store and its manifest read path are dropped, because a member file may not name a Cursor-only location. Cursor now counts as an unsupported substrate, and mining there is replaced by the questions alone.

- The Claude Code and pi directory names map different paths to one directory, so each session file is checked against its recorded `cwd` before it is read. Upstream globs the directory alone. This workspace check applies only to default stores: principal-named transcript paths are read as named. Codex subagent sessions are excluded from both default and named paths by a separate eligibility check, and no raw first-line metadata is printed.
- Upstream sets `disable-model-invocation: true` on a mode skill unless the user wants it always on. The flag cannot make a skill apply on every turn, so the port always sets it and routes always-on preferences to the communication contract or the behavior policy.

Upstream's skill-authoring and prose skills remain replaced by `authoring-a-skill`, `writing-for-agents` and `humanizer`. Its worktree-and-PR landing step remains replaced by re-projection, and its description-optimization loop stays dropped.
