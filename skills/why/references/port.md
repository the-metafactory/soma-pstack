# Why port

Source: `cursor/plugins`, `pstack/skills/why/`, commit `b5e70a6cd5086d029e369b7c46c1852b396912a5`.
The MIT notice is in [NOTICE.md](../../../NOTICE.md).

The upstream member contains only `SKILL.md`, which is present here. No upstream file is omitted. Its paragraph is retained under `Guards`.

The [S18-pre resolution](https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506) supplies `Ideal result` verbatim. No model routing note is added.

## Deleted files

Upstream removed the investigator workflow and all its references. This port deletes the corresponding files rather than maintaining that method. Git retains their earlier text.

| File | Reason removed |
| --- | --- |
| `references/epistemics.md` | The confidence framework is replaced by the paragraph's citation, inference and unknowns guard. |
| `references/investigator-prompt.md` | The investigator fan-out and prompt template are gone upstream. |
| `references/source-playbook.md` | The fixed per-source playbook index no longer has a workflow to serve. |
| `references/synthesizer-prompt.md` | The synthesis role and prescribed report sections are gone upstream. |
| `references/sources/code-archaeology.md` | The detailed git search procedure is replaced by the upstream record guard and source-control fact. |
| `references/sources/review-threads.md` | The PR search procedure goes; the source-control fact retains discussion and review locations. |
| `references/sources/issue-tracker.md` | The search procedure goes; the tracker fact retains Soma graph and GitHub access. |
| `references/sources/long-form-docs.md` | The search procedure goes; the docs fact retains repository and SWITCH Confluence sources. |
| `references/sources/chat.md` | The search procedure goes; the chat fact retains Discord access and history limits. |
| `references/sources/own-record.md` | The search procedure goes; the own-record fact retains Soma commands, transcript paths and their evidence limit. |
| `references/sources/observability.md` | The mandatory report line goes; the fact that this pack has no source remains. |
| `references/sources/incident-postmortem.md` | The defensive-code search template depended on the removed investigators. |

## Soma adaptations

The current `route:`, triggers, source attribution, arc permissions and `TraceIntent` binding in both manifests remain. There was no `nudge:` to retain. The upstream explicit-invocation flag remains omitted so the capability can invoke the member.

The description and binding description lose only the claim of a fixed roster, since the source locations are facts rather than mandatory searches. The arc description now says the read comes from the record. Soma paths and commands remain as one line per source under `Facts and gotchas`; the investigation's read-only and no-posting boundaries remain under `Guards`. The old own-record source forbade copying a secret or token seen in a transcript; that boundary remains under `Guards`, widened to every quoted record.

The model assignments, mandatory parallel investigators and synthesizer, substrate fallback narration, template overrides, fixed output sections and Preserve / Change / Avoid / Risk output are dropped with the workflow they served. There is no subagent instruction left to adapt. Repository-qualified evidence references, unavailable-source gaps and transcript evidence limits remain because they identify and qualify sources rather than prescribe the investigation.
