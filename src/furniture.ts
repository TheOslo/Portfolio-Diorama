import { setSection, add, barrier, box, frame, oak, prop, snow, trim } from './model.ts'
import { planter } from './garden.ts'

const wood = '#bd7843',
  orange = '#ff731c',
  leaf = '#749928',
  teal = '#28888e',
  charcoal = '#232e3d'

function cushion(color: string, x: number, y: number, z: number, w: number, h: number, d: number, lean = 0) {
  add('soft', color, [x, y + h / 2, z], [w, h, d], [lean, 0, 0])
}
function legs(x: number, z: number, w: number, h: number, d: number, size: number, color = wood) {
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(color, x + a * (w / 2 - size), 0, z + b * (d / 2 - size), size, h, size)
}

function books(x: number, y: number, z: number, alongZ = false) {
  const covers = [orange, '#994429', trim, '#286373']
  covers.forEach((color, i) => {
    const u = i * 0.09
    box(
      color,
      alongZ ? x : x + u,
      y,
      alongZ ? z + u : z,
      alongZ ? 0.22 : 0.084,
      0.34 - (i % 3) * 0.04,
      alongZ ? 0.084 : 0.22,
    )
  })
}

function wallArt(z: number, sun: string, hill: string) {
  // Shallow relief on the east wall of the main wing.
  box('#834925', 0.17, 1.18, z, 0.06, 1.26, 0.95)
  box(trim, 0.13, 1.23, z, 0.024, 1.16, 0.85)
  add('disc', sun, [0.11, 2.07, z + 0.12], [0.32, 0.014, 0.32], [0, 0, Math.PI / 2])
  add('peak', hill, [0.093, 1.6, z - 0.09], [0.024, 0.56, 0.53])
  add('peak', '#598039', [0.079, 1.5, z + 0.13], [0.024, 0.36, 0.45])
}

function kitchen() {
  prop('#ede8db', -2.28, -6.86, 3.13, 0.88, 0.82)
  box(oak[1], -2.28, 0.88, -6.86, 3.19, 0.09, 0.87)
  for (let i = 0; i < 4; i++) {
    const x = -3.45 + i * 0.78
    box(trim, x, 0.1, -6.43, 0.76, 0.75, 0.04)
    box(frame, x, 0.74, -6.39, 0.28, 0.036, 0.05)
  }
  box('#8398a1', -2.89, 0.97, -6.85, 0.75, 0.024, 0.46)
  box(frame, -2.89, 0.994, -6.85, 0.64, 0.01, 0.36)
  box(frame, -2.89, 0.97, -7.11, 0.046, 0.34, 0.046)
  box(frame, -2.89, 1.29, -6.99, 0.046, 0.05, 0.27)
  box(frame, -2.89, 1.22, -6.87, 0.046, 0.08, 0.046)
  box(charcoal, -1.4, 0.972, -6.86, 0.81, 0.028, 0.5)
  add('pot', orange, [-1.45, 1.12, -6.85], [0.36, 0.25, 0.36])
  add('disc', charcoal, [-1.45, 1.26, -6.85], [0.38, 0.04, 0.38])
  box(wood, -1.45, 1.28, -6.85, 0.1, 0.053, 0.08)
  box(trim, -2.09, 0.48, -6.37, 0.35, 0.48, 0.03)
  for (const h of [0.54, 0.61]) box(orange, -2.09, h, -6.35, 0.35, 0.028, 0.012)
  planter(-3.58, 0.97, -6.92, 0.32)
  box(oak[0], -1.69, 2, -7.08, 1.63, 0.072, 0.41)
  for (const [i, c] of [wood, trim, orange].entries()) {
    add('disc', c, [-2.29 + i * 0.29, 2.22, -7.07], [0.21, 0.29, 0.21])
    add('disc', wood, [-2.29 + i * 0.29, 2.38, -7.07], [0.22, 0.034, 0.22])
  }
  planter(-1.14, 2.075, -7.06, 0.31)
  barrier(-0.26, -6.75, 0.91, 1)
  cushion('#75bcac', -0.26, 0.04, -6.75, 0.91, 2.17, 1)
  for (const [h, size] of [
    [0.06, 1.35],
    [1.44, 0.77],
  ]) {
    cushion('#96dfc9', -0.26, h, -6.29, 0.89, size, 0.17)
    cushion(trim, -0.49, h < 1 ? 1.24 : 1.55, -6.17, 0.29, 0.056, 0.09)
  }

  // Keep the table, chairs and overhead pendant within the original footprint.
  box(oak[0], -2.32, 0.78, -3.79, 1.21, 0.115, 2.22, true)
  legs(-2.32, -3.79, 1.21, 0.78, 2.22, 0.092)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = -2.32 + s * 0.84,
        z = -3.79 + t * 0.55
      box(wood, x, 0.41, z, 0.55, 0.08, 0.54, true)
      cushion(trim, x, 0.49, z, 0.54, 0.078, 0.54)
      box(oak[1], x + s * 0.24, 0.75, z, 0.075, 0.29, 0.54)
      for (const dir of [-1, 1]) box(wood, x + s * 0.24, 0.48, z + dir * 0.234, 0.07, 0.54, 0.06)
      legs(x, z, 0.55, 0.41, 0.54, 0.058)
      add('disc', '#68bedd', [-2.32 + s * 0.32, 0.924, z], [0.42, 0.052, 0.42])
      add('disc', '#a4e7fb', [-2.32 + s * 0.32, 0.95, z], [0.34, 0.011, 0.34])
    }
  planter(-2.32, 0.895, -3.79, 0.28)
  add('disc', frame, [-2.32, 2.79, -3.79], [0.032, 0.9, 0.032])
  add('cylinder', frame, [-2.32, 2.395, -3.79], [0.13, 0.16, 0.13])
  add('pot', trim, [-2.32, 2.2, -3.79], [0.6, 0.29, 0.6], [Math.PI, 0, 0])
  wallArt(-4.43, orange, '#a9be35')
}

function lounge() {
  // Thin woven surface. The border and fringe are mapped onto this same mesh.
  box('#ebd7b2', -1.65, 0.0005, 4.91, 2.81, 0.002, 3.32)
  barrier(-1.53, 3.01, 2.42, 1.04)
  legs(-1.53, 3.01, 2.42, 0.2, 1.04, 0.1, charcoal)
  cushion('#54732b', -1.53, 0.16, 3.01, 2.42, 0.28, 1.04)
  for (const s of [-1, 1]) cushion(leaf, -1.53 + s * 0.604, 0.33, 2.59, 1.206, 0.76, 0.27, -0.045)
  for (const s of [-1, 1]) {
    cushion('#91b73c', -1.53 + 0.51 * s, 0.42, 3.08, 0.99, 0.19, 0.79)
    cushion(leaf, -1.53 + 0.51 * s, 0.59, 2.79, 0.99, 0.5, 0.22, -0.12)
    cushion(leaf, -1.53 + 1.12 * s, 0.37, 3.03, 0.235, 0.45, 1.01)
  }
  add('soft', trim, [-0.88, 0.83, 3.02], [0.49, 0.47, 0.19], [-0.22, 0.15, 0.13])
  box(oak[0], -1.21, 0.38, 6.96, 2.37, 0.09, 0.54, true)
  planter(-2.13, 0.47, 6.96, 0.31)
  books(-1.78, 0.47, 6.94)
  box(frame, -1.17, 0.86, 7.17, 2.16, 1.31, 0.14)
  box('#1c2838', -1.17, 0.92, 7.09, 2.03, 1.17, 0.04)
  box(oak[2], -1.17, 2.45, 7.05, 2.21, 0.076, 0.42)
  planter(-0.29, 2.53, 7.05, 0.27)
  books(-2.1, 2.53, 7.06)
  wallArt(4.92, '#ffb72e', '#548798')
  planter(-0.22, 0, 6.13, 0.49)
  barrier(-0.22, 6.13, 0.45, 0.45)
}

function bedroom() {
  legs(4.55, -1.24, 2.33, 0.24, 1.53, 0.105)
  box(oak[1], 4.55, 0.2, -1.24, 2.33, 0.16, 1.53, true)
  cushion(snow, 4.55, 0.36, -1.24, 2.33, 0.24, 1.53)
  cushion(orange, 4.21, 0.48, -1.24, 1.69, 0.24, 1.61)
  cushion('#ff9748', 4.84, 0.61, -1.24, 0.29, 0.14, 1.65)
  add('soft', trim, [5.36, 0.775, -1.24], [0.51, 0.26, 1.24], [0, 0, 0.42])
  box(oak[1], 5.72, 0, -1.24, 0.12, 1.01, 1.56, true)
  box(trim, 4.17, 0.002, 0.78, 2.13, 0.014, 1.57)
  for (const x of [3.25, 3.33, 5.01, 5.09]) box(orange, x, 0.016, 0.78, 0.04, 0.004, 1.57)

  // Monitor and original layered mountain wallpaper, facing west.
  box(oak[0], 6.69, 0.78, 0.62, 0.83, 0.1, 2.11, true)
  legs(6.69, 0.62, 0.83, 0.78, 2.11, 0.07, frame)
  for (let i = 0; i < 3; i++) {
    box(oak[2], 6.71, 0.032 + i * 0.25, 1.35, 0.73, 0.24, 0.55)
    box(frame, 6.34, 0.22 + i * 0.25, 1.35, 0.02, 0.042, 0.14)
  }
  box(frame, 6.82, 0.87, 0.54, 0.18, 0.35, 0.19)
  box(charcoal, 6.82, 1.1, 0.54, 0.105, 0.78, 1.35)
  box('#93deff', 6.76, 1.15, 0.54, 0.032, 0.68, 1.25)
  add('disc', '#fff9d2', [6.73, 1.65, 0.19], [0.16, 0.02, 0.16], [0, 0, Math.PI / 2])
  for (const [i, c] of ['#65b9e3', '#3486cd', '#1d599f'].entries()) {
    const h = 0.55 - i * 0.12
    add('peak', c, [6.726 - i * 0.01, 1.15 + h / 2, [0.58, 0.28, 0.77][i]], [0.01, h, [1.13, 0.72, 0.79][i]])
  }
  box('#205694', 6.69, 1.15, 0.54, 0.025, 0.085, 1.26)
  box(frame, 6.45, 0.88, 0.54, 0.22, 0.035, 0.73)
  for (const z of [-0.25, 1.34]) {
    cushion(charcoal, 6.79, 0.88, z, 0.24, 0.39, 0.213)
    add('disc', oak[0], [6.664, 0.996, z], [0.14, 0.024, 0.14], [0, 0, Math.PI / 2])
    add('disc', '#111d24', [6.664, 1.166, z], [0.072, 0.024, 0.072], [0, 0, Math.PI / 2])
  }
  box(oak[0], 6.94, 2.2, 0.63, 0.44, 0.08, 2.41)
  books(6.94, 2.28, -0.3, true)
  planter(6.94, 2.28, 1.51, 0.34)
  barrier(5.84, 0.73, 0.61, 0.62)
  add('disc', frame, [5.84, 0.24, 0.73], [0.1, 0.45, 0.1])
  for (const a of [0, 1, 2]) add('box', frame, [5.84, 0.06, 0.73], [0.73, 0.074, 0.066], [0, a, 0])
  cushion(teal, 5.84, 0.42, 0.73, 0.61, 0.12, 0.62)
  add('soft', teal, [5.56, 0.85, 0.73], [0.155, 0.65, 0.64], [0, 0, 0.14])
  planter(6.69, 0, -1.52, 0.61)
  barrier(6.69, -1.52, 0.57, 0.57)
}

function decks() {
  for (const s of [-1, 1]) {
    const z = 3.29 * s
    planter(6.66, 0, s * 2.86, 0.56)
    barrier(6.66, s * 2.86, 0.48, 0.48)
    planter(0.73, 0, s * 3, 0.47)
    barrier(0.73, s * 3, 0.42, 0.42)
    for (const x of [4.09, 5.36]) {
      const color = s === 1 ? '#ffbf26' : trim
      legs(x, z, 1.08, 0.38, 0.91, 0.086)
      box(wood, x, 0.31, z, 1.08, 0.104, 0.91, true)
      cushion(color, x, 0.414, z, 1.06, 0.164, 0.87)
      cushion(color, x, 0.49, z - s * 0.37, 1.04, 0.71, 0.175, -s * 0.15)
      for (const a of [-1, 1]) {
        box(oak[1], x + a * 0.51, 0.704, z, 0.082, 0.074, 0.91)
        box(wood, x + a * 0.51, 0.38, z + s * 0.32, 0.072, 0.35, 0.07)
      }
      add(
        'soft',
        s === 1 ? trim : orange,
        [x + 0.19, 0.765, z - s * 0.16],
        [0.41, 0.38, 0.19],
        [-s * 0.16, 0, 0.16],
      )
    }
    legs(4.71, s * 4.075, 1.31, 0.38, 0.52, 0.07)
    box(oak[2], 4.71, 0.38, s * 4.075, 1.31, 0.077, 0.52, true)
    planter(4.47, 0.457, s * 4.075, 0.21)
  }
}
export function furnish() {
  for (const [x, z] of [
    [-1.76, 4.35],
    [4.85, 0.25],
  ]) {
    add('disc', frame, [x, 3.14, z], [0.54, 0.13, 0.54])
    add('disc', trim, [x, 3.06, z], [0.49, 0.05, 0.49])
  }
  setSection('Kitchen')
  kitchen()
  setSection('Lounge')
  lounge()
  setSection('Bedroom')
  bedroom()
  setSection('Decks')
  decks()
}
