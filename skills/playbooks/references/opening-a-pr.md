# Playbook: Opening a PR

**Task shape:** a change is ready for review; the last step of the Bug fix, Feature, Refactor and Perf issue cards.

## You own

The reviewer's first minute. The diff shows what changed; the PR says why, what it leaves out and how you proved it.

## Criteria

- C1: The suites the change reaches pass on the pushed head (probe: the commands in Verification, rerun).
- C2: The PR exists, is not a draft and targets the intended base (probe: `gh pr view --json isDraft,baseRefName`).
- C3: Every Verification bullet names a command run in this session (probe: the bullets against the run log).
- C4: The title is a Conventional Commit, `type(scope): subject`, imperative, without a period, naming a real symbol when one carries the change. The body is under 40 lines, in these sections with empty ones dropped: `## Why`, `## What changed`, `## Scope` (always), `## Tradeoffs` (only a real rejected alternative), `## Blast Radius`, `## Verification` (each a real command and its outcome) (probe: `gh pr view`).

## Anti

- Nothing was pushed without approval or a covering grant (probe: the approval in the conversation or the brief).

## Guards

- Work on a branch off trunk. Never commit to trunk, and never sweep unrelated changes into the branch.
- Run the suites the change can reach and the `no-comments` pass. Keep each command and its outcome for the Verification section.
- Push only under the principal's approval or a grant that covers this work.
- Open the PR ready, not as a draft, then read it back with `gh pr view` before you state its status.
- Opening a PR does not start a review loop. Drive review per `pilot-review-loop` only when asked or when the brief says so, and land per the Shipping card.

## Route notes

1. Work in a worktree when other work shares the checkout.
2. Shape small, ordered, landable commits. A commit body states the change, not the subject again, and ends with the attribution lines.
3. Write the body under `technical-writing`, then `humanizer`. Take Blast Radius from `blast-radius` when effects reach past the diff. Logs, SHAs and tables go in a linked artifact.
4. Prefer several narrow PRs to one large one. Stack follow-ups by base branch: the root targets trunk and each child targets its parent's branch.
5. Post the URL and keep building.

## Principles

`the-algorithm/references/principles/verify-before-claiming.md`, `the-algorithm/references/principles/sequence-verifiable-units.md`, `the-algorithm/references/principles/ask-before-irreversible.md`.

## Reply

The PR link, its base, what the Verification section proves, and what is left out of scope.
