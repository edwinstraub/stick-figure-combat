export const hz = 60
export const walk = {
  speed: 184, // world units per second
  acceleration: 1450,
  braking: 1840,
  stride: 129, // distance between successive plants of the same foot
}

export type Direction = -1 | 0 | 1
export type Fighter = {
  state: 'idle' | 'walk'
  facing: -1 | 1
  x: number
  height: number
  velocity: number
  stride: number
}

export function createFighter(): Fighter {
  return { state: 'idle', facing: 1, x: 0, height: 0, velocity: 0, stride: 0 }
}

export function step(fighter: Fighter, direction: Direction, limit: number) {
  const target = direction * walk.speed
  const change = (direction ? walk.acceleration : walk.braking) / hz
  fighter.velocity += Math.max(-change, Math.min(change, target - fighter.velocity))
  const from = fighter.x
  fighter.x = Math.max(-limit, Math.min(limit, from + fighter.velocity / hz))
  if (Math.abs(fighter.x) >= limit) fighter.velocity = 0

  if (fighter.velocity === 0) {
    fighter.state = 'idle'
    return
  }
  const facing = fighter.velocity > 0 ? 1 : -1
  // Keep the planted foot on the same side of the body through a turn.
  if (fighter.facing !== facing) fighter.stride = (1.5 - fighter.stride) % 1
  if (fighter.state === 'idle') fighter.stride = Math.round(fighter.stride * 2) / 2
  fighter.facing = facing
  fighter.state = 'walk'
  fighter.stride = (fighter.stride + Math.abs(fighter.x - from) / walk.stride) % 1
}
