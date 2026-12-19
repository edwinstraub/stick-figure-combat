# ADR 0004 — Map keyboard and gamepad input to shared commands

**Status** Draft

## Context

Directional targeting needs the player's intended direction at the instant they ask for an attack. Reading a live stick when recovery ends can send a buffered punch toward a different opponent.

## Proposal

Keep browser input in device adapters. Give the simulation a movement vector and an ordered set of newly pressed actions for each tick. Each action carries its tick, action kind and direction at press time. The combat system owns legality and buffering under [ADR 0003](0003-commitment-and-defence.md).

| Intent | Keyboard trial | Standard gamepad trial |
| --- | --- | --- |
| Move and aim | W, A, S, D | Left stick |
| Light punch | J | West face button |
| Heavy kick | K | North face button |
| Counter | L | East face button |
| Dodge | Space | South face button |

- Queue keyboard transitions in order and ignore key repeat. Preserve a brief press and release between ticks.
- Poll the browser Gamepad API, compare against the previous sample and emit a press once. Reuse held state across catch-up ticks without replaying edges. Support standard mappings first.
- Normalize keyboard diagonals. Apply a radial stick dead zone, rescale the remaining range and cap vector length at one. Use equal units for both devices. Opposite keyboard directions cancel.
- Use the device that issued an action for its aim. For continuous movement use the most recently engaged device outside its dead zone. Never sum two devices' speeds.
- Clear stale input on focus loss or disconnection. Require a fresh press on return. Ignore gameplay shortcuts while a tuning field has focus.

Build the keyboard adapter first. Establish the shared format immediately and add gamepad support before evaluating group targeting. Record commands by simulation tick for repeatable combat tests.

## Alternatives and costs

Handling keys inside fighter logic is quick for a single demo but couples tests to browser events. A full input framework adds a dependency for a small action set. Two adapters keep the boundary small while requiring real-device checks for drift and button layout.

## Checks

Compare a keyboard diagonal with a fully tilted stick in the same direction. Queue a left punch, move right during recovery and confirm the punch still aims left. Try a short tap, held attack, focus loss and controller disconnect. Record hardware coverage explicitly if a controller is unavailable.
