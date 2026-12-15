---
name: arena
description: "Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape."
disable-model-invocation: true
triggers:
  - pattern: "/arena"
    type: command
    priority: 100
  - pattern: "arena this"
    type: keyword
    priority: 60
  - pattern: "throw it in the arena"
    type: keyword
    priority: 60
---

# Arena

## Ideal result

Several independent candidates produce the same artifact from one prompt; a judge from another model vendor scores them against a rubric fixed before fan-out; the delivered artifact is the picked base with the strongest parts of the others grafted in, verified after the graft.

## Guards

- Never write a candidate yourself in this conversation, since each would see the one before it. With no sub-agent tool and no model CLI, stop and say the arena cannot run here.
- Every codex seat, runner or judge, starts through [scripts/codex-sandbox.ts](scripts/codex-sandbox.ts). A seat the script stops did not run. Never pass its prompt inline: the shell expands it in double quotes, which can drop a clause without an error.
- The judge is never from the parent's vendor. Never label a judge from the parent's vendor as cross-family. When no judge from another vendor runs, skip the judge and say so.
- A remote judge uses only a host declared in [arc-manifest.yaml](arc-manifest.yaml), currently `api.anthropic.com` or `api.openai.com`, through an already authenticated CLI.
- Leave the candidate worktrees and branches in place, and list them in the synthesis note so the principal can remove them.

## Route notes

This is an optional route. Follow it, shorten it or replace it with another that meets the ideal result and respects the guards. Other skills cite its phases by letter and name.

Open a todolist with one entry per phase (Frame, Fan out, Cross-judge, Pick, Graft, Verify) before launching anything.

### Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task.
3. Pick the runners. A roster the principal names in the request (models, a count, or a model CLI) is the roster. Otherwise use the default roster under the model route notes below: three candidates in parallel, spanning two model families. Where the sub-agent tool cannot pick a model, run each seat as its own model CLI process. If the tool or CLI rejects a model, use the closest valid model of the same tier or drop the seat. Keep at least two runners, adding them on a remaining runner's model or the parent's, and say what changed. Spawn more for multiple design directions, and repeat one model when the work is generation-bound, not judgment-sensitive. Pick each runner's reasoning effort for the job.
4. Give each candidate its own output location, per the **separate-before-serializing-shared-state** principle (`the-algorithm/references/principles/separate-before-serializing-shared-state.md` in the Soma skills directory). On Claude Code, the Agent tool's `isolation: "worktree"` gives each sub-agent its own git worktree and branch at a path the harness picks. Elsewhere, use `git worktree add` or a directory `/tmp/arena-<slug>/candidate-<n>/` that you name. The codex runner always gets `/tmp/arena-<slug>/candidate-<n>/`. When the task needs the repository, pass a `git clone` at `/tmp/arena-<slug>-codex/clone-<n>/` to `-C` instead, never a linked worktree: the codex profile denies reads under `$HOME`, and a linked worktree keeps its git directory in the repository. Copy any shared grounding it needs from under `$HOME` into `/tmp/arena-<slug>/grounding/`.

### Phase B: Fan out

Spawn all N candidates in one message so they run in parallel in the background, each with the task, the path to the shared grounding, where to write, and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected. A candidate in a directory you named gets that path. A candidate in a harness-picked worktree gets a directory relative to its worktree root, commits the artifact on its worktree branch, so it survives the harness cleaning up the worktree, and ends its report with its worktree path, branch and commit SHA.

Start the codex runner in the same message. Write its prompt to `/tmp/arena-<slug>-codex/prompt-<n>.md`, outside the labeled tree so the judge cannot see which seat was codex, then launch it, where `<arena-skill-dir>` is this installed skill's directory:

```sh
bun <arena-skill-dir>/scripts/codex-sandbox.ts exec --sandbox workspace-write --profile arena \
  --deny /tmp/arena-<slug>/rubric.md -C /tmp/arena-<slug>/candidate-<n> \
  --prompt /tmp/arena-<slug>-codex/prompt-<n>.md -o /tmp/arena-<slug>-codex/report-<n>.md \
  --session /tmp/arena-<slug>-codex/session-<n>.txt
```

The runner can write only in its own directory, read nothing under `$HOME` but git's and bun's configuration, never read the rubric, reach no network and never ask to escalate. The script stops it unless the session header reads `approval: never` and `sandbox: workspace-write [workdir]` with no network note; drop that seat. Add `--read <path>` for another toolchain directory under `$HOME` that the task's checks need.

When the candidates finish, label them `candidate-1` to `candidate-N` in spawn order and copy each artifact into `/tmp/arena-<slug>/candidate-<n>/`, beside the rubric. Copy a worktree candidate from the commit it reported (`git archive <sha> <dir> | tar -x -C /tmp/arena-<slug>/candidate-<n> --strip-components=<depth>`), after checking that the SHA is on the branch the harness reported.

If a candidate produces no output, proceed with N-1 and note the dropout.

### Phase C: Cross-judge

After all Phase B candidates complete, spawn one read-only judge from a vendor other than the parent's, through a sub-agent or model CLI. A Claude parent gets a codex judge on codex's configured default model; the default for any other parent is under the model route notes below. Write the codex judge's prompt to `/tmp/arena-<slug>-codex/judge-prompt.md` and run `bun <arena-skill-dir>/scripts/codex-sandbox.ts exec --sandbox read-only -C /tmp/arena-<slug> --prompt /tmp/arena-<slug>-codex/judge-prompt.md -o /tmp/arena-<slug>-codex/judge-verdict.md --session /tmp/arena-<slug>-codex/judge-session.txt`. A judge whose session header does not read `approval: never` and `sandbox: read-only` did not run.

If you do not know the parent's model, use the Claude-parent route and say that the vendor check did not run. The default roster has a seat on each side, so the judge may share a family with one candidate. Do not look for a third family: the judge sees candidates only by label, never by model, and your Phase D scoring is the check on bias. While you read in Phase D, the judge scores each candidate on each rubric criterion and recommends a base. Save its verdict with the judge's model identity; codex prints it in its session header.

### Phase D: Pick a base

Read every candidate end to end before picking. A candidate's rationale is a claim about its artifact; read the artifact. Score each against the rubric criterion by criterion, not on holistic feel, and compare with the cross-judge when Phase C ran one. Agreement on the base confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous. Read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per the **laziness-protocol** principle (`the-algorithm/references/principles/laziness-protocol.md`).

### Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate, not most of it. Fold each graft in by hand, per the **redesign-from-first-principles** principle (`the-algorithm/references/principles/redesign-from-first-principles.md`), so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement. Note it and ship the consensus shape. No graft is needed. If they wildly diverge, Phase A was under-specified. Reframe and re-run rather than averaging the divergence.

### Phase F: Verify

Verify the synthesized artifact like any other output, per the **verify-before-claiming** principle (`the-algorithm/references/principles/verify-before-claiming.md`). If verification finds a problem the arena missed, either Phase A was wrong (re-frame and re-run) or a candidate caught it and you missed the graft (go back to Phase E). Don't paper over it.

## Outputs

One synthesized artifact, with a short synthesis note alongside naming the base and why, the cross-judge's verdict or that Phase C skipped the judge, the candidate the judge shared a family with, if any, each graft with its source candidate, what was rejected and why, any convergence or dropouts, any candidate worktrees left in place, and the verification result.

## Route notes (model: opus, fable)

- Default roster: two sub-agents, one on model `opus` and one on model `fable`, and one `codex exec` runner on codex's configured default model. On Claude Code the sub-agents are the Agent tool with its `model` parameter; a model CLI seat is `claude -p --model <model>`, or the Phase B codex launch with `-m <model>`. If `codex` is missing or fails to start, run without it and say the roster lost its second family.
- Vendors: `opus`, `sonnet`, `fable` and `haiku` are all Claude; the models behind `codex` are OpenAI's.
- A parent from a vendor other than Claude gets a judge on `opus`, as a sub-agent or `claude -p --model opus`. If `claude` rejects `opus`, use the closest valid Claude model from its error message.

## Facts and gotchas

Port details and file accounting: [references/port.md](references/port.md).

Source: ported from pstack `pstack/skills/arena/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan); pin in arc-manifest.yaml.
