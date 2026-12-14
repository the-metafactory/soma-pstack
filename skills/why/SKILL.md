---
name: why
description: "Reconstruct the motivation behind code from evidence sources (git and PR review threads, issues and graph nodes, docs, chat, Soma's own record) and return a cited read that separates found from inferred. Use for design rationale, regression history, or why code or a threshold is the way it is. NOT FOR what the code does at runtime (use how)."
route: "Before removing or reworking code whose reason you do not know, or when a reply must say why the code is built a certain way."
triggers:
  - pattern: "why does .* work this way"
    type: keyword
    priority: 70
  - pattern: "why did we pick"
    type: keyword
    priority: 70
  - pattern: "design rationale"
    type: keyword
    priority: 60
  - pattern: "why is it this way"
    type: keyword
    priority: 60
  - pattern: "regression history"
    type: keyword
    priority: 60
  - pattern: "postmortem"
    type: keyword
    priority: 50
---

# Why

## Ideal result

A cited read on why the code is the way it is, taken from the record (commits, PR discussions, issues, docs) rather than from the code: the authors' own words cited, inferences marked as inferences, and what the record does not answer named.

## Guards

Answer from the record, not the code: read the commits and PR discussions that introduced the target and each later change, and other sources if the trail is thin. Cite what the authors wrote, mark your own inferences as inferences, and say what the record does not answer.

The investigation is read-only. It changes no file, issue, node, page or record, writes no scratch output, posts no message and promotes no memory. Redact secrets and tokens from anything quoted, session transcripts included; never copy one into the report.

## Facts and gotchas

- Source control: git history and `gh` PR bodies, conversation comments, inline review threads and reviews, including Sage reviews; issue and PR numbers need their repository to identify them.
- Issue tracker: GitHub issues through `gh`; graph nodes and their cited decisions through `soma graph node` and `soma graph decisions`.
- Long-form docs: repository `docs/`, ADRs and glossary; Confluence for SWITCH work through the `confluence` skill's read commands.
- Chat: Discord through the `Discord` skill's `channels`, `threads` and `read` commands; there is no server-side search, and a bounded history window may not reach the change.
- Own record: `soma memory search`, `soma algorithm list` and `soma algorithm show`; session transcripts under `~/.claude/projects/`, `~/.codex/sessions/` and `~/.pi/agent/sessions/` are records of what was said, not proof about the code.
- Observability, error tracking and analytics: this pack provides no source; a runtime claim that depends on them remains a gap.

An unavailable source leaves a gap, not a finding. Port details and file accounting: [references/port.md](references/port.md).

Source: ported from pstack `pstack/skills/why/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan); pin in arc-manifest.yaml.
