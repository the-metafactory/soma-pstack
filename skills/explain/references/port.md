# Explain port

Source: `cursor/plugins`, `pstack/skills/teach/SKILL.md`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

The upstream member contains only `SKILL.md`; it is present here. No upstream file is omitted, and upstream dropped no file. The sole upstream change since the previous pin removes the guidance to narrow why by default. This port removes that guidance too.

The confirmed [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result` verbatim. Upstream's five steps and prose guidance live under `Route notes`. No model routing note is added.

The Soma name `explain`, current description, explicit-invocation flag and command trigger remain. The rename distinguishes this single explanation from Soma's multi-session teach workspace. The prose pass still uses `humanizer`, spatial images still use `art`, and the fallback still names a missing how or why skill and marks its findings as a direct read. The source attribution and arc manifest remain with the updated pin and existing permissions.

The member on main has no `route:`, `nudge:`, `soma-skill.json`, additional path substitutions, approval guards or subagent settings to carry forward. No existing Soma adaptation is dropped.
