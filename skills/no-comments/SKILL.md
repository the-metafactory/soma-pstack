---
name: no-comments
description: Strip comments from code, investigate claimed constraints, require independent slice review, and lower the eslint-suppressions.json baseline, one slice per PR. Use when burning down a comment baseline, when a `ranger/no-comments` (or similar no-comments lint) error fires, or when asked to remove comments from files.
route: "Before review of a change, when a no-comments lint error fires, or when burning down a comment baseline."
---

# No comments

## Ideal result

The scoped diff keeps no comment that restates the code or that a type, test or lint could encode; every kept comment is proven to be about something we cannot change, accepted findings are fixed, and each claimed constraint is offered as an encoding.

## Tools

An empty suppressions file exposes the slice's comments, with line numbers:

```bash
echo '{}' > "${TMPDIR:-/tmp}/empty-suppressions.json"
bun --bun eslint <files> --suppressions-location "${TMPDIR:-/tmp}/empty-suppressions.json"
```

ESLint's `-f json` supplies each reported range (`line`, `column`, `endLine`, `endColumn`). Baseline and verification commands:

```bash
bun run lint --prune-suppressions
bun run lint
bun run test
bunx tsc --noEmit
git diff eslint-suppressions.json
```

## Guards

- Scope is the caller's files or diff; otherwise it is the diff against the base branch (default `main`), including the working tree. One slice per PR; no whole-repo sweep.
- Each slice needs an independent comment reviewer subagent's report and verdict before the PR. The reviewer receives the scope, original comments, surrounding code and available evidence; it identifies refactor targets and may delete comments, but never edits application code. The final diff and checks need independent review by someone who neither made the application edits nor supplied the how/why findings. No reviewer or unresolved correctness or scope finding means no PR; self-review is no substitute.
- Reject application-code edits by the comment reviewer, scope escapes, exception-protected deletions, misstated reasons for a deletion, and flags that treat intentionally kept code as guilty. Our-code surprises remain actionable reshape flags; their explanatory comments do not come back. A keep needs proof of an external constraint we cannot change. Audit missed scoped lint and TypeScript suppressions; correctness or safety suppressions remain actionable findings.
- Restore a deletion only with an exact exception and scoped proof. An ambiguous kill stays deleted; a refuted or ambiguous keep is deleted. Revert a rejected report's edits and allow one rerun with the failure named. A second rejection fails the pass and is reported open.
- Before accepting an emphatic claim's kill or keep (`IMPORTANT`, `do not remove`, `do not change wording`, `talk to X before changing`, or equivalent wording in any case), trace its symbol through `TraceMechanics` (`/how`) or `TraceIntent` (`/why`). Cite what the findings prove; the comment itself is not evidence. Without a capability binding, use an independent read-only investigator and disclose the fallback. Without either route, report the decision blocked.
- Accepted fixes use the smallest root-cause change inside the slice and remove the named workaround. Trivial fixes can delete a dead path, drop a parameter or use the real API. A new shape needs an architect sketch for the accepted set and surrounding code before implementation: use `/architect`; from inside this skill, read [`architect`](../architect/SKILL.md) and follow it; otherwise use a separate design subagent. The architect supplies a sketch, not application edits. No architect route, a behaviour change or an out-of-scope shape leaves that fix's code, comment and suppression unchanged as open work. This boundary takes precedence over the deletion default. No symptom guards or wider scope.
- Offer each claimed constraint's cheapest in-scope type, runtime assertion, test or CI lint. Encoding needs interactive approval or explicit caller pre-approval for unattended work. Existing approval in the session suffices. With approval, encode then delete; without approval, delete the comment, report the constraint unenforced and sketch any out-of-scope work. Proven external keeps remain. An assertion that adds a failure for supported input is a behaviour change and stays open.
- Application edits preserve behaviour. All four verification commands must pass; the suppressions diff may only lower counts or remove entries. Never use `--suppress-all` to resolve a conflict or grow a rule total past `origin/main`.
- The report gives deletion count, restorations, reruns, accepted and rejected findings with evidence, the architect sketch and fixes, encoding offers and encodings, proven keeps, unenforced constraints, reviewer identity and verdict, and open work. Changed removals or encodings need updated independent review and affected checks. Commit and PR text retain issue or node references deleted from comments.

## Route notes

When the scoped diff holds more than roughly 100–150 comments, split it and open one PR per slice of one file, or a few files, that size.

Sort each hit into one class:

- **meat**: narration, history, banners, commented-out code, ownerless `TODO`. Delete.
- **reshape**: the comment says what the code should say itself. Rename the symbol, extract a named function or constant, or tighten a type so the comment becomes redundant, then delete it.
- **encode**: a constraint ("must run before X", "order matters", "keep in sync with Y"). A test that already fails when it breaks is the encoding; otherwise offer the cheapest check, then delete the comment.
- **keep**: behaviour forced by something outside the repo that no name or test can make obvious. When unsure between keep and meat, it is meat.

Do the in-scope reshapes first and commit them. Then delete the meat and encoded comments from ESLint's reported ranges, last hit first so earlier line positions stay valid.

## Facts and gotchas

ESLint hides suppressed violations. Parallel slices collide in `eslint-suppressions.json`; after taking the base branch's version in a conflict, pruning regenerates the smaller baseline.

Narration, history, banners, commented-out code and ownerless TODOs are meat. A comment alone inside an otherwise empty block needs a reshape because deleting it can trip `no-empty`. Names, extractions and types can make our-code surprises explicit. Existing tests that fail when a constraint breaks already encode it; cite them rather than duplicating them. A URL can explain an external constraint and is kept by the lint.

Port provenance and adaptation decisions are in [references/port.md](references/port.md).

Source: ported from pstack `pstack/skills/no-comments/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan); notice in [../../NOTICE.md](../../NOTICE.md).
