---
name: how
description: "Explore the codebase and explain how a subsystem works, with file:line citations: architecture, runtime flow, onboarding mental models, code walkthroughs before a change, and placement, ownership or layering questions (where should this live, which package owns this, is this the right layer). Use for how does X work, walk me through X, explain the flow of X. Use a history or motivation investigation for why questions."
route: "Before changing a subsystem you have not read this session, or when a reply must describe how code behaves."
triggers:
  - pattern: "/how"
    type: command
    priority: 100
  - pattern: "how does"
    type: keyword
    priority: 60
  - pattern: "walk me through"
    type: keyword
    priority: 60
  - pattern: "where should this live"
    type: keyword
    priority: 60
  - pattern: "which package owns"
    type: keyword
    priority: 60
---

# How

## Ideal result

An architectural explanation of the subsystem that a senior engineer new to the area can read and then work in with confidence, every claim about the code cited as `file:line`, and what could not be traced named as such.

## Route notes

Explore the codebase to answer "how does X work?" questions. If the scope is ambiguous, state your interpretation and explore. The user can redirect.

Spawn one read-only subagent that explores and explains in one pass. Give it the user's question, the Guards below, and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.

With no subagent mechanism, explore and explain in this conversation and disclose that fallback.

## Guards

The investigation is read-only. The subagent may read, search and run read-only commands. It never edits, writes or files anything.

Cite every claim about the code as `file:line`, and read the cited line before you cite it. A claim you could not trace is not a finding.

If a search does not find the named subsystem, command or file, state your interpretation, say that nothing was found and what you searched, and stop. Do not infer a flow from the name, similar code or memory. Offer the nearest real candidates you found, labeled as candidates.

Name each place a trace stopped, such as unresolved dynamic dispatch or code outside the repository, under Gotchas, with the last `file:line` reached.

## Facts and gotchas

Port details and file accounting: [references/port.md](references/port.md).

Source: ported from pstack `pstack/skills/how/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5 (MIT, © 2026 Lauren Tan); pin in arc-manifest.yaml.
