---
name: sharpen
description: "Make a task deeper, not bigger, then rewrite the prompt. Use for /sharpen, or when the principal asks to sharpen a task brief or prompt."
triggers:
  - pattern: "/sharpen"
    type: command
    priority: 100
  - pattern: "sharpen this task"
    type: keyword
    priority: 60
  - pattern: "sharpen this prompt"
    type: keyword
    priority: 60
  - pattern: "deeper, not bigger"
    type: keyword
    priority: 60
---

I want a deeper version of this task, not a bigger one. Before rewriting it, do four things:

1. Say what a top professional in this field would do here that I'm not asking for.
2. Name the rawest material they would start from instead of what has already been digested for me.
3. Name the specific methods and tools they would use.
4. Say what, other than you or me, would show the result is right.

Then rewrite my prompt to ask for exactly that.

Have the rewritten prompt ask the agent to prototype any choice an experiment can settle and recommend an option based on what it observed. Leave product or preference choices that no experiment can settle for me to make.

## Ideal result

A rewritten prompt that asks for a deeper version of the task, not a bigger one: what a top professional would do, the rawest material, the specific methods and tools, and an outside check that shows the result is right. It asks to prototype choices an experiment can settle and leaves preference choices to the principal.

## Output

- Answer the four points under four headings, in that order. Do not start the task itself.
- Follow them with the rewritten prompt.
- A choice the principal stated (a tool, a scope, a format, a deadline, a name) stays in the rewrite as stated. A choice the original left unmade stays unmade: the rewrite does not pick an answer. If an experiment can settle it, the rewrite asks for a prototype and a recommendation; otherwise it lists it as an open question for the principal.

Source: ported from pstack `pstack/skills/sharpen/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5. Changed: triggers added, `disable-model-invocation` dropped, and the Ideal result and Output sections added. The upstream text above them is verbatim.
