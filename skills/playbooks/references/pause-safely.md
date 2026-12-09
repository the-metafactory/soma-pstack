# Playbook: Pause safely

**Task shape:** one of two triggers: the principal explicitly asks you to stop, or the substrate signals the context is about to be compacted or run out. Nothing else pauses; "keep going" never does.

## You own

A clean stop that a cold-start session can resume from.

## Criteria

- C1: The working tree is clean or holds only a named `wip:` commit (probe: `git status`).
- C2: The run records the next step (probe: `algorithm show`).

## Anti

- Nothing was pushed, published or deployed to pause (probe: the remote and the tracker).

## Guards

- Take no irreversible action to pause: no new push, PR or deploy.
- Stop at a safe boundary: finish the current atomic step or back out of it. Start nothing new.
- Cancel any delegated work still running, or record where it will land.
- Make the work durable: commit uncommitted edits as one clear `wip:` commit on the current branch. If the tree is broken, say so in the commit body.

## Known route

1. Record the state in the Algorithm run: progress, what is verified, the next step, key files, gotchas.
2. Write the first action on resume as one line a cold-start session can execute.

## Principles

`the-algorithm/references/principles/ask-before-irreversible.md`, `the-algorithm/references/principles/verify-before-claiming.md`.

## Reply

Where you are, what is on disk versus not, the commit you made and whether the tree is clean, and the first action on resume. This is a pause, not a final report.
