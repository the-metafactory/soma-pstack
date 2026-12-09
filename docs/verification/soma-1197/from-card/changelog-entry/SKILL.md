---
name: changelog-entry
description: Add a CHANGELOG.md entry for one merged pull request in a repository that keeps a Keep-a-Changelog style file. Use when a PR has merged, or is about to, and its change needs a line under Unreleased. Not for writing release notes, cutting a version section, or repositories without a Keep-a-Changelog file.
---

# changelog-entry

## Ideal result

One new bullet under `## [Unreleased]` in the repository's `CHANGELOG.md`, in the right change-type subsection, and no other edit to the file.

- The subsection is one of `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`. Create it under Unreleased only when it is missing, in that order.
- The bullet says what changed for the reader of the project (a user or a caller of its API), in one sentence in the past or present tense the file already uses. It does not describe the implementation or the review history.
- The bullet ends with a link to the PR in the form the file already uses, for example `([#123](https://github.com/OWNER/REPO/pull/123))`.
- A PR with no effect a reader can notice (tests, CI, internal refactor) gets no entry; say so instead of writing one.
- The diff of `CHANGELOG.md` is the deliverable: it shows one added bullet, and at most one added subsection heading.

## Tools

- `gh pr view <number> --json number,title,body,url,labels,mergedAt` reads the PR the entry describes.
- `gh pr diff <number>` shows what the PR changed when the title and body do not settle the change type.
- `git diff -- CHANGELOG.md` shows the edit before you report it.
- The format reference is https://keepachangelog.com/en/1.1.0/.

## Guards

- Edit only `CHANGELOG.md`. Never rename, renumber or date the Unreleased section; cutting a release is a separate task.
- Do not commit or push unless the principal asked for it.
- When the PR's effect is unclear from its title, body and diff, ask rather than guess the change type.

## Facts and gotchas

- Many files link section headings at the bottom (`[Unreleased]: https://…/compare/v1.2.0...HEAD`). Leave those links alone.
- Some repositories keep entries sorted or grouped by scope; follow the order the existing bullets show.
- A PR labelled `breaking` or with `BREAKING CHANGE` in its body still goes under its change type; mark it the way earlier breaking entries in the file are marked, if any.
