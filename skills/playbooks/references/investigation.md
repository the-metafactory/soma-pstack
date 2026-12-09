# Playbook: Investigation

**Task shape:** a question about how or why something works, or a choice between alternatives. No change requested.

## You own

The answer. It is cited, and it is read-only.

## Criteria

- C1: Every claim about code carries a citation from a read in this run (probe: the reply against the read log).
- C2: The reply answers the question as restated (probe: re-read the request).

## Anti

- No file, branch or tracker changed (probe: `git status`, tracker activity).

## Guards

- Change no file, branch or tracker. If the answer calls for a change, end there and route the change to the matching card.
- Cite each claim with `file:line`, a command or a URL.
- Separate what you read from what you infer; mark inference as such.

## Route notes

1. Restate the question in one sentence. If the premise looks wrong, say so before answering it.
2. Recall prior work on the topic before reading fresh (the registry's `RecallPriorWork`).
3. Read the code, docs and records the answer depends on. For a how question, trace it through the registry's `TraceMechanics`; for a why question, through `TraceIntent`.
4. For a choice between alternatives, compare them in a table with the dimensions that decide it.
5. Give your own judgment with reasons, not only the evidence.

## Principles

`the-algorithm/references/principles/analysis-is-read-only.md`, `the-algorithm/references/principles/ground-claims-in-this-session.md`; when the question rests on a doubtful belief, `the-algorithm/references/principles/attack-the-premise.md`.

## Reply

The answer with citations, your judgment and its reasons, and any premise you challenged.
