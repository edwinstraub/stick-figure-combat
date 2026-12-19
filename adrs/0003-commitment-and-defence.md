# ADR 0003 — Give landed attacks earlier follow-ups and preserve recovery on misses

**Status** Draft

## Context

A player kicks just as a second enemy winds up. Whether a counter can interrupt that kick determines how much the player risks by attacking. The rule must be predictable from the action on screen.

## Proposal

Use a counter and a directional dodge for the first duel. Defer held block, a separate roll and stamina. Start by measuring how well recovery, positioning and counter timing discourage repeated attacks.

| Current state | Voluntary transitions |
| --- | --- |
| Ready | Start an attack, counter or directional dodge |
| Wind-up, active or hit-stop | Queue a command only |
| Recovery after a hit | Chain or counter once the move's respective window opens |
| Recovery after a miss | Finish recovery before starting any command |
| Stagger, knockdown, missed counter or dodge recovery | Finish the reaction or recovery before acting |

Enemy hits can interrupt a vulnerable move. Clear buffered actions on forced interruption. A chain enters the next wind-up directly and selects a new target. Dodge starts only from ready, moves a short distance and relies on leaving the strike volume. Give it no invulnerability for the first test.

### Starting windows

Count recovery from index 0 as in [ADR 0002](0002-combat-clock.md). After a hit, try opening punch chains at index 6 and counters at 8. For the heavy kick, try 12 and 16. Keep these four values in move data. A miss always costs the full 12 or 24 recovery ticks.

Use one pending command. Try a lifetime of six unfrozen actor ticks, including the first unfrozen opportunity to act. A fresh press replaces an older command. Resolve simultaneous presses in the order counter, dodge, heavy kick, light punch. Consume a command once at its first legal opportunity. Holding a button never repeats it.

A counter starts a short stance. Try five active ticks followed by twelve recovery ticks on failure. If the telegraphed attacker would connect during the stance, intercept that strike, stagger the attacker and permit a direct attack follow-up. The counter alone deals no damage. An early counter can expire before contact.

### Example

A counter pressed at heavy-kick recovery index 14 after a hit waits until index 16. It can intercept a strike on that tick. After a miss, the same press expires before recovery ends. A strike on index 16 punishes the miss. Enemy scheduling in [ADR 0007](0007-enemy-coordination.md) should preserve that distinction.

## Alternatives and costs

Free cancellation removes much of the risk of a heavy kick. Mandatory full recovery on every hit makes switching opponents sluggish. Conditional windows reward accuracy but require unmistakable contact feedback. A stamina meter would add another balancing variable before the cost of a miss is understood.

## Checks

Test each window one tick before, on and after its boundary, including buffered inputs during hit-stop. Compare deliberate play with repeated button presses in a duel and a group. If repeated dodges or strikes dominate, tune exposure and travel first. Revisit stamina if those changes damage flow without restoring a meaningful cost.
