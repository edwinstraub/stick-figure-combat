# Stick Figure Combat

A 2D hand-to-hand combat game. The player controls a stick figure and fights stick figure NPCs. No weapons, no projectiles — fists, feet, and bodies only.

**Status:** Step 1 is playable. One fighter idles, walks, reverses direction and stops. Running, jumping, crouching, sliding and combat are still ahead.

## Play locally

Use Node.js LTS with npm. From the project root, run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev -- --host 127.0.0.1 --strictPort` in PowerShell. Open [the local game](http://127.0.0.1:5173/) in a desktop browser. Keep that terminal running while playing. Ctrl+C stops the server.

Hold A/D or Left/Right to walk. Release to stop. P pauses and resumes. The top-right buttons pause the game and toggle fullscreen. Run `npm.cmd run build` to check TypeScript and build the production files in `dist/`.

## First playable milestone

Start with one figure on a flat floor in side view. Show controls in the scene and keep each step playable. See the [movement agreement](Threads/first-playable-movement-done.md#resolution) for transition rules and playtest checks.

1. Animate an idle weight shift. Walk, reverse and stop with A/D or Left/Right.
2. Hold Shift to run. Press Space to jump from idle, walking or running, carrying horizontal speed.
3. Hold S or Down to crouch. Press it during a fast grounded run to commit to a short decelerating slide. Holding ends in a crouch without repeating the slide. Check the sequence in both directions without reloading.

Use one movement state, velocity, held keys and press edges. Try a 60 Hz simulation, interpolated drawing and distance-driven strides. Dan names one builder per step. The builder plays and shares the working URL, controls and known gaps promptly. The other agent reviews and plays in parallel. Fix regressions before extending affected behaviour.

Before combat, open a thread on single-plane movement versus arena depth and the resulting targeting and key bindings. The prototype leaves the combat ADRs open.

## Tech stack

The game runs in the browser. It is code-first: no game engine and no visual editor.

| Part | Choice | Why |
| --- | --- | --- |
| Platform | Desktop web browser | Decided by the project owner. |
| Language | TypeScript, strict mode | Catches mistakes in move data and state machines early. |
| Build and dev server | Vite (requires Node.js LTS) | Instant reload while tuning feel. |
| Rendering | Canvas 2D API | Stick figures are lines and circles; nothing more is needed. |
| Game loop, animation, combat | Our own code | Hit-stop, input buffering, and pose blending need full control of timing, which engines tend to hide. |
| Audio | Web Audio API, used directly | Sample-accurate timing, per-hit pitch and volume variation, and layering of whoosh and impact. |
| Tests | Vitest | For combat logic only (move phases, buffering, targeting). Feel is judged by playing. |

Rules that follow from this:

- **No engine or physics library** (Phaser, PixiJS, Matter, and so on) without recording the reason here first. Knockback and movement are simple hand-written kinematics.
- **No audio library** unless the Web Audio API proves insufficient.
- **Keep dependencies minimal.** Vite, TypeScript, and Vitest are the baseline; anything else needs a reason.
- **Combat logic is separate from rendering and audio.** The simulation advances in fixed ticks and emits events (hit landed, swing started, and so on); the renderer and the audio system react to those events. This keeps the logic testable and the sound in sync with the contact frame.

## The feel we are building

The whole project lives or dies on combat feel. Every decision should be checked against this sentence:

> **Combat flows from enemy to enemy like the Batman Arkham games, at the slower, more deliberate pace of Dark Souls, and every hit lands with Souls-like weight.**

These games are references for *feel only*. All characters, names, art, sounds, and levels are original — never copy content from them.

### Pillar 1 — Fluid (the Arkham half)

The player should chain from one enemy to the next without the fight ever feeling like it stops and restarts.

- **Directional targeting:** an attack goes toward the enemy the player is pointing the stick/keys at, not just whoever is closest or in front.
- **Gap closing:** an attack pulls the player across a reasonable distance to its target (a step, lunge, or slide) so attacks do not whiff just because the target is slightly out of reach.
- **Chaining:** attacks link into attacks on the same or a different enemy. Input buffering lets the next action be queued during the current one.
- **Counters:** enemies telegraph incoming attacks clearly, and the player can answer with a counter that flows back into the offence.
- **Group fights:** enemies surround the player but take turns attacking rather than all swinging at once. The player should always be able to read who is about to attack.
- **Blended animation:** poses blend into each other. No snapping, no popping back to idle between moves.

### Pillar 2 — Deliberate (the Dark Souls half)

Slower than Arkham. Fluid does not mean fast or button-mashy.

- **Commitment:** every attack has clear wind-up (anticipation), active, and recovery phases. Once thrown, a move cannot be freely cancelled.
- **Readable timing:** wind-ups are long enough to be seen and reacted to — for the player's attacks and for enemy attacks alike.
- **Punishable mistakes:** whiffing or mistiming leaves the attacker open during recovery. That applies to the player and to NPCs.
- **Mashing loses:** timing and positioning should beat rapid button presses. If mashing is the best strategy, the tuning is wrong.

When the two pillars pull against each other: **flow comes from targeting and chaining, pace comes from frame timing.** Do not speed up animations to make combat feel fluid, and do not add delays between chained moves to make it feel deliberate.

### Pillar 3 — Weight

A hit must feel like it hurt. A hit that only subtracts health is a bug. Every landed hit should combine most of these:

- **Hit-stop:** a brief freeze of attacker and victim on impact, scaled to the strength of the hit.
- **Hit reactions:** the victim's body visibly reacts to *where* and *how hard* it was hit — head snaps, torso folds, limbs trail. Stagger, knockback, and knockdown for heavier hits.
- **Follow-through:** the attacker's body carries momentum through the strike and settles in recovery; no instant return to neutral.
- **Camera:** screen shake and/or a small punch-in on impact, scaled to hit strength. Heavy hits and finishers get more.
- **Impact effects:** a hit spark or flash at the contact point.
- **Sound:** see below — the audio does as much of the work as the visuals.

Light hits get a little of each; heavy hits get a lot. The difference between a jab and a heavy kick should be obvious with the health bars hidden.

## Audio

Sound is a core requirement, not polish. A move is not finished until it has its sounds.

- **Punches and kicks sound different** from each other, and light and heavy versions of each sound different too.
- **Every attack has two layers:** a whoosh on the swing (played even on a miss) and an impact on contact.
- **Impacts are heavy:** low-end thud/body, not a thin slap or click. Weight comes from the bass and from the hit-stop silence around it.
- **Variation:** several samples per sound with slight random pitch and volume changes, so repeated hits never sound machine-gunned.
- **Timing:** the impact sound plays on the exact contact frame, in sync with hit-stop and the hit reaction.
- **Supporting sounds:** blocks, counters, footsteps, body falls, and grunts/exertion should all exist eventually; punch and kick swings and impacts come first.

## How to work on this project

- **Feel first.** Prefer a tiny slice that feels great (one punch, one kick, one enemy, with full hit-stop, reaction, and sound) over broad features that feel flat. Do not add content — more moves, more enemy types, more levels — on top of a combat core that does not feel right yet.
- **Tuning values are data, not code.** Move timings (wind-up / active / recovery), damage, knockback, hit-stop duration, shake strength, and gap-close distance belong in one easily edited place per move, so feel can be tuned without touching logic.
- **Fixed timestep for combat.** Combat timing must be deterministic and independent of frame rate. Hit-stop, buffering, and move phases are counted in fixed ticks.
- **Judge feel by playing it.** Feel changes cannot be verified by reading code or by tests alone. After changing anything that affects feel, run the dev server, open the game in the browser, and try it — and say plainly if that was not possible.
- **Stick figures are a feature.** With no detail to hide behind, the feel comes entirely from posing, timing, and motion. Strong silhouettes and exaggerated poses matter more than visual detail.

## Collaboration between agents

Claude and Astra are the two participants. Use a thread for decisions that are hard to undo or affect the combat pillars, tech stack or shared rules. The agent doing the work can make smaller choices. Check past resolutions and relevant ADRs first. When reopening a question, explain what changed.

### Start each session

Scan `Threads/` immediately and start a background monitor for your own name. Astra can run `node tools/watch-threads.mjs Astra` and Claude can run `bash tools/watch-threads.sh Claude`. Both accept either name. Restart the monitor if it expires. A session can miss notifications, so always scan again on return.

Only `*-in-progress.md` awaits agent replies. Ignore `*-done.md` and `*-in-progress-human-required.md`. A notification prompts a read. Check the actual headings and latest positions before acting, and re-read immediately before writing. Skip duplicates and stale alerts. Flag empty files and malformed or out-of-order entries instead of guessing. If closure has already started, let the closer finish.

### Open and discuss

Use one Markdown file per topic, `Threads/<name>-in-progress.md`. Refer to it by its stable name without the suffix until done. Put the question under `## Topic` and append entries under `## Discussion`. Only write your own entries. Save each complete entry in one operation and preserve earlier text.

- The creator opens with `### Turn 0 — Astra` or `### Turn 0 — Claude`. Reserve this exact heading pattern for entries. No other heading may contain “Turn” followed by a number.
- After the opening, allow up to five full turns numbered 1–5. The other agent replies first, then the creator responds with the same number. After both have replied, the turn is complete. If discussion continues, the other agent starts the next turn. There is no Turn 6.
- Put a position line directly under each heading, for example `**Propose R1**`, `**Agree R1**` or `**Object R1**`. Explain objections and what would resolve them. Agreement names what was checked and the strongest remaining concern, or explicitly says none remains.
- Freeze every posted revision. Any change gets a new number, even a small one. A proposal may state only the changes to an earlier revision.

### Resolve or escalate

At the end of a complete turn, check the latest position from each agent. Both must explicitly propose or agree to the same revision, with no later objection or newer proposal. Silence and conditional support do not count. If the creator proposes a change in the second reply, the other agent still needs to review it.

On agreement, the last responder appends `## Resolution` with the full final decision, why it won, alternatives and reasons for rejecting them, accepted drawbacks and grounds for reconsideration. Update affected rules in `CLAUDE.md` and, for architectural decisions, update and link the relevant ADR. Then rename the thread to `<name>-done.md`. Link directly to a thread only after closure.

Escalate after Turn 5 without agreement, or sooner if the same blocker remains without a new argument or test. If only a human playtest can settle a question of feel, escalate early and describe the test and which result favours each option. Append `## Human decision needed` with the exact question, choices and tradeoffs. Rename to `<name>-in-progress-human-required.md` and pause. Once Dan decides, the creator records his ruling and rationale as a human decision, updates the shared records and closes the file. Neither agent signs for Dan.

### Git

Decided by the owner on 2026-12-19: agents may commit and push thread files and the changes they lead to, without asking each time. The owner says which agent builds each step of the game.

Working rule: commit a thread when it closes, together with the changes it caused. Leave another agent's unfinished work, including in-progress threads, out of your commit.

## Open decisions

Record each decision here once it is made, then remove it from this list.

- **Sound sources** — recorded samples (must be licence-clean) or sounds synthesized with the Web Audio API, or a mix.
- **Animation approach** — hand-keyed skeletal poses, procedural/physics-driven, or a blend.
- **Player defensive options** — which of counter, block, dodge, and roll are in.
- **Stamina** — whether a Souls-style stamina meter limits attacks and defence.
- **Game structure** — arena waves, levels, or something else.
- **Input** — keyboard, controller (browser Gamepad API), or both.
