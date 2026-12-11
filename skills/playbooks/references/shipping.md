# Playbook: Shipping

**Task shape:** landing reviewed PRs under a grant to merge after Sage review.

## You own

What lands, and the call to escalate instead of merging. `soma ship merge` checks the merge preconditions; you supply the judgment it cannot.

## Criteria

- C1: Every merged PR was merged by `soma ship merge` (probe: the merge SHA it printed for that PR).

## Anti

- No PR was merged by any other path (probe: the run's commands).

## Guards

- Merge only with `soma ship merge <pr>`. It refuses unless the review, CI, base branch and read-back checks hold at the PR's head, and names the check that failed. Never merge another way (`gh pr merge`, `gh api`, the web UI).
- The grant is a `merge` grant in the permissions table, which only the principal writes. Never add or widen one. Without it, stop at merge-ready and report.
- Escalate instead of merging when a finding you would dismiss touches security, auth, secrets, data deletion or a migration.
- When the verb refuses, fix what its named check reports or stop at merge-ready and report. Change nothing else in the stack while it lands, and diagnose a stalled merge before you touch it.

## Principles

`the-algorithm/references/principles/verify-before-claiming.md`, `the-algorithm/references/principles/weigh-review-findings-on-merit.md`, `the-algorithm/references/principles/ask-before-irreversible.md`.

## Reply

What landed, each PR's verdict and the head it covered, the merge SHA `soma ship merge` printed for each, and where the run stopped and why.
