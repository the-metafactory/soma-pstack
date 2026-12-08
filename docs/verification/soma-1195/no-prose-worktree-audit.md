# no-prose on skills/worktree-audit

Live probe for the-metafactory/soma#1195. The ported `no-prose` skill was run by hand on one skill directory, `skills/worktree-audit/` at 8c85d28, as an audit: Steps 1 and 2 classify, nothing was edited. The run stops after Step 2 because the caller asked for an audit and nothing was pruned: the prose that restates code stays until the checks that replace it exist (Step 2.3), so there is no pruned set to ablate. Steps 3 and 4 were not exercised.

## Step 1: inventory

| File | Bytes |
| --- | --- |
| `skills/worktree-audit/SKILL.md` | 1947 |

The script `scripts/worktree-audit.ts` (9568 bytes) is code, not prose, and is the reference the claims are checked against.

## Step 1: claims

| # | Claim | Class | Enforced today |
| --- | --- | --- | --- |
| 1 | Invocation line `bun …/worktree-audit.ts [-b <base-ref>] [repo-path]` | restates code (`parseArgs`, script header) | the script rejects an unknown option |
| 2 | Needs `git`, `du`, `rg`; `gh` optional | restates code | rg failure and missing gh: `test/worktree-audit.test.ts` tests 2 and 3; `du` untested |
| 3 | One row per worktree except the main one, largest first | restates code | row set: test 1; sort order: untested |
| 4 | `MERGED`, `DIRTY`, `REMOTE`, `PR` values | restates code | `YES`/`no`, `wip:N`, `scratch:N`, `aheadN`, `behindN`, `no-remote`, `#N/state`: test 1; `diverged`, `detached`: untested |
| 5 | `LAST_SESSION` from transcripts under `~/.claude/projects` | restates code | `-` and a recent session: test 1 |
| 6 | `BUCKET` rules, including the squash-merge case | restates code (`bucket()`) | `safe`, `hold-wip`, `verify-recent-session`, `review` (closed, ahead, after merge): test 1; `hold-open-pr` and the four-day edge: untested |
| 7 | "The bucket is advice. The Cleanup card decides, and the principal approves every removal." | irreducible guardrail | no; policy text |
| 8 | Base ref read locally; run `git fetch` first | judgment (gotcha) | the script warns when it picks a base itself |
| 9 | `SOMA_AUDIT_SESSIONS_DIR` override | restates code | used by every test |
| 10 | Description: "Never fetches, writes or deletes" | mechanically enforceable | partly: test 1 checks every worktree is still listed |

## Step 2: what the skill would do

- Delete claims 3 to 6 and 9 from the prose once the script carries them: add a `--help` that prints the column and bucket meanings, and tests for `hold-open-pr`, `diverged`, `detached`, the four-day boundary and the largest-first order. Until those tests exist, the prose is the only statement of those cases, so it stays (Step 2.3).
- Claim 1 stays as the tool contract an agent needs to call the script, or moves to `--help` with the rest.
- Claim 10 becomes a test that snapshots the worktree list, the refs and `git status` before and after a run.
- Claims 7 and 8 survive as guardrails no check can encode.

## Against the S1 lint spec

The S1 node lists five violation classes. no-prose's taxonomy (restates code, enforceable, judgment) does not map onto them:

| S1 class | Found here by no-prose | Would S1 flag it |
| --- | --- | --- |
| method-section | no class for it | no: the file has no numbered step section |
| ceremony | no class for it | no |
| dead-path | not checked | no: the script path resolves |
| model-name | not checked | no |
| missing-ideal-result | not checked | likely: the file states what the tool does, not the result an agent should reach |

no-prose found seven claims that restate code (1 to 6 and 9) and one enforceable claim; S1's classes would find at most one problem in the same file. The two are complementary: no-prose decides whether a claim needs prose at all, S1 checks the shape of the prose that remains.
