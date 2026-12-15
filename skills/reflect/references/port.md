# Reflect port

Source: `cursor/plugins`, `pstack/skills/reflect/`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The library's [NOTICE.md](../../../NOTICE.md) carries the MIT notice.

The `Ideal result` text is the principal's confirmed reflect resolution in [S18-pre](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506). The re-sync decision is [S18, D6](https://github.com/the-metafactory/soma/issues/1215).

## Upstream inventory

The pinned directory contains only `SKILL.md`. It is present, reorganized into the confirmed ideal result, guards and facts. No upstream file is omitted.

## Adaptations retained

- The explicit-only description remains, with only the phrase about three reviewers and a synthesizer removed because upstream dropped that workflow. The manifest description follows the same change.
- `agents/openai.yaml` remains linked from `SKILL.md` and retains Codex's explicit-invocation policy. Upstream's `disable-model-invocation` frontmatter key stays omitted because the shared source must pass the Codex authoring validator. Other substrates receive the procedural guard.
- `arc-manifest.yaml` retains the library member metadata, directory pin, portable session read declarations, local write declaration and authorized service declarations. The editor-specific transcript-store declaration is removed to keep the member portable. Declared access grants no permission.
- Exact-session scope, transcript identity and coverage limits, redaction, untrusted evidence, explicit approval of edits and destinations, maintained-source editing, skill-authoring validation and local backlog proposals remain guards. Structural proposals retain their mechanism, target and probe; already-enforced behavior needs no duplicate prose.
- Upstream's instruction to copy an installed cached skill into the editor's skill folder and edit that copy is omitted. Approved changes belong in the maintained source repository. Generated projections and installed caches remain read-only.
- The upstream prohibition on pushes and PRs remains, together with Soma's graph and external-filing boundaries.

## Material removed

- `references/judgment-reviewer.md`, `references/tooling-reviewer.md`, `references/divergent-reviewer.md` and `references/synthesizer.md` are deleted because upstream removed them. Their role prompts are no longer referenced.
- `references/review-contract.md` is deleted because the retired reviewers were its only consumers. Applicable evidence and permission guards now live in `SKILL.md`.
- Three-reviewer fan-out, a separate synthesizer, reviewer identity recording, model selection fallbacks and fixed lens sections are removed because upstream no longer prescribes independent reviewer calls. No model routing note is added without ablation evidence.
- The old source note describing rewritten role prompts is replaced by the current pin and this port record.

At the previous pin on main, reflect had no `route:`, `triggers:`, `nudge:` or `soma-skill.json`; none is invented for this re-port.
