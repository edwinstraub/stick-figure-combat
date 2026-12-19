# ADR 0009 — Validate combat in a resettable arena before expanding

**Status** Draft

The [first playable milestone](../Threads/first-playable-movement-done.md#resolution) has a narrower scope than the arena proposal below. Try idle and walking, then running and jumping, then crouching and sliding on a single plane. Defer the diagonal check until movement in depth is available. Revisit the movement plane before combat.

## Context

One opponent is enough to evaluate weight. It takes several to evaluate target switching and attack coordination. Building levels before those tests would make each change harder to assess.

## Proposal

Use one small arena and a few encounter presets. A preset describes spawn positions, enemy behaviour and initial state. Reuse the same movement, collision, input and rendering code in every preset. Start with a stationary dummy, then a duel, then a three-enemy fight. After those work, try short waves by reusing the encounter setup.

| Milestone | Playable scope | Evidence to seek before expanding |
| --- | --- | --- |
| 1. Movement | One fighter, floor, stance, turning and stepping | Turns read clearly, feet stay planted and diagonal movement is controlled |
| 2. Impact | Dummy, light punch, heavy kick, sound, reactions, hit-stop and camera response | With health bars hidden, hits differ in weight and misses are obvious |
| 3. Duel | One attacker with a readable warning, counter and directional dodge | Timed defence works, a missed kick can be punished and repeated presses lose to deliberate play |
| 4. Group | Three enemies, directional chains and coordinated attacks | A player can choose the next target and identify the next threat |
| 5. Refinement | Repeatable encounters with tuning controls hidden during evaluation | Moving between targets feels continuous while individual strikes retain weight |
| 6. Expansion | Short arena waves, followed by selected new content | Later waves reveal new positioning decisions while preserving readable warnings |

After a change to feel, play the affected preset in the browser. Note the build or tuning change, input device, what happened and what remains uncertain. If playtesting is unavailable, state that explicitly. Keep the current milestone playable while investigating a weak result.

## Alternatives and costs

A full level would test traversal earlier. An isolated training dummy would be cheaper but could hide problems with group fights. A reusable arena limits environment work and leaves campaign structure, progression and the final wave format open.

## Review point

After group combat works, decide whether repeated arena waves are enjoyable enough to anchor the game. If the arena cannot expose crowding, boundaries or depth ambiguity, vary spawn layouts and floor dimensions before adding more enemy types.
