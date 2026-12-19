import type { Fighter } from './movement'

const tau = Math.PI * 2
const mix = (a: number, b: number, amount: number) => a + (b - a) * amount

// Absolute angles from vertical, in radians. The first half of each
// stride plants the foot, the second swings it forward with a bent knee.
const legKeys = [
  [0.64, 0.06], [0.46, -0.12], [0.29, -0.29], [0.12, -0.46],
  [-0.06, -0.64], [0.28, -1.04], [0.78, -0.97], [0.87, -0.41],
  [0.64, 0.06],
]

function leg(phase: number, weight: number, walk: number, side: number) {
  const index = phase * (legKeys.length - 1)
  const a = Math.floor(index)
  const angle = (joint: number) => mix(legKeys[a][joint], legKeys[a + 1][joint], index - a)
  const front = phase < 0.25 || phase >= 0.75
  const bend = 0.86 + 0.05 * weight
  const ankle = 0.04 - 0.033 * weight
  return {
    thigh: side * mix(front ? bend : -ankle, angle(0), walk),
    shin: side * mix(front ? ankle : -bend, angle(1), walk),
  }
}

export function pose(fighter: Fighter, time: number, walking: number) {
  const side = fighter.facing
  const weight = Math.sin(time * 3.2)
  const phase = fighter.stride
  const swing = Math.cos(phase * tau) * walking
  return {
    x: fighter.x, height: fighter.height, time, side, walking,
    lean: side * (0.16 + 0.055 * weight + 0.06 * walking),
    near: leg(phase, weight, walking, side),
    far: leg((phase + 0.5) % 1, weight, walking, side),
    elbow: side * (-0.36 - 0.4 * swing + 0.05 * weight),
    forearm: side * (1.01 - 0.19 * swing + 0.05 * weight),
    leadElbow: side * (1.07 + 0.36 * swing + 0.08 * weight),
    leadForearm: side * (0.45 + 0.2 * swing - 0.07 * weight),
  }
}

type Pose = ReturnType<typeof pose>

// Blend through a change in facing without delaying horizontal movement.
export function turn(from: Pose, to: Pose, t: number): Pose {
  const angle = (a: number, b: number) => mix(a, b, t)
  const leg = (key: 'near' | 'far') => ({
    thigh: angle(from[key].thigh, to[key].thigh),
    shin: angle(from[key].shin, to[key].shin),
  })
  return {
    ...to, near: leg('near'), far: leg('far'),
    lean: angle(from.lean, to.lean),
    elbow: angle(from.elbow, to.elbow),
    forearm: angle(from.forearm, to.forearm),
    leadElbow: angle(from.leadElbow, to.leadElbow),
    leadForearm: angle(from.leadForearm, to.leadForearm),
  }
}

export function drawFighter(ctx: CanvasRenderingContext2D, a: Pose, b: Pose, t: number) {
  const lerp = (x: number, y: number) => mix(x, y, t)
  const x = lerp(a.x, b.x)
  const time = lerp(a.time, b.time)
  const side = lerp(a.side, b.side)
  const lean = lerp(a.lean, b.lean)
  const ink = '#191420'
  const shade = '#392635'
  const red = '#ed3824'
  ctx.save()
  ctx.translate(x, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function line(color: string, width: number, x: number, y: number, endX: number, endY: number) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(endX, endY)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  function circle(x: number, y: number, r: number, color: string | CanvasGradient) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fillStyle = color
    ctx.fill()
  }

  ctx.scale(1, 0.105)
  const shadow = ctx.createRadialGradient(0, 0, 10, 0, 0, 99)
  shadow.addColorStop(0, '#1b0e1abc')
  shadow.addColorStop(1, '#1b0e1a00')
  circle(0, 0, 100, shadow)
  ctx.restore()
  ctx.save()
  ctx.translate(x, -lerp(a.height, b.height) - 6)
  ctx.lineCap = ctx.lineJoin = 'round'

  function joints(limb: 'near' | 'far') {
    const upper = lerp(a[limb].thigh, b[limb].thigh)
    const lower = lerp(a[limb].shin, b[limb].shin)
    const kx = 49 * Math.sin(upper), ky = 49 * Math.cos(upper)
    return { kx, ky, ax: kx + 49 * Math.sin(lower), ay: ky + 49 * Math.cos(lower) }
  }
  const near = joints('near'), far = joints('far')
  ctx.translate(0, -Math.max(near.ay, far.ay))
  function drawLeg({ kx, ky, ax, ay }: typeof near, color: string) {
    line(color, 15, 0, 0, kx, ky)
    line(color, 13, kx, ky, ax, ay)
    line(color, 12, ax, ay, ax + 13 * side, ay)
  }

  const sx = 56 * Math.sin(lean), sy = -56 * Math.cos(lean)
  function arm(upper: number, lower: number, color: string) {
    const ex = sx + 34 * Math.sin(upper), ey = sy + 34 * Math.cos(upper)
    const fx = ex + 38 * Math.sin(lower), fy = ey - 38 * Math.cos(lower)
    line(color, 13, sx, sy, ex, ey)
    line(color, 12, ex, ey, fx, fy)
    line('#d53228', 13, mix(ex, fx, 0.58), mix(ey, fy, 0.58), fx, fy)
    circle(fx, fy, 9.5, color)
  }
  drawLeg(far, shade)
  arm(lerp(a.leadElbow, b.leadElbow), lerp(a.leadForearm, b.leadForearm), shade)
  drawLeg(near, ink)
  line(ink, 18, 0, 0, sx, sy)
  line(ink, 14, sx, sy, sx + 7 * side, sy - 22)
  arm(lerp(a.elbow, b.elbow), lerp(a.forearm, b.forearm), ink)

  ctx.translate(sx + 9 * side, sy - 28)
  ctx.save()
  ctx.scale(side, 1)
  const flutter = Math.sin(time * 5) * 5
  const lift = lerp(a.walking, b.walking) * 17
  for (const [length, offset, color] of [[83, 14, red], [65, 33, '#bb2420']] as const) {
    const end = offset + flutter - lift
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(-17, -8)
    ctx.bezierCurveTo(-40, -15, -47, end + 4, -length, end - 7)
    ctx.bezierCurveTo(-48, end + 18, -38, -3, -17, 1)
    ctx.fill()
  }
  ctx.restore()
  circle(0, 0, 22, ink)
  line(red, 7, -20, -4.5 - 1.5 * side, 20, -4.5 + 1.5 * side)
  circle(-22 * side, -5, 5, '#d53228')
  ctx.restore()
}
