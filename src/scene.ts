// Paint the scenery once per resize. A fixed seed keeps each ridge,
// branch and paving stone in place as the viewport changes.
export const floor = 610
export const height = 810

export function paintScene(c: CanvasRenderingContext2D) {
  let seed = 41
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const width = 1440
  c.setTransform(c.canvas.width / width, 0, 0, c.canvas.height / height, 0, 0)
  function gradient(y: number, end: number, ...colors: string[]) {
    const fill = c.createLinearGradient(0, y, 0, end)
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
    return fill
  }
  function poly(color: string | CanvasGradient, ...points: number[]) {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function oval(x: number, y: number, rx: number, ry: number, color: string, rotation = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2)
    c.fill()
  }

  c.fillStyle = gradient(0, 500, '#74465d', '#db7070', '#ff9c69', '#ffcf88', '#ffe6ad')
  c.fillRect(0, 0, width, height)
  const light = c.createRadialGradient(956, 285, 60, 956, 285, 520)
  light.addColorStop(0, '#fff499bd')
  light.addColorStop(0.35, '#ffb85969')
  light.addColorStop(1, '#ff8b4800')
  c.fillStyle = light
  c.fillRect(0, 0, width, 600)
  // Long bands of cloud, with broken, sunlit lower edges.
  for (let i = 0; i < 47; i++) {
    const x = random() * width, y = 35 + random() * 300
    const size = 60 + random() * 260
    const color = y < 190 ? '#ffb08725' : '#fff1aa48'
    for (let n = 0; n < 7; n++) {
      const start = x + random() * size * 0.6
      const base = y + random() * 12
      poly(color, start - size * 0.6, base, start, base - random() * 9, start + size * random(), base - 2)
    }
  }
  // Keep the sun circular on wide displays.
  const aspect = c.canvas.height / c.canvas.width * width / height
  oval(956, 284, 99 * aspect, 99, '#fff8cd')
  for (let i = 0; i < 10; i++) {
    const y = 286 + random() * 80
    oval(990 + random() * 170, y, 60 + random() * 142, random() * 3, '#ffbf7866')
  }
  for (const [x, y, s] of [[612, 244, 1], [650, 227, 0.68], [579, 218, 0.71], [684, 202, 0.45], [628, 196, 0.38]]) {
    poly('#64384a', x - s * 15, y - 6 * s, x - 5 * s, y - 5 * s, x, y,
      x + 7 * s, y - 6 * s, x + 15 * s, y - 7 * s, x, y + 3 * s)
  }

  function pine(x: number, y: number, size: number, color: string) {
    poly(color, x, y - size, x - size * 0.035, y, x + size * 0.035, y)
    for (let i = 1; i < 8; i++) {
      const base = y - size + size * i / 9
      const spread = size * (i + 1) * 0.027
      poly(color, x, base - size * 0.16, x - spread, base + 3, x, base, x + spread, base + 2)
    }
  }
  function ridge(points: number[], dark: string, mist: string, trees = 0) {
    const outline: number[] = []
    let last = 0
    for (let x = 0; x <= width; x += 4) {
      const p = x / width * (points.length - 1)
      const j = Math.min(points.length - 2, Math.floor(p))
      last = last * 0.84 + (random() - 0.5) * 8
      const y = points[j] + (points[j + 1] - points[j]) * (p - j) + last
      outline.push(x, y)
      if (trees && random() < 0.8) pine(x, y + 8, trees * (0.25 + random()), dark)
    }
    const top = Math.min(...points)
    poly(gradient(top, 578, dark, mist), 0, floor, ...outline, width, floor)
  }
  ridge([294, 335, 295, 371, 316, 366, 299, 358, 402, 375, 345, 388, 310, 349, 261, 319, 250],
    '#cd7365', '#ffd99b')
  ridge([323, 384, 334, 407, 363, 421, 392, 440, 413, 447, 411, 372, 392, 330, 377],
    '#af5660', '#ffcd91')
  ridge([342, 386, 431, 414, 458, 472, 504, 476, 460, 405, 430, 382, 352],
    '#944657', '#ffc692', 17)

  // A hillside temple, seen through the haze.
  function temple(x: number, y: number, size: number) {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    const wall = '#673448', tile = '#49273d'
    for (let i = 0; i < 4; i++) {
      const w = 88 - 9 * i, base = -i * 43
      c.fillStyle = wall
      c.fillRect(-w * 0.55, base - 36, w * 1.1, 49)
      for (let k = -3; k <= 3; k++) {
        c.fillStyle = k % 2 ? '#f49a63' : '#a8514a'
        c.fillRect(k * w / 7 - 2, base - 20, 4, 10)
      }
      c.fillStyle = tile
      c.fillRect(-w * 0.68, base - 6, w * 1.36, 4)
      c.beginPath()
      c.moveTo(-w, base - 43)
      c.quadraticCurveTo(-w * 0.73, base - 29, 0, base - (i === 3 ? 79 : 60))
      c.quadraticCurveTo(w * 0.73, base - 29, w, base - 43)
      c.lineTo(w - 12, base - 32)
      c.quadraticCurveTo(0, base - 21, -w + 12, base - 32)
      c.fill()
    }
    poly(tile, -4, -198, 0, -250, 4, -198)
    for (let i = 0; i < 5; i++) oval(0, -209 - 5 * i, 6 - i * 0.6, 1.8, tile)
    c.restore()
  }
  temple(245, 427, 0.94)
  temple(389, 463, 0.48)
  ridge([358, 421, 410, 442, 467, 524, 559, 518, 513, 461, 449, 393, 327],
    '#512d46', '#eea37f', 38)
  for (let i = 0; i < 39; i++) {
    const x = random() * width
    oval(x, 492 + random() * 84, random() * 225, random() * 6, '#ffdaa127')
  }
  ridge([389, 456, 509, 517, 570, 597, 606, 575, 542, 525, 458, 405, 378],
    '#311e35', '#995066', 58)
  for (let i = 0; i < 90; i++) {
    const x = random() * width
    pine(x, 614, (12 + random() * 190) * Math.pow(Math.abs(x - 720) / 720, 2), '#342039')
  }

  // Branches frame the sky, leaving the central play area clear.
  function branch(x: number, y: number, angle: number, length: number, depth: number) {
    const ex = x + Math.cos(angle) * length, ey = y + Math.sin(angle) * length
    const r = length * 0.095
    poly('#29172a', x, y - r, ex, ey - r * 0.6, ex, ey + r * 0.6, x, y + r)
    if (depth > 0) {
      for (const shift of [-0.62, 0, 0.58]) {
        branch(ex, ey, angle + shift + (random() - 0.5) * 0.62, length * (0.53 + 0.28 * random()), depth - 1)
      }
    } else {
      const palette = ['#411c30', '#702336', '#ab3436', '#d84c32']
      for (let n = 0; n < 45; n++) {
        const dx = (random() - 0.5) * 86, dy = (random() - 0.5) * 35
        oval(ex + dx, ey + dy, 3 + random() * 7, 1 + random() * 3,
          palette[Math.floor(random() * 2 + (dy > 8 ? 2 : 0))], random() * 2 - 1)
      }
    }
  }
  branch(1515, 151, 3.43, 175, 4)
  branch(1455, 30, 2.92, 130, 3)

  // Haze separates the fighter's dark limbs from the nearest trees.
  c.fillStyle = gradient(372, 581, '#ffb17a00', '#ffbc853b', '#ffd295a6')
  c.fillRect(0, 372, width, 209)

  // The terrace has a bright back edge and a darker face below the feet.
  c.fillStyle = gradient(581, 674, '#ffbb77', '#b86a58', '#764050')
  c.fillRect(0, 581, width, 93)
  c.fillStyle = gradient(670, 810, '#412536', '#211827', '#160f1d')
  c.fillRect(0, 670, width, 140)
  for (let i = -10; i <= 10; i++) {
    const x = 720 + i * 113
    poly('#5a3040a8', x, 581, x + i * 48, 670, x + i * 48 + 5, 670, x + 2, 581)
    poly('#190f2166', x + i * 48, 670, x + i * 48 + 5, 670, x + i * 48 + 5, 810, x + i * 48, 810)
  }
  for (const y of [593, 621, 669, 686, 712]) {
    c.fillStyle = '#31152a99'
    c.fillRect(0, y, width, 3)
    c.fillStyle = '#ffcb802e'
    c.fillRect(0, y + 3, width, 2)
  }
  for (let i = 0; i < 1300; i++) {
    c.fillStyle = random() > 0.5 ? '#3d1c301f' : '#ffd19b26'
    c.fillRect(random() * width, 583 + random() * 87, random() * 42, random() * 2)
  }
  for (let i = 0; i < 87; i++) {
    const x = (random() < 0.5 ? 0 : width) + (random() - 0.5) * 1000
    oval(x, 585 + random() * 80, 2 + random() * 6, 2, random() < 0.5 ? '#b5352c' : '#782339', random() - 0.5)
  }
}

export function petals(c: CanvasRenderingContext2D, time: number) {
  c.fillStyle = '#bb2e29cb'
  for (let i = 1; i < 30; i++) {
    const y = (time * (19 + i % 9) + 171 * i) % 650 - 30
    const x = 1480 - (i * 347 + time * (29 + i % 7) + 26 * Math.sin(i + time)) % 1520
    c.beginPath()
    c.ellipse(x, y, 2 + i % 5, 0.5 + 2 * Math.abs(Math.sin(i + time * 2)), time + i, 0, Math.PI * 2)
    c.fill()
  }
}
