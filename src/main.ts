import { drawFighter, pose, turn } from './fighter'
import { Keyboard } from './input'
import { createFighter, hz, step } from './movement'
import { floor, height, paintScene, petals } from './scene'

const scene = document.querySelector<HTMLCanvasElement>('#scene')!
const game = document.querySelector<HTMLCanvasElement>('#game')!
const ctx = game.getContext('2d')!
const overlay = document.querySelector<HTMLElement>('#overlay')!
const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!
const input = new Keyboard()
const fighter = createFighter()
let limit = 0
let scale = 1
let time = 0
let walking = 0
let current = pose(fighter, time, walking)
let previous = current
let turnStart = current
const turnTicks = 6
let turnAge = turnTicks

function resize() {
  const ratio = window.devicePixelRatio || 1
  for (const canvas of [scene, game]) {
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
  }
  paintScene(scene.getContext('2d')!)
  scale = Math.min(game.height / height * 1.14, game.width / 550)
  limit = game.width / scale / 2 - 88
  fighter.x = Math.min(limit, Math.max(-limit, fighter.x))
  previous = current = pose(fighter, time, walking)
}

let last = performance.now()
let elapsed = 0
const tick = 1 / hz
function frame(now: number) {
  if (overlay.hidden && !document.hidden) {
    elapsed += Math.max(0, Math.min(0.1, (now - last) / 1000))
    // Rounding at an exact tick boundary must not defer an input by a frame.
    while (elapsed + 1e-9 >= tick) {
      previous = current
      step(fighter, input.sample(), limit)
      time += tick
      walking = Math.min(1, Math.max(0, walking + (fighter.state === 'walk' ? 0.16 : -0.12)))
      current = pose(fighter, time, walking)
      if (previous.side !== current.side) {
        turnStart = previous
        turnAge = 0
      }
      if (turnAge < turnTicks) current = turn(turnStart, current, ++turnAge / turnTicks)
      elapsed = Math.max(0, elapsed - tick)
    }
  }
  last = now
  const alpha = elapsed / tick
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, game.width, game.height)
  ctx.setTransform(game.width / 1440, 0, 0, game.height / height, 0, 0)
  petals(ctx, time + elapsed)
  ctx.setTransform(scale, 0, 0, scale, game.width / 2, game.height * floor / height)
  drawFighter(ctx, previous, current, alpha)
  requestAnimationFrame(frame)
}

const keycaps = new Map(Array.from(document.querySelectorAll<HTMLElement>('kbd'),
  el => [el.dataset.key!, el]))
function releaseKeys() {
  input.clear()
  keycaps.forEach(el => el.classList.remove('down'))
  last = performance.now()
}
function togglePause() {
  releaseKeys()
  overlay.hidden = !overlay.hidden
  document.querySelector('header')!.inert = !overlay.hidden
  if (!overlay.hidden) document.querySelector<HTMLButtonElement>('#resume')!.focus()
}
document.querySelector('#pause')!.addEventListener('click', togglePause)
document.querySelector('#resume')!.addEventListener('click', togglePause)
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.addEventListener('click', () => {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen()
})
document.addEventListener('fullscreenchange', () => {
  fullscreen.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreen.setAttribute('aria-label', fullscreen.title)
})
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
  if (event.code === 'KeyP' || (!overlay.hidden && event.code === 'Escape')) togglePause()
  else if (overlay.hidden) {
    input.handle(event)
    keycaps.get(event.code)?.classList.add('down')
  }
})
window.addEventListener('keyup', event => {
  input.handle(event)
  keycaps.get(event.code)?.classList.remove('down')
})
window.addEventListener('blur', releaseKeys)
document.addEventListener('visibilitychange', releaseKeys)
window.addEventListener('resize', resize)
resize()
requestAnimationFrame(frame)
