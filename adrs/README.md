# Stick Figure Combat decision records

All ten records are **drafts**. [CLAUDE.md](../CLAUDE.md) remains the project brief. These proposals explore its open questions and leave the existing stack in place. No playtest results have been collected.

## Review order

Start with the three choices that most affect the first playable fight.

| Record | Proposed decision | First check |
| --- | --- | --- |
| [0001](0001-arena-and-targeting.md) | Move on a continuous arena floor and draw fighters side-on | Can you strike past a nearer opponent in a different direction? |
| [0002](0002-combat-clock.md) | Run combat at 60 ticks per second with local hit-stop | Does the same input sequence produce the same contact ticks at different render rates? |
| [0003](0003-commitment-and-defence.md) | Reward hits with earlier chains and keep misses punishable | Can a player explain why a counter succeeded or failed? |

Then review the supporting decisions as the prototype reaches each milestone.

| Record | Proposed decision | First needed |
| --- | --- | --- |
| [0004](0004-input.md) | Map keyboard and gamepad to the same combat commands | Movement |
| [0005](0005-animation.md) | Blend hand-keyed poses with procedural adjustments | Movement |
| [0006](0006-impact-audio.md) | Layer cleared recordings and synthesized impact sounds | Impact |
| [0007](0007-enemy-coordination.md) | Let one enemy at a time commit to a strike | Duel and group combat |
| [0008](0008-combat-tools.md) | Build development controls around the real simulation | Incrementally, starting with movement |
| [0009](0009-playable-milestones.md) | Use a small arena and playable milestones to decide when to expand | Project planning |
| [0010](0010-project-guidance.md) | Keep shared agent guidance in one place | When adopting a second agent entry point |

## How to decide

Review each record independently. Acceptance means agreement on an approach. The example timings and thresholds remain tunable. An accepted combat clock, for instance, does not commit the game to an eight-tick punch wind-up.

When adopting a proposal, mark it **Accepted**, add the date and rationale, and update the corresponding rule or open question in [CLAUDE.md](../CLAUDE.md). Record any playtest evidence separately from assumptions. Mark declined proposals **Rejected** with a reason. If a later decision replaces an accepted one, link both records and mark the older one **Superseded**.
