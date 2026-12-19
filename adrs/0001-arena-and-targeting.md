# ADR 0001 — Use a belt-scrolling arena with directional targeting

**Status** Draft

## Context

The player needs to pick an opponent in a crowd while still seeing the reach of a kick and the bend of a torso. The camera and movement plane determine what aiming, reach and contact mean.

## Proposal

Draw fighters side-on in Canvas 2D. Let them move continuously across the width and depth of the arena. Use three distinct quantities.

- Ground X measures movement left and right.
- Ground depth measures movement toward or away from the camera.
- Height above the floor describes a joint or strike relative to the fighter's feet.

Project the feet first, then draw the skeleton above that point. Draw farther fighters first and break depth ties by stable fighter ID. Use a simple ground shadow to show each footprint. Begin with a fixed camera that fits the test arena.

Resolve attacks in simulation coordinates. A fist drawn over a head at a different floor depth must still pass the depth and reach checks. Screen shake and pose blending have no effect on contact.

### Choosing a target

1. When an attack starts, read the direction saved with the command in [ADR 0004](0004-input.md). Use current positions to filter living opponents within the move's reach plus maximum lunge distance.
2. With directional input, keep opponents inside a tunable aim cone. Rank by alignment, then ground distance, then stable ID. With neutral input, prefer an eligible previous target in front, then the nearest opponent in front.
3. Lock the target for that move. Face left or right according to its X offset, retaining facing at equal X. During wind-up, step toward the chosen position within the move's travel budget. Stop at arena bounds and avoid passing through bodies.
4. Check actual contact during active ticks. The target may escape. If no target qualified, swing in place. A chained attack makes a fresh choice.

For the first prototype, each attack can damage at most one opponent. A locked attack can hit only that opponent. A free swing can hit the first opponent entering its strike volume, with stable ID breaking simultaneous ties.

## Alternatives and costs

A single horizontal line simplifies contact but limits surrounding tactics. A top-down view clarifies angles while compressing the silhouette of a standing fighter. The proposed view introduces occlusion and makes attacks straight into depth harder to read. A short alignment step may help. Avoid increasing invisible reach to disguise a poor pose.

## Checks

- Test a farther aligned target against a nearer off-axis target, including equal scores and neutral input.
- Walk two fighters across the same screen area at different depths. Verify that apparent overlap alone causes no damage.
- Aim directly up and down, then chain left to right between three enemies. If players repeatedly misread depth, try stronger floor cues or narrower staging before committing to this camera.
