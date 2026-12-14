---
name: no-prose
description: "Audit unstructured agent-facing prose, replace enforceable rules with code, types, lints and tests, and prune the remaining text by blinded ablation. Use only when invoked as /no-prose."
disable-model-invocation: true
triggers:
  - pattern: "/no-prose"
    type: command
    priority: 100
---

# No prose

## Ideal result

An audit leaves enforceable rules in verified code, types, lint or tests and removes redundant source prose. It retains policy and operational guards and accounts for judgment guidance using blinded evidence and the preregistered pruning rule where ablation applies. The report states what changed and what the evidence supports. Changes to principal-owned policy and whole-document retirements wait for principal approval.

## Scope

Audit the unstructured agent-facing text in scope, replace each enforceable rule with executable code, a type, a lint or a test, and keep only the prose that proves its value under blinded ablation.

Source: ported from pstack (MIT, © 2026 Lauren Tan); upstream pin in arc-manifest.yaml.

Scope defaults to the repository root, or to the directories and files the caller names. Edit the source of a file, never an installed or projected copy: a skill installed by `arc` or a rule file that `soma install` generates is overwritten on the next install, so find the repository or the Soma home file it comes from.

## 1. Inventory and classify

List every unstructured agent-facing file in scope: `AGENTS.md`, `CLAUDE.md`, `.claude/rules/**`, `.cursor/rules/**`, `.cursorrules`, skill files (`skills/**`, `.claude/skills/**`), playbook cards, and architecture or spec docs. For a multi-file audit, record each file's byte size and the total before and after the edits. Classify each claim, not only whole files, as one of: restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Read `the-algorithm/references/principles/encode-lessons-in-structure.md` (relative to the Soma skills directory) and apply it before ablating any prose.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert the remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. Verify that each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime or security rule on the strength of a sketch for code you did not inspect or edit. Keep operational, risk and policy guardrails until real enforcing code exists and passes verification. A gate in code is added on top of the policy text on verification, scope, permissions and external content, never swapped for it.
4. Shrink always-loaded root files such as `AGENTS.md` and `CLAUDE.md` to concise survivors that no check can catch. Keep task-specific judgment calls in on-demand skills or path-scoped rules instead of moving them into always-loaded files.

The principal's behavior policy and purpose text are theirs: write a change to them as a proposal for the principal to apply, never as an edit.

If no prose survives Step 2, or if you are reviewing a single short file whose only survivors are concise guardrails no check can encode, stop here and reply concisely, without an ablation section or byte counts. When the caller asked only for an audit and you pruned files across several docs, close with a one-line pointer to Step 3 for the surviving prose instead of an unrun plan.

## 3. Run a blinded ablation on surviving prose

Follow the [Eval card](../playbooks/references/eval.md) for blinding and grading whenever surviving prose remains to justify.

1. Pick one or two representative real tasks from the repository, each with an objective rubric and automated stress or probe tests.
2. Preregister the prune rule before running any arm. For example: drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regression.
3. Run 3 fresh isolated replicates per condition, on clean commits that differ only in the text under test:
   - Condition A has the full current instructions and skills.
   - Condition B has domain-only instructions.
   - Condition C has minimal root instructions only, with no skills and no extra docs.
4. Audit every run's raw transcript for the files it actually opened and for leaks. Separate the files the agent opened from the files that merely sat in its system prompt, and flag any read across conditions: git history, sibling branches or other runs.
5. Grade blinded diffs and built artifacts only. Strip branch names, commit SHAs and agent notes before grading. Score with the automated probe tests plus a judge from another model family, picked by [`arena`](../arena/SKILL.md) Phase C (Cross-judge), and counterbalance the order in pairwise comparisons.

## 4. Report, prune by the rule, and encode failures

1. Report the scorecard across Conditions A, B and C: medians, replicate spread, probe pass rates, and byte sizes before and after.
2. List every doc and skill no run opened, every leak or blinding defect found in transcripts or artifacts, and every case where extra text helped or hurt.
3. Remove the text that fails the preregistered prune rule, and never rationalize keeping prose that missed the bar. Deleting a whole skill, card or doc is a retirement: list it with its evidence and wait for the principal's yes before removing the file.
4. Turn every failure that recurs across replicates into a test, type or lint instead of new prose.
