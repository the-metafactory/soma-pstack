---
name: automate-me
description: "Turn the principal's working style into proposed edits to their Soma home: the communication contract, the behavior policy, local principles and memory notes. Mines this workspace's transcripts, asks a few questions, and applies nothing without approval. Use for /automate-me, \"automate me\", \"capture how I work\", \"refresh my working style\"."
disable-model-invocation: true
triggers:
  - pattern: "/automate-me"
    type: command
    priority: 100
---

# Automate me

## Ideal result

A proposal that turns the principal's working conventions into automations on the four Soma home surfaces, each row backed by evidence from their own sessions or their own words, in plain prose, with nothing applied until the principal approves that row.

## Result of a requested mode skill

When the principal explicitly asks for a personal mode skill, the result is:

One personal `-mode` skill that states the principal's working conventions, each backed by evidence from their own sessions or their own words, in plain prose, created or updated in place after the principal confirms it.

## Guards

- All four surfaces are principal-trust surfaces, and so is a personal mode skill. This skill writes proposals. It applies a proposal only after the principal approves that row. Invoking `/automate-me` is not approval.
- Propose a personal mode skill only when the principal explicitly asks for one. "Automate me" or "capture how I work" alone is not that request.
- Apply a row only after the principal approves that row explicitly, by its code with a verb: "approve W1". A bare "yes", a code mentioned while discussing it, a reviewer's or your own recommendation, invoking `/automate-me`, or having write access is not approval. The principal may approve a subset or redirect it. In a headless run, leave every row pending and stop before applying. Apply only approved rows.
- Commit or push the Soma home only when the principal asks.
- Mine only the active workspace: the directory the session runs in. Never glob across projects; that reads private chats from unrelated work. A worktree of the same repo is a separate workspace and stays out unless the principal names it.
- In the default transcript stores, a directory name does not prove the workspace: `/work/a-b` and `/work/a/b` share one. Run the workspace check under Tools on each session file found there, and keep the file only when the check prints exactly `<cwd>`, or the path of a worktree the principal named. Do this before you or a miner reads anything else in it.
- A file or directory the principal designates as the transcript store is read as named, with no workspace check, because the principal chose it. This covers only the paths they name, not the default stores. Every other guard still applies.
- Miners copy no paths, hosts, tokens or other secrets, and quote no more than a few words.
- Never print or read more of a Codex first line than the `cwd` filter below outputs: it carries the session's full system prompt, workspace roots and account ids.

## Tools

### Surfaces

The working style lives in the Soma home (`SOMA_HOME`, otherwise `~/.soma`):

| Surface | File in the Soma home | What belongs there |
| --- | --- | --- |
| Communication contract | `profile/communication.md` | How the assistant talks: patterns, banned phrases, aliases, and `Do` / `Do not` example pairs |
| Behavior policy | `policy/behavior.md` | Operational boundaries: autonomy, permissions, scope, verification, working habits |
| Local principles | `skills/the-algorithm/references/principles.local.md`, each row pointing at a file in `principles-local/` | An engineering heuristic that changes a decision; the row format is in the Principles section of the working method |
| Memory note | written by `soma memory write` | A narrow convention with a recall condition: one tool, one repo, one recurring request |

A personal mode skill, when requested, lives at `skills/<handle>-mode/SKILL.md` in the Soma home.

### Transcript stores

| Substrate | Store for workspace `<cwd>` |
| --- | --- |
| Claude Code | `~/.claude/projects/<slug>/*.jsonl`, where `<slug>` is `<cwd>` with every character other than a letter or digit replaced by `-`. Skip the `subagents/` directories. |
| Codex | `~/.codex/sessions/YYYY/MM/DD/*.jsonl` is not split by workspace. Read only the `cwd` field of each file's first line, and keep the top-level sessions whose `cwd` equals `<cwd>`. |
| pi | `~/.pi/agent/sessions/--<path>--/`, where `<path>` is `<cwd>` without its leading `/` and with every `/` replaced by `-`. |

#### Store commands

The Claude Code slug and the Codex filter as commands, where `/srv/work/a.b c - d` gives `-srv-work-a-b-c---d`. `$FILE` is the absolute path of a session file:

```sh
printf %s "$PWD" | sed 's/[^A-Za-z0-9]/-/g'
head -n1 "$FILE" | jq -r 'select(.type == "session_meta" and (.payload.source.subagent? // null) == null and .payload.thread_source != "subagent") | .payload.cwd'
```

#### Workspace checks

The workspace check for a Claude Code session, then for a pi session:

```sh
jq -r 'select(.cwd != null) | .cwd' "$FILE" | head -n1
head -n1 "$FILE" | jq -r 'select(.type == "session") | .cwd'
```

A file from a default store whose check prints nothing or another path stays unread. The Codex filter is the check for Codex. A file the principal names skips only the workspace comparison; Codex session eligibility still applies.

#### Codex session eligibility

For every Codex file, including a principal-named file, run this eligibility check before reading its turns:

```sh
head -n1 "$FILE" | jq -e 'select(.type == "session_meta" and (.payload.source.subagent? // null) == null and .payload.thread_source != "subagent") | true' >/dev/null
```

Skip the file if the check fails, even when the principal named it or its directory. A Codex first line is `session_meta`. Subagent sessions (a guardian review, a review or a spawned agent) stay out because an agent wrote their prompts. The eligibility check prints nothing, and the `cwd` filter above remains the only permitted first-line output.

### Commands

- Date of the last update to the surfaces, when the Soma home is a git repository: `git -C <soma-home> log -1 --format=%cI -- profile/communication.md policy/behavior.md skills/the-algorithm/references/principles.local.md`. For a mode skill, give `skills/<handle>-mode/SKILL.md` as the path.
- Notes that already cover a signal: `soma memory search --query <signal>`.
- Re-project after an approved edit: `soma install <substrate> --apply`.
- Project an approved mode skill: `soma project-skill <soma-home>/skills/<handle>-mode --substrate <substrate> --apply`.

## Route notes

A route that has worked before. Follow it, shorten it or replace it, as long as the result meets the ideal result and respects the guards.

### Check what is already there

Read the three file surfaces in full before mining, so you can tell a new rule from one that already exists. Do not read the memory store; the Cluster and route step searches it per candidate.

Then confirm the mode with the principal, unless they already said which:

- Update (the default for a repeat run): mine only history newer than the date of the last update (see Commands). The questions under Ask the principal then cover what changed or is missing, not what to capture from zero, and the proposal revises existing rules before it adds new ones.
- Fresh (rare): ask why before doing it, since a fresh pass re-proposes rules that already exist.

### Mine this workspace's history

Take the last two to four weeks by default, or the history since the last update. On a substrate not listed under Transcript stores, say that transcript mining is unsupported there and continue with the questions alone.

Keep only turns the principal wrote. Drop tool results, notifications, teammate and subagent messages, system reminders, shell output, compaction summaries, slash-command markup (`<command-name>`, `<command-message>`), and prompts a scheduler or launcher wrote into the session, such as ranger's resume prompt for a parked node ("Node #N on … stopped and needs me"). A terse turn ("yes", "O1") means only what the agent asked just before it, so a miner reads that context in the source file.

Split the history into three time slices with enough material each, and give each slice to its own subagent, in parallel where the substrate supports it. Pick a cheaper model for this; it is reading and pattern matching. Each miner reads only its slice and returns at most eight patterns, each with how many turns support it and pointers as `<file>:<line>` or a message id. Miners paraphrase. Signals to hunt:

- Response preferences: length, tone, format, "say it simpler" corrections.
- Delegation: subagents, models, parallelism, standing procedures.
- Verification: what done means, which reviewers, live checks.
- Prose and code discipline: style, principles cited, lint tools.
- Process: worktrees, commits, PRs, review, merge, release and install steps.
- Meta: fixing skills mid-task, filing follow-up work, proposing new skills.
- Corrections the principal gave an agent, with what was corrected.

Check two or three pointers per miner against the source before you use its report.

### Ask the principal

Mining misses intent that has not come up yet. Ask with the substrate's structured question tool (`AskUserQuestion` on Claude Code); without one, ask the same thing as one short coded list (`Q1`, `Q2`, …) in chat. Ask one or two multiple-choice questions with four to six options each, allowing several answers for the area question. Start broad ("Which areas matter most?"), then follow up on the areas picked. End with one free-form question for anything the options missed. Ask a few questions, not twenty. In a headless run, put the questions in the proposal and leave them unanswered.

### Cluster and route

A signal seen in two or more slices, or confirmed by the principal's answers, is a candidate. A lone signal is usually dropped; list it under `Lone signals` so the principal can promote it. For each candidate, run `soma memory search --query <signal>` to find memory notes that already cover it, then decide in this order:

1. An existing rule already covers it and agents followed it: drop it as covered, and name the rule.
2. An existing rule covers it but agents missed it: that is an execution miss, not a new rule. Propose a sharper wording or an example pair at that rule, not a second rule.
3. A lint, test, hook or schema could enforce it: propose it as a structural backlog item, per Soma's encode-lessons-in-structure principle, not as prose.
4. Otherwise route it to the surface in the table above whose "What belongs there" column fits.

A task-specific workflow is a skill, not working style. Route it to the playbooks `authoring-a-skill` card and the `writing-for-agents` skill instead.

### Write the proposal

Write one proposal file in the work directory, which is never one of the four surfaces: in an Algorithm run, that run's directory under `<soma-home>/memory/WORK/`; otherwise the session's scratch directory. Give it:

- Scope: the substrate, the store path, the window, the slice boundaries and the number of turns mined.
- A table of every candidate, with a stable code (`W1`, `W2`, …), the slices it appeared in, its pointers, the decision from Cluster and route and the target surface. `W` stands for working-style candidate. The communication contract reserves `F`, `O`, `R`, `Q`, `A` and `D`, and the Algorithm `C` and `P`, and the conversation that launched the pass often holds its own `O` or `A` codes already.
- For each proposed file edit, a unified diff against the current file in the Soma home source, never against a projection under `~/.claude/rules/soma/` or another substrate's copy.
- For a requested personal mode skill, the whole new `SKILL.md`, or a unified diff against the existing one.
- For each proposed memory note, the exact `soma memory write --trigger principal-correction --principal-authority …` command with its `--id`, `--type`, `--body` and `--recall-trigger`. Do not run it.
- The questions and answers, and the lone signals.

Write the rule text in the voice of the target surface. Run it through the `humanizer` skill and the communication contract, and keep each rule operational: "Short paragraphs. Tables when comparing options." is a rule; "communicate clearly" is not.

### Present and wait

Show the principal each row with its diff or command. Take feedback and revise; expect more than one round. Evaluate by asking, not by benchmark: the proposal is subjective output, so there is no test-and-iterate loop. Ask whether each rule reads like the principal and what it missed.

After approval:

- Edit the Soma home source files with the approved hunks.
- Run each approved `soma memory write` command.
- Re-project with `soma install <substrate> --apply` for each installed substrate, then read one projected copy to confirm the edit landed.

Report what was applied, what is still pending and what was dropped, with the reason for each.

### A requested personal mode skill

Mine and ask as above, then draft one skill instead of routing every rule to the surfaces. Do not repeat in it a rule a surface already states; reference the surface by path.

- Look for an existing `skills/*-mode/SKILL.md` in the Soma home that matches the principal's handle. Update it in place: mine only history since its last change, ask what changed or is missing, keep sections the principal has not contradicted, and add a section only for a new rule.
- The handle is the principal's first name or chosen identifier.
- Group the rules under the headings that apply, such as response style, autonomy, subagents, prose and code discipline, review and verification, and process. Skip a heading with no specific rule.
- Author it with the playbooks `authoring-a-skill` card and the `writing-for-agents` skill, and apply `humanizer` to every line.
- Give the frontmatter a `description` that says what the skill holds and names `/<handle>-mode`. Set `disable-model-invocation: true`, so only the slash command invokes it and no phrase triggers it. A skill cannot guarantee that it applies on every turn, so route a preference the principal wants always on to the communication contract or the behavior policy.
- Put the draft in the proposal as its own row and show it to the principal. Write it into the Soma home only after they approve that row.

### Keep it honest

- Do not overfit to one conversation. A preference stated once and contradicted another time is noise.
- Do not be clever. Restating other skills, inventing metaphors or writing poetic prose for an agent reader costs tokens and buys nothing.
- Reference, do not inline. Point at the skill or doc the principal relies on by path instead of pasting it.
- Add a rule only where the principal has a specific, non-default rule. Skip a surface that has nothing new.
- Write imperatives about "the principal", not their name.
- Do not restate what another surface already says; each rule lives in one place.

### When this is the wrong skill

- The principal wants a task-specific skill: use the `authoring-a-skill` card and `writing-for-agents`, with no mining.
- The principal wants one narrow workflow captured, such as how they write commit messages: that is a regular skill or one memory note.
- The principal wants a finished session reviewed for skill fixes: that is `reflect`.

## Facts and gotchas

Source: ported from pstack `pstack/skills/automate-me/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan); pin in arc-manifest.yaml. File accounting and Soma adaptations: [references/port.md](references/port.md).
