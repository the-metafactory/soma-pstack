---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
triggers:
  - pattern: "/architect"
    type: command
    priority: 100
  - pattern: "architect this"
    type: keyword
    priority: 60
---

# Architect

## Ideal result

Before code exists, the change has a written shape: every system it touches is traced, and the chosen shape gives each piece of state one owner, each task one way to do it, and callers the least to know.

## Route notes

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

For a large or contested design, run the [**arena**](../arena/SKILL.md) skill instead of sketching alone.
