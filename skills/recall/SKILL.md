---
name: recall
description: "Rebuild recent working context on a topic from Algorithm runs, Soma memory, session transcripts and live git/gh state into a tight brief: capsule, tagged threads, problems, one next move. Use for recall my work on X, where did I leave off, pick up where we left off, resume, previous sessions, what did we do."
triggers:
  - pattern: "/recall"
    type: command
    priority: 100
  - pattern: "pick up where we left off"
    type: keyword
    priority: 60
  - pattern: "where did I leave off"
    type: keyword
    priority: 60
  - pattern: "resume"
    type: keyword
    priority: 40
  - pattern: "previous sessions"
    type: keyword
    priority: 40
  - pattern: "what did we do"
    type: keyword
    priority: 40
---

# Recall

## Ideal result

A tight current-state brief on the topic: where the work stands, what was tried and did not hold, what is still reported, and the next step, drawn from the principal's own session history, live state and the shared record (source control, tracker, docs), each claim with its source.

## Brief format

The brief stays tight and on-topic. Its order and format are:

- **Capsule.** At most 5 bullets: what this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[committed, unpushed <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, `[planned, not started]`, `[status unknown]`. A review or thread whose status the evidence does not establish takes `[status unknown]` and names the missing record; `[planned, not started]` needs evidence that no work began, and an absent result or tally is not that evidence.
- **Problems.** At most 5 recurring problems, including symptoms users still report and fixes that shipped and were reverted.
- **Next move.** The single most useful next action, concrete.
- **Sources.** One line per source: own record (Algorithm runs, Soma memory, transcripts), git and `gh`, work graph, chat, long-form docs, error tracking. Each says `swept` with the search and findings (including null results), or `not reached` with the reason: command and error, `not installed`, `not SWITCH work`, `no source in this pack`, or `no named target`. No source is omitted.

When capsule and threads outgrow a screen, cut detail before cutting threads. Cite own-record claims by run or session id; shared-record claims by PR, issue, node, commit, chat permalink or page. The reply contains the brief itself. A file is produced only when the principal names one.

## Tools

Own record:

- `soma algorithm list` unfiltered; matching titles lead to `soma algorithm show --id <run-id>` for goals, decisions, verification and learnings.
- `soma memory search --query "<topic>"` for promoted knowledge.
- Claude Code transcripts: `~/.claude/projects/<slug>/<session-id>.jsonl`, one message per line. The slug replaces every character of the project path that is not a letter or digit with `-`, including the leading slash. If that directory does not exist, find it by matching the transcripts' recorded `cwd` field against the project path (for example `rg -l` on the first lines under `~/.claude/projects/*/`) before reporting transcripts unavailable. Other substrates use their session store, or are reported unavailable.
- `ls -t` orders transcript candidates by modification time. Topic search narrows the relevant regions before reading.

Shared record, searched in each repository the topic touches:

- Source control and tracker: `gh issue list --search "<topic>"`, `gh pr list --state all --search "<topic>"`, `git log --oneline --since=<window> -- <paths>`, `git log --oneline --since=<window> --grep=<topic>` and `git log --oneline --grep=Revert -- <paths>`.
- Work graph, when the topic has a map: `soma graph frontier <map>`, `soma graph decisions <map>`, `soma graph node <id>`.
- Chat: available read-only chat tools. For Discord, `discord channels`, `discord threads`, `discord read --channel <name> --limit 50`, `discord read --thread <name-or-id> --limit 50`. Record the channels, threads and actual date range reached; a partial window is a gap.
- Long-form docs: repository `docs/`, ADRs, `GLOSSARY.md`, `CONTEXT.md`, `README.md`, `CHANGELOG.md` and release notes, searched with `rg`. For SWITCH work, Confluence read tools include `confluence search 'text ~ "<topic>" and type = page' --limit 20`, `confluence get <pageId>`, `confluence comments <pageId>`.
- Error tracking: no source in this pack. Report it as `not reached` rather than substituting another source.

## Guards

Recall writes nothing. `git fetch` is the sole exception for checking live repository state. Do not post chat messages, change tracker or graph state, publish pages or write memory. Before a brief leaves the session, strip private context and use the `humanizer` skill for the prose pass.

Scope includes the topic, time window (default last 7 days), active workspace and named repositories; state it back. Never read another project's transcripts unless asked, or quietly turn "all" into "recent N". Skill and doctrine topics can also touch `~/.soma`. Adjacent work stays out unless it blocks the topic.

A specific prior session belongs to the `session-pickup` playbook or a `handoff`; "what changed since my last message" belongs to `cup`; turning habits into a durable skill belongs to `automate-me`. A supplied full state capsule (paths, branch, change) makes mining unnecessary.

For more than two transcripts, independent subagents take corpus slices; raw transcripts stay with them. Each returns one block per session: topic, principal's goal, decisions, open threads, struggles and corrections, artifacts, and session id. Skip the current session and subagent, eval and test noise. Topic hits inside injected rules such as `POLICY.md` or `MEMORY.md` are not evidence of work on that topic.

A named feature, file, subsystem, area or bug requires the shared record, even for "my work on X". One investigator per available shared-record source runs in parallel with own-record mining, with access to the source's read tools. Each answers: what is the current state, what was tried and did not hold, what are users still reporting? Only pure activity recall with no named target skips this sweep; its Sources lines say `not reached: no named target`.

Null results are findings. A missing, unauthenticated or unreachable source is recorded with the command and error, then skipped without retry loops. Confluence is scoped to SWITCH work; local docs remain available independently. No investigator is spawned for error tracking while this pack has no source for it.

Claims about PRs, branches, issues and nodes require live `git`, `gh` or graph evidence. Claims about what an agent actually did require the full transcript, not a summary or trimmed copy.

## Facts and gotchas

Own history records what the principal and assistant did and decided. The shared record holds reports, incidents, prior fixes, reverts and review discussions under other names. A feature's bug history often lives there; own transcripts alone cannot establish it.

Source: ported from pstack (MIT, © 2026 Lauren Tan); upstream pin in arc-manifest.yaml.
