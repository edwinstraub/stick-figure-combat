import type { Direction } from './movement'

const keys = new Map([
  ['KeyA', -1], ['ArrowLeft', -1],
  ['KeyD', 1], ['ArrowRight', 1],
])

export class Keyboard {
  private held = new Set<string>()
  private pressed = new Set<string>()

  handle(event: KeyboardEvent) {
    if (!keys.has(event.code)) return
    event.preventDefault()
    if (event.type === 'keyup') {
      this.held.delete(event.code)
    } else if (!event.repeat && !this.held.has(event.code)) {
      this.held.add(event.code)
      this.pressed.add(event.code)
    }
  }

  sample(): Direction {
    // Keep even a tap that began and ended between two updates.
    let left = false
    let right = false
    for (const [code, direction] of keys) {
      if (!this.held.has(code) && !this.pressed.has(code)) continue
      if (direction === -1) left = true
      else right = true
    }
    this.pressed.clear()
    return left === right ? 0 : left ? -1 : 1
  }

  clear() {
    this.held.clear()
    this.pressed.clear()
  }
}
