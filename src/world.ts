import {
  add,
  barrier,
  setSection,
  box,
  height,
  west,
  join,
  east,
  wing,
  deck,
  end,
  gardenWalk,
  steel,
  seam,
  rib,
  trim,
  oak,
  flagstone,
  frame,
  glass,
  dark,
} from './model.ts'
import { buildGarden } from './garden.ts'
import { furnish } from './furniture.ts'
export {
  type Point,
  type Part,
  landing,
  parts,
  obstacles,
  edge,
  west,
  join,
  east,
  end,
  wing,
  deck,
  gardenWalk,
  radius,
  eye,
  speed,
} from './model.ts'

const center = (join + west) / 2,
  side = (east + join) / 2
// Plinth, lawn, inset foundation and two flush floors.
box('#845337', 0, -1.1, 0, 19.84, 0.84, 19.84)
box('#ac7044', 0, -0.73, 0, 19.96, 0.39, 19.96)
add('lawn', '#90c744', [0, -0.3, 0], [20, 0.32, 20])
box(seam, center, -0.16, 0, join - west, 0.14, end * 2)
box(seam, side, -0.16, 0, east - join, 0.14, wing * 2)
for (let i = 0; i < 18; i++) {
  const mainWidth = (join - west) / 18
  box(oak[i % 4], west + (i + 0.5) * mainWidth, -0.04, 0, mainWidth - 0.004, 0.04, end * 2)
  box(oak[i % 4], side, -0.04, -wing + ((i + 0.5) * wing) / 9, east - join, 0.04, wing / 9 - 0.004)
}

// The last stones straighten out along the line of sight to the desk.
const pathOffsets = [0, 0.05, -0.12, 0.12, 0.28, 0.13, 0]
for (const [i, z] of pathOffsets.entries()) {
  const x = west - 0.47 - i * 0.82
  add(
    'stone',
    flagstone[i % 3],
    [x, -0.08, z],
    [0.74, 0.14, 1.76 - (i % 3) * 0.08],
    [0, Math.sin(i * 3.8) * 0.07, 0],
  )
}

// Each run follows one wall. Windows still block walking, gaps have only a header.
type Panel = [number, number, 'window' | 'door' | 'steel']
function wall(axis: 'x' | 'z', at: number, face: number, panels: Panel[]) {
  const alongX = axis === 'x'
  function strip(color: string, u: number, y: number, width: number, h: number, t: number, offset = 0) {
    const v = at + face * offset
    box(color, alongX ? u : v, y, alongX ? v : u, alongX ? width : t, h, alongX ? t : width)
  }
  for (const [a, b, type] of panels) {
    const u = (a + b) / 2,
      len = b - a
    // One flat collision plane across steel, frames and glazing. Decorative trim has no hitbox.
    if (type !== 'door') barrier(alongX ? u : at, alongX ? at : u, alongX ? len : 0.2, alongX ? 0.2 : len)
    if (type === 'steel') {
      strip(steel, u, 0, len, height, 0.16)
      strip(trim, u, 0, len, height, 0.016, -0.088)
    } else {
      const sill = type === 'door' ? 0 : 0.31
      const top = 2.68
      strip(steel, u, top, len, height - top, 0.19)
      strip(trim, u, top, len, height - top, 0.016, -0.103)
      strip(frame, u, top - 0.09, len, 0.095, 0.22)
      for (const p of [a, b]) strip(frame, p, 0, 0.095, top, 0.21)
      if (type === 'window') {
        strip(steel, u, 0, len, sill, 0.19)
        strip(trim, u, 0, len, sill, 0.016, -0.103)
        strip(frame, u, sill - 0.06, len, 0.105, 0.22)
        for (const p of [a, b]) strip(trim, p, sill - 0.12, 0.12, top - sill + 0.16, 0.038, 0.112)
        strip(trim, u, top - 0.055, len, 0.097, 0.038, 0.112)
        strip(trim, u, sill - 0.11, len + 0.2, 0.12, 0.045, 0.115)
        add(
          'glass',
          glass,
          alongX ? [u, 1.47, at] : [at, 1.47, u],
          alongX ? [len, 2.25, 0.025] : [0.025, 2.25, len],
        )
        const panes = Math.ceil(len / 1.4)
        for (let i = 1; i < panes; i++) strip(frame, a + (len * i) / panes, sill, 0.067, top - sill, 0.14)
      }
    }
    strip(seam, u, height - 0.13, len, 0.14, 0.28)
  }
}
wall('z', west, -1, [
  [-end, -5.6, 'steel'],
  [-5.6, -2.52, 'window'],
  [-2.52, -1.1, 'steel'],
  [-1.1, 1.1, 'door'],
  [1.1, 2.3, 'steel'],
  [2.3, 5.85, 'window'],
  [5.85, end, 'steel'],
])
wall('z', join, 1, [
  [-end, -wing, 'steel'],
  [wing, end, 'steel'],
])
wall('z', east, 1, [[-wing, wing, 'steel']])
for (const sign of [-1, 1]) {
  wall('x', sign * end, sign, [
    [west, west + 0.55, 'steel'],
    [west + 0.55, west + 1.57, 'window'],
    [west + 1.57, join, 'steel'],
  ])
  wall('x', sign * wing, sign, [
    [join, 1.06, 'steel'],
    [1.06, 3.2, 'door'],
    [3.2, 5.99, 'window'],
    [5.99, east, 'steel'],
  ])
  for (const [x, z] of [
    [west, end],
    [join, end],
    [join, wing],
    [east, wing],
  ]) {
    box(steel, x, -0.045, z * sign, 0.2, height + 0.22, 0.2)
    box(frame, x, height + 0.18, z * sign, 0.12, 0.012, 0.08)
  }
  // Leave the whole garden-facing edge open. Only the east side has a rail.
  const dz = (sign * (wing + deck)) / 2
  box('#985d37', side, -0.14, dz, east - join, 0.08, deck - wing)
  for (let i = 0; i < 16; i++)
    box(oak[i % 4], side, -0.06, sign * (wing + ((i + 0.5) * (deck - wing)) / 16), east - join, 0.06, 0.207)
  for (let i = 1; i <= 3; i++)
    box('#c98853', east, 0, sign * (wing + (i * (deck - wing)) / 3), 0.105, 1, 0.105)
  for (const h of [0.29, 0.62, 0.96]) {
    box('#e9ab70', east, h, dz, 0.085, 0.065, deck - wing, h === 0.96)
  }

  // Sloped boards join each bedroom opening to a path across the lawn.
  const { x, width, length, drop } = gardenWalk
  const slope = sign * Math.atan2(drop, length)
  const run = Math.hypot(length, drop)
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8
    add(
      'box',
      oak[i % 4],
      [x, -drop * u - 0.035, sign * (deck + length * u)],
      [width, 0.07, run / 8 - 0.012],
      [slope, 0, 0],
    )
  }
  for (const s of [-1, 1]) {
    add(
      'box',
      '#985d37',
      [x + s * (width / 2 - 0.09), -drop / 2 - 0.09, sign * (deck + length / 2)],
      [0.14, 0.085, run],
      [slope, 0, 0],
    )
  }
  for (let i = 0; i < 3; i++) {
    const z = sign * (deck + length + 0.38 + i * 0.74)
    add('stone', flagstone[i], [x, -drop, z], [1.64, 0.06, 0.69], [0, i % 2 ? 0.05 : -0.04, 0])
  }

  // Both halves of the 2.2 m entry swing out, leaving the path clear.
  box('#ffba13', west - 0.55, 0, sign * 1.15, 1.06, 2.58, 0.105, true)
  box('#ffcf24', west - 0.55, 0.12, sign * 1.09, 0.88, 2.34, 0.035)
  box(dark, west - 0.92, 1.04, sign * 1.03, 0.07, 0.32, 0.075)
  box(dark, west - 0.83, 1.23, sign * 0.97, 0.25, 0.06, 0.08)
}
box(frame, west - 0.38, 2.79, 0, 0.95, 0.105, 2.7)
box(oak[1], west - 0.4, 2.765, 0, 0.8, 0.025, 2.58)
function roof(x: number, w: number, d: number, across: boolean) {
  box(steel, x, height, 0, w, 0.1, d)
  box(steel, x, height - 0.02, 0, w - 0.3, 0.02, d - 0.3)
  for (const sign of [-1, 1]) {
    box(rib, x + (sign * w) / 2, height + 0.08, 0, 0.14, 0.09, d)
    box(rib, x, height + 0.08, (sign * d) / 2, w, 0.09, 0.14)
  }
  const length = across ? w : d,
    ribs = Math.floor(length / 0.4)
  for (let i = 1; i < ribs; i++) {
    const u = (i / ribs - 0.5) * length
    box(
      rib,
      x + (across ? u : 0),
      height - 0.065,
      across ? 0 : u,
      across ? 0.11 : w - 0.32,
      0.048,
      across ? d - 0.32 : 0.11,
    )
    box(
      '#275990',
      x + (across ? u : 0),
      height + 0.1,
      across ? 0 : u,
      across ? 0.14 : w - 0.48,
      0.052,
      across ? d - 0.48 : 0.14,
    )
  }
}
roof(center, join - west + 0.14, end * 2 + 0.14, false)
roof(side + 0.07, east - join, wing * 2 + 0.14, true)

setSection('Garden')
buildGarden()
setSection('Light fittings')
furnish()
