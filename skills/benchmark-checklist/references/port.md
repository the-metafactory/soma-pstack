# Benchmark checklist port

Source: `cursor/plugins`, `pstack/skills/benchmark-checklist/SKILL.md`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`. The MIT notice is in [NOTICE.md](../../../NOTICE.md).

Upstream contains only `SKILL.md`, which is present here. No upstream file is omitted, and upstream dropped no file. Since the earlier pin, upstream removed only its Opening a PR playbook pointer. This port keeps that removal and retains the rule to report one primary number.

The [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result`. The confirmed text was briefly reworded in review and is restored verbatim by principal decision on 2026-12-14 (recorded as D1 in [soma-pstack#119](https://github.com/the-metafactory/soma-pstack/pull/119)). The one-run ballpark scope note sits in `Route notes`, outside the section. Upstream's guidance sits under optional `Route notes`; no model routing note is added.

The test's pinned inventory comes from `git ls-tree -r --name-only b5e70a6cd5086d029e369b7c46c1852b396912a5 -- pstack/skills/benchmark-checklist/` in the upstream clone. Its sole entry is `pstack/skills/benchmark-checklist/SKILL.md`; the test checks that file is shipped rather than relying on these notes as evidence.

The existing description, `route:`, `triggers:`, `nudge:` and explicit-invocation flag are unchanged. The arc manifest retains its identity and measurement permissions and updates only the upstream commit. The member on main has no `soma-skill.json` or approval guard to carry forward.

Soma adaptations retained: “principal” for the person requesting the work, the macOS core-count command, the Bun profiler, optimize-loop terminology, and the Algorithm verification entry as a place to keep measurement evidence. Upstream's profiler roster also retains `py-spy`.

The earlier bug-fix card and optimize-loop/auto-research pointers are replaced by upstream's Perf issue and Hillclimb references, linked to the corresponding Soma playbook cards. The former pointers are no longer the references upstream names. No other Soma adaptation is dropped.
