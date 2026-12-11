# How port

Source: `cursor/plugins`, `pstack/skills/how/`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

The upstream member contains only `SKILL.md`, which is present here. No upstream file is omitted.
Upstream dropped `references/explorer-prompt.md` and `references/explainer-prompt.md` when it replaced explorer fan-out and synthesis with one subagent that explores and explains in one pass. This port deletes both templates for the same reason. Git retains their earlier text.

The confirmed [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result` verbatim. Upstream's interpretation guidance, one-pass brief and presentation guidance live under `Route notes`. The subagent wording is substrate-neutral. No model routing note is added.

Soma's description, `route:`, triggers, source attribution, arc manifest permissions and `soma-skill.json` capability binding remain. The member on main has no `nudge:` or Soma path or command substitutions to retain. The explicit-invocation flag remains omitted so the capability can invoke this member. The manifest description now reflects one-pass exploration.

The read-only, citation, missing-subject and stopped-trace rules remain under `Guards` and are passed into the subagent's brief. The disclosed fallback for a host without subagents remains. The model-specific explorer and explainer assignments, complexity split, fixed output sections and template-injection instructions are dropped because upstream removed the workflow and templates they served.
