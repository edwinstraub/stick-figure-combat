# ADR 0010 — Keep one shared source of project guidance

**Status** Draft

## Context

The project brief already contains design pillars, stack constraints, open questions and working practices. Maintaining separate copies for multiple coding agents could lead to different tuning or verification rules.

## Proposal

Keep [CLAUDE.md](../CLAUDE.md) as the shared brief. If adopted, add a short root AGENTS.md directing agents to read that brief and consult the [decision index](README.md) for accepted decisions relevant to their task. Keep any tool-specific instructions in the corresponding entry point. This proposal leaves both entry points untouched.

Use the brief for current rules and the decision records for alternatives, rationale and evidence. Drafts remain proposals. When a record is accepted, update the brief and link the record in the same change.

### Proposed shared working practices

- Preserve combat behaviour outside the requested change. Identify deliberate changes in player-visible terms.
- Keep tuning changes separate from unrelated fixes. Record old and new values and the reason for a change.
- Add an abstraction when a concrete use case needs it. Keep the current playable milestone running while developing the next.
- Use Vitest for combat logic. For changes to feel, run the game and play the relevant encounter. Report what was tested, what was observed and what could not be verified.
- Keep setup, development and test commands current once the project has been scaffolded.

## Alternatives and costs

Duplicating the brief makes each file self-contained but risks divergence. Moving the full brief to a new neutral file would require changing the existing entry point. A short pointer preserves the current workflow at the cost of one additional read.

## Checks

After adoption, start from each entry point. Confirm that both lead to the same current rules, distinguish drafts from accepted decisions and identify the same verification steps. Check relative links after moving or renaming any record.
