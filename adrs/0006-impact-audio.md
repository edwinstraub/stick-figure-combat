# ADR 0006 — Layer recorded strikes with synthesized low-end impact

**Status** Draft

## Context

A swing should communicate effort even when it misses. On contact, the sound must reinforce the same instant as the pose, hit-stop and visible reaction. Repeated punches need variation without changing combat outcomes.

## Proposal

Use the Web Audio API directly. Begin with original or licence-cleared recordings for the swing and impact transient. Add a short synthesized bass layer with an envelope tuned to the move. Keep a source, creator, licence and attribution record for every imported sample. Use generated placeholders while suitable recordings are unavailable and label them as temporary.

| Simulation event | Audio response |
| --- | --- |
| Swing starts | Play one move-specific whoosh at the authored swing cue, even on a miss |
| Hit lands | Play one impact variation plus its bass layer, scaled by strength |
| Hit-stop begins | Briefly lower competing sounds and let the impact ring through |
| Swing misses | Let the whoosh end without an impact |

Initialize or resume audio on a user gesture and decode clips before the encounter. Dispatch contact audio from the same event that triggers the visual reaction. Start both layers together on the audio clock as soon as the event is delivered. Avoid an independent animation timer. Keep the event's attack ID and tick available for diagnosis.

Keep separate sound sets for punches and kicks, with light and heavy variants as those moves arrive. Select from several takes, avoid immediate repeats and apply small pitch and gain changes using audio-only randomness. Leave mix headroom for simultaneous effects.

## Alternatives and costs

All-synthetic sound reduces asset work but may need substantial tuning for convincing body impacts. Recordings alone simplify playback but make low-end weight harder to vary independently. Layering costs mixing time and requires tracking sample rights.

## Checks

Play the same move on a miss and a hit, then alternate punches and kicks with health bars hidden. Listen for extra impacts, repeated identical takes, clipping and sounds that lag the pose. Try headphones and small speakers. Event alignment can be logged. Perceived synchronization still needs a listening test because output latency varies by device.
