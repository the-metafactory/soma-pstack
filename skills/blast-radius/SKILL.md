---
name: blast-radius
disable-model-invocation: true
description: "Find what a change could break beyond its diff and prove the one or two facts its safety depends on. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you do not trust. Use a mechanics or history investigation for a how/why question without a change to assess."
route: "Before merging or shipping a change whose effects can reach past its diff, or a small diff you do not trust."
---

# Blast radius

## Ideal result

A list of what the change could break outside its diff, each risk with its chance and cost and a real `file:line`, the risks checked and cleared listed apart, and the one or two facts the change's safety rests on proven by running real code, with the level of proof each reached stated.

### Assessment

- **What it does:** the change, base/head revisions and non-obvious effects. Found intent is separate from inference; PR verification claims are not independently produced evidence.
- **The facts it is safe because of:** the decisive one or two facts first, with the concrete failure if false. Every safety dependency appears as `Fact | Rung reached (1–5) | Evidence | Why stopped / remaining gap`, including revision-qualified source pointers and command/output artifacts. Rung 3 includes the bounded failure walk; rungs 4–5 include actual relevant output.
- **Risks:** each confirmed failure or unresolved dependency has a failure mechanism, real `file:line`, likelihood with its basis, impact and cheapest discriminating check. Checked-and-cleared risks are listed separately with the evidence and the path exercised.
- **Before merge:** the cheapest remaining check or app reproduction, including the script used. For a merged PR these are retrospective follow-ups, not new merge gates.

The assessment covers the boundaries the change actually crosses, including what a caller search misses: the called library's source at its locked version and local patches; JSON/API responses, database columns, wire formats and other languages reading the bytes; feature flags and code several hops downstream; microtasks, mount/unmount, teardown and framework scheduling. Relevant boundaries, checked boundaries and unknowns are explicit. A long list of speculative failures does not substitute for proof of the decisive facts.

## Guards

### Evidence ladder

For each fact the change's safety depends on, report the highest rung reached and why it stopped. Continue while the next check is cheap; an impractical rung needs its concrete cost, missing prerequisite or permission and cheapest next probe.

| Rung | Evidence reached | What qualifies |
| --- | --- | --- |
| 1 | You said so | An assertion only; mark it unproven. |
| 2 | You pointed at the line | A real `file:line` at the inspected revision, including the library's own source where relevant. |
| 3 | You showed the bad case cannot happen | A failure walk showing exactly where it becomes unreachable, with cited premises and explicit bounds. |
| 4 | You ran it | A script or test calling the real code, with an assertion that fails if the fact is wrong. Save the command, exit status and actual output. |
| 5 | You reproduced it in the running app | The affected application path exercised, with the revision, setup, actions and observed result or trace saved. |

A higher rung does not erase a coverage gap. Importing a library without exercising the disputed behavior is not rung 4; a passing unit test is not an app reproduction. The real implementation, rather than a reimplementation or a mock of the disputed behavior, is the evidence. A small script can import the same locked library the app ships and call the exact function in question. Where cheap, a base-revision failure or controlled counterexample shows the check detects the bad case.

Do not invent callers, APIs, numerical odds or successful runs. A search with no matches is bounded to its searched scope. Unknown is acceptable; unsupported facts stay unproven. Do not average rungs into a confidence score or label the whole change proven while a dependency is unproven.

For a big change or one crossing many boundaries, independent coverage from multiple available models through authorized review tools is reconciled by evidence. Missing coverage is reported. Speculation stays separate from supported findings; model agreement does not advance a fact's rung.

Execution uses isolated fixtures or disposable app state. Inspection does not authorize deployment or production mutation. Use available read-only tools for PR metadata, commits and discussion. Write in plain prose and strip private material before sharing. The assessment does not approve a merge.

Source: ported from pstack (MIT, © 2026 Lauren Tan); upstream pin in [arc-manifest.yaml](arc-manifest.yaml), notice in [../../NOTICE.md](../../NOTICE.md). Adaptations and upstream inventory: [references/port.md](references/port.md). Explicit-invocation policy: [agents/openai.yaml](agents/openai.yaml).
