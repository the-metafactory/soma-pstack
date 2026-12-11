# Architect port

Source: `cursor/plugins`, `pstack/skills/architect/`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

The upstream directory contains only `SKILL.md`; it is present here. Its two paragraphs remain under `Route notes`, with a relative link to the pack's arena member. The confirmed [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result` verbatim.

The existing description, explicit-invocation flag and command and keyword triggers are retained. The member on main has no `route:`, `nudge:` or `soma-skill.json` to carry forward. The arc manifest keeps its identity, license and repository permissions, and updates its upstream pin and description. Temporary arena-directory permissions are removed because architect no longer copies grounding files or launches runners itself; arena owns those permissions.

Upstream removed these references, so this port removes them too. Git retains their earlier text:

| Removed file | Reason |
| --- | --- |
| `references/design-red-flags.md` | Upstream's shorter design guidance replaces the screening checklist. |
| `references/rationale-template.md` | Upstream no longer prescribes a rationale format. |
| `references/runner-prompt.md` | Upstream delegates a large or contested design to arena, which owns its runners. |

The earlier Soma adaptations for runner rosters, reasoning effort, shared grounding copies, rubric axes, runner working directories and rationale paths disappear with the phases and runner prompt they modified. Principle-path substitutions disappear with the deleted principle citations. The optional checkpoint wording also disappears with upstream's Agree phase; this port adds no approval boundary. No upstream file is omitted, and no model routing note is added.
