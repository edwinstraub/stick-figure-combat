# ADR 0007 — Coordinate enemy attacks with one shared attack slot

**Status** Draft

## Context

Three enemies should create pressure from different directions while keeping the next threat readable. A player already committed to a successful move needs a chance to respond. A missed heavy kick should still carry risk.

## Proposal

Use a small encounter coordinator. Each enemy owns movement, its move phases and reactions. The coordinator decides who may begin a telegraph.

1. Eligible enemies have a clear approach, a visible silhouette and a move that can reach from their intended position. Others reposition, maintain separation and avoid covering the attacker.
2. Among eligible enemies, prefer the longest waiting, then the shorter approach and finally stable ID. A fighter that just attacked goes to the back of the queue.
3. Reserve the slot from telegraph start through the final active tick. Show anticipation in the pose. Lock the attack direction at a move-defined point so a well-timed dodge can leave its path.
4. Release the slot on interruption, defeat or completion of active ticks. Recovery still prevents that enemy from attacking again. A new attacker must show its own full telegraph.

### Protect the warning, preserve the risk

Before granting the slot, project the earliest contact against the player's current commitment. For confirmed hits, allow time to reach a legal counter window. While the outcome is unresolved, use the successful-hit path, including its hit-stop. For a known miss, allow the incoming strike to catch recovery. Start with a minimum visible warning per enemy move.

Once the warning begins, keep its timing. A new player attack during a clear warning can be punished. Freeze the attacker's own phase only under [ADR 0002](0002-combat-clock.md). Check for attacks wasted against frozen fighters during group tests and adjust scheduling if needed.

## Alternatives and costs

Independent timers allow overlapping attacks. A rigid round-robin can select a distant or obscured enemy. One slot makes threats legible but risks obvious waiting or permanent safety during long chains. Tune approach and warning timing before allowing additional attackers.

## Checks

Simulate three eligible enemies, interrupt the first during wind-up and remove the second mid-attack. Verify slot release, stable selection and no overlapping enemy wind-ups or active ticks. Play a three-enemy fight and check whether the next attacker is visible, a whiff can be punished and repeated successful attacks cannot indefinitely suppress every warning.
