# ADR 0002 — Advance combat at 60 fixed ticks per second

**Status** Draft

## Context

The brief already requires deterministic fixed ticks. Move authors still need a tick rate, phase boundaries and a clear rule for which clocks stop on contact.

## Proposal

Accumulate elapsed time and run one simulation step per 1/60 second due. Render between completed states. Treat tab suspension as a pause, clear held and queued input, and discard hidden time on resume. Never simulate a backlog of attacks on return.

Use integer ticks for each phase. A phase with length N occupies indices 0 through N−1. A move starting on tick 0 spends that tick at wind-up index 0. For each tick, collect commands, choose legal transitions, advance movement, collect contacts from the same world state, resolve them in stable order, then advance eligible phase clocks. Allow simultaneous strikes to trade. Emit each event once, even if several ticks precede one render.

### First tuning pass

| Move | Wind-up | Active | Recovery | Uninterrupted total | Hit-stop on contact |
| --- | ---: | ---: | ---: | ---: | ---: |
| Light punch | 8 | 3 | 12 | 23 ticks, about 383 ms | 3 ticks |
| Heavy kick | 18 | 5 | 24 | 47 ticks, about 783 ms | 7 ticks |

Store these values with the move's reach, travel, damage, knockback, camera response and legal transitions. Derive totals. Tune the values by playing.

### Contact and hit-stop

Record the hit and emit its contact event immediately. Show the contact pose and initial reaction, then freeze both participants for the next N ticks. Hold their movement, phase progression, reaction timers and input expiry. Resume from the next eligible state after the freeze. Other fighters continue. A frozen participant cannot deal or receive another hit during the freeze.

Keep sampling commands during hit-stop. The latest eligible press can replace a queued command under [ADR 0003](0003-commitment-and-defence.md). Use a per-attack hit record to prevent duplicate damage. Preserve contact presentation when several simulation ticks run before a draw. Camera and audio variation must never consume the simulation's random sequence.

## Alternatives and costs

A 30 Hz clock has coarser timing. A 120 Hz clock doubles the number of steps to process. Global hit-stop would simplify coordination but would also freeze distant opponents. Local hit-stop requires the [enemy coordinator](0007-enemy-coordination.md) to account for frozen actors.

## Checks

An uninterrupted punch winds up on ticks 0–7, strikes on 8–10 and recovers on 11–22. If it hits on tick 8, ticks 9–11 freeze both fighters. The next active tick is 12 and uninterrupted recovery begins on 14. Assert one impact event and one damage application.

Replay identical tick-stamped commands with simulated 30, 60 and 144 Hz rendering. Compare phase traces, targets, health and event ticks. Separately play the same encounter at each available refresh rate to judge responsiveness.
