---
name: show-me-your-work
description: "Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision, a transcript audit and cross-model review. Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away. Local by default; commit only when a reviewer needs the trail to trust the result."
route: "Long, autonomous or multi-phase work, or any task the principal steps away from and reviews later."
---

# Show me your work

## Ideal result

One TSV decision trail per run, one single-line row per decision (timestamp, phase, decision, why, evidence pointer, result), complete enough that a reviewer who stepped away can audit the run, and read before hand-back by a model from another vendor than the one that did the work.

## Tools

### Decision log

One canonical TSV, with the header in [references/decision-log-template.tsv](references/decision-log-template.tsv). Other skills reference this skill by name instead of restating the columns.

- **ts:** ISO8601 timestamp.
- **phase:** the phase or workstream. Reserve `start` for run boundaries.
- **decision:** what was chosen or done, one line.
- **why:** the reason in plain words. If a principle drove it, say it plainly.
- **evidence:** a link or path that proves it: commit SHA, PR number, `file:line`, artifact, trace or screenshot. Never a paragraph.
- **result:** the outcome or predicate state, such as `tests green`, `reverted`, `pixel-diff 0`, `INCONCLUSIVE` or `open`.

Use [scripts/log.sh](scripts/log.sh) for every row, resolved relative to this installed skill directory:

```sh
bash <installed-skill-dir>/scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>
```

The helper stamps `ts`, creates the header on first use, replaces tabs/newlines/CR with spaces, and strips leading whitespace and formula-prefix bytes (`=`, `+`, `-`, `@`) from cells. Prefix stripping is lossy: write signed values after a label, such as `result: -1`.

Keep `decisions.tsv` in the work directory, or separate `.audit/<task-slug>.tsv` files for concurrent efforts. `column -s$'\t' -t decisions.tsv` renders it in a terminal. GitHub renders committed TSV as a table.

### Sandboxed reviewer

A Codex reviewer reads only the work directory. Its inputs are copies of this run's transcript, log, audit artifact and referenced evidence in that directory. The arena skill's sandbox script is its only launch route; `<arena-skill-dir>` is the installed arena directory beside this skill. Without it, choose another vendor's reviewer or report review incomplete in Attention.

Write the request to a file (with the Write tool on Claude Code):

```sh
bun <arena-skill-dir>/scripts/codex-sandbox.ts exec --sandbox read-only --profile review \
  --read <work-dir> -C <work-dir> --prompt <work-dir>/review-prompt.md \
  -o <work-dir>/review.md --session <work-dir>/review-session.txt
```

Codex writes `review.md` outside the sandbox. The script closes stdin, which an agent's shell otherwise keeps open, and checks the session header. Keep `review-session.txt` with the review; its header names the model.

## Facts and gotchas

A run is one agent conversation, including its later turns and summaries. A pickup, replacement agent or new chat starts a new run. A run's row stretch starts at its `start` row and ends at the next run's `start` row.

A useful trail records forks, completed units with verification results, pivots, reverts and their triggers, blockers and repaired gates. Loops have one row per iteration. Trivial actions add noise. Plain words and concrete actions let a teammate read each entry at a glance.

## Guards

### Log integrity

- Append-only. A wrong or changed call gets a new row explicitly saying `supersedes row <line number> (<ts>)`. Never edit or delete history, including during the audit.
- Every run's first row has phase `start`, even in a new log. Its evidence names the run (session/agent id or an artifact path). Its decision names the timestamp range of preceding rows it did not write, or says `new log` when there are none.
- A returning run reads the last rows. If another run wrote since, append another `start` row before continuing. Use one writer per log.
- The log is local and uncommitted by default. Commit it only when the work is ambitious enough that a reviewer needs the trail to trust the result.
- Prefer evidence produced by committed scripts over hand-made one-offs (Soma's `the-algorithm/references/principles/encode-lessons-in-structure.md`).

### Transcript audit

Before hand-back, the trail must be checked against only this run's transcript, using its exact session id/path within the read paths declared in [arc-manifest.yaml](arc-manifest.yaml). Never glob across other projects or private chats. For another store location, have the caller supply this run's transcript in the work directory or update the declaration before reading it. A scripted scratch task captures actual decisions, commands and outputs as its transcript while executing. If inaccessible, record the audit as incomplete and flag it in Attention; never invent evidence.

Each row must map to a real decision or action, and each evidence pointer must resolve and support its claim. Missing forks, pivots and abandoned approaches that shaped the work need appended rows. Even an invented row stays: append a superseding row with what actually happened and a pointer that resolves. Audit only this run's stretches. If this run proves an older row wrong, supersede it like any wrong call.

The saved end-of-run audit artifact identifies the transcript, row ranges checked, evidence checks and missing forks added. An `audit` row points at it.

### Independent review

Before hand-back, a reviewer from another model vendor reads the log, audit artifact, this run's transcript and referenced evidence. Self-review is not a substitute. The review flags decisions with weak evidence, verification skipped or claimed without proof, risky choices in hindsight (premature decisions, scope creep or symptom fixes), and gaps the principal could miss on a casual skim. It does not redo the work.

Use only authorized session paths and reviewer services; pass only relevant material from this run and redact secrets. Remote review uses an already authenticated tool or CLI and a host declared in [arc-manifest.yaml](arc-manifest.yaml), currently `api.anthropic.com` or `api.openai.com`. A proxy, other provider or custom endpoint needs a matching declaration before use. Capabilities disclose access; they grant no authorization to read credential files.

A Codex reviewer reads nothing under `$HOME` except the work directory, writes nothing, reaches no network and never asks to escalate. The sandbox script stops and exits non-zero unless the header reads `approval: never` and `sandbox: read-only`. Discard a rejected review and report it as incomplete in Attention.

Save the review with its model identity. If no other-vendor reviewer is available, retain the artifacts and report review incomplete in Attention.

Every reply for a run that produced a trail ends with **Attention**. Lead with `reviewed by <model>` on its own line, then flags pointing at specific rows or transcript moments. `No flags` is valid; a model name alone is not.

Source: ported from pstack `pstack/skills/show-me-your-work/` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan). Soma adaptations and upstream file inventory: [references/port.md](references/port.md); notice: [../../NOTICE.md](../../NOTICE.md).
