# ADR 0008 — Inspect and tune the running combat simulation

**Status** Draft

## Context

A kick can look wrong because the aim selected the wrong enemy, the foot missed its authored pose, or the simulation rejected contact. Replaying a full fight after each edit makes those causes hard to separate.

## Proposal

Expose a development-only overlay and a small set of controls behind the Vite development flag. Read a snapshot of the same state and events used by the game. Keep changes explicit and separate from observation.

| Stage | Add | Question it answers |
| --- | --- | --- |
| Movement | Floor positions, facing, target marker, instant reset | Which fighter is selected and where are their feet? |
| Impact | Hitboxes, hurtboxes, current move, phase index, contact point, hit-stop remaining | Did the pose and the strike agree? |
| Duel | Pending command, saved direction, expiry, legal transitions | Why did the counter fire or expire? |
| Group | Slot owner, waiting order, intended contact tick | Who can attack next? |

Add pause, single-tick advance and slow motion by the impact milestone. Slow motion changes how often fixed ticks run. Single-step executes the normal tick once. A reset restores initial positions, health, input, event queues, timing and any simulation seed. Stop active sounds on reset.

For live tuning, edit a temporary copy of move data. Validate phase lengths and transition windows together. Apply edits at the next reset, keep the current run consistent and display which values differ from the baseline. Persist selected values through an intentional edit to the move definition. Avoid a second source of tuning defaults.

## Alternatives and costs

Console logs are cheap but lose spatial context. A separate simulator could drift from the playable build. An in-game overlay adds maintenance and can affect frame pacing, so keep it optional and compare the final feel with it hidden.

## Checks

Reproduce the punch trace in [ADR 0002](0002-combat-clock.md) by stepping one tick at a time. Compare the same input sequence at full speed and slow motion. Verify that resetting twice gives the same opening state, an invalid edit is rejected and a normal production build exposes no tuning controls.
