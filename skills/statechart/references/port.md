# Soma port

Source is `pstack/skills/statechart/` in `cursor/plugins` at `b5e70a6cd5086d029e369b7c46c1852b396912a5`.

The port keeps the Soma description, route, command and keyword triggers. It drops the upstream invocation restriction to keep the skill model-invocable, keeps the offline TLC instructions, and adds the principal-confirmed ideal result. The TLA+ and Lean result headings use the skill contract's heading rules. The member manifest continues to allow the tool installs and names the Lean download.

No part of the Soma adaptation is dropped. The old `Running without mise` section now sits under `Tools`, and the old source and change footer of `SKILL.md` is replaced by this file.

The TLA+ region checker retains the Soma change that walks the initial-state product one tuple at a time. The upstream tree has no changes to that file since the old pin.

The port omits these upstream paths, which are upstream's own test tooling and are not needed to run the skill.

- `scripts/test/**` contains upstream tests and their stored TLC corpus.
- `scripts/package.json` and `scripts/tsconfig.json` configure that upstream test suite.
