# ADR 0005 — Blend hand-keyed skeletal poses with procedural motion

**Status** Draft

## Context

A stick figure has few visual cues beyond posture, timing and contact. A heavy kick needs a planted support foot and a readable shift of body weight. Group combat also demands quick turns and smooth transitions between moves.

## Proposal

Start with a small articulated rig rooted at the pelvis. Define the torso, head, upper and lower arms, hands, thighs, shins and feet using fixed segment lengths. Author joint angles and pelvis offsets in TypeScript data. Mirror poses for left and right facing.

1. Key anticipation, extension, contact and follow-through against the move phases in [ADR 0002](0002-combat-clock.md). A punch starts at the feet and hips before the shoulder and fist extend.
2. Sample the pose at simulation phase time. Blend from the last displayed pose into the next action without routing through idle. Keep a strong contact pose even when a transition is short.
3. Add bounded torso lean and simple two-link inverse kinematics for a planted foot where sliding is visible. Release the foot when the move calls for a step. Clamp unreachable goals.
4. Drive reaction direction, body region and strength from the contact event. Begin with keyed reactions. Add procedural limb follow-through or a brief damped collapse only if knockdowns need it.

The simulation owns floor movement, strike volumes and damage. Animation reads those values. Render interpolation, leg corrections and camera offsets cannot change a hit. Freeze the contact pose during hit-stop. Use the [combat overlay](0008-combat-tools.md) to compare the visible striking limb with its volume.

## Alternatives and costs

Pure keyframes offer precise silhouettes but need many variants for turning and alignment. A physics-driven body is harder to direct at a specific contact tick. The hybrid needs clear ownership of motion and careful limits on corrections. Defer a general-purpose animation editor, physics engine and full ragdoll.

## Checks

Watch a punch, a missed kick and a punch-to-kick chain at normal speed and in single steps. Check both facings. Look for planted-foot drift, stretched limbs, an idle frame between moves and visible contact outside the strike volume. With sound and health bars off, a viewer should still distinguish a jab from a heavy kick.
