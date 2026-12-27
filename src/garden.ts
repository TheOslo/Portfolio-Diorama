import { add, barrier } from './model.ts'

const greens = ['#4d902d', '#8ac62a', '#adc92c', '#5aa133', '#b3d739']

export function leaves(x: number, y: number, z: number, size: number, count = 9) {
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + x * 3
    const h = size * (0.45 + (0.53 * i) / count)
    add(
      'leaf',
      greens[i % greens.length],
      [x, y, z],
      [h * 0.5, h, size * (1.25 - (0.94 * i) / count)],
      [0, angle, 0],
    )
  }
}

export function planter(x: number, y: number, z: number, size: number) {
  add('pot', '#fff5e3', [x, y + size * 0.47, z], [size, size * 0.94, size])
  add('disc', '#614125', [x, y + size * 0.94, z], [size * 0.89, 0.02, size * 0.89])
  leaves(x, y + size * 0.91, z, size * 1.55)
}

function daisies(x: number, z: number, s: number) {
  leaves(x, -0.14, z, s * 0.58)
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : s * 0.34
    const px = x + r * Math.sin(a),
      pz = z + r * Math.cos(a)
    const h = s * (0.8 - 0.075 * i),
      y = h - 0.14
    add('cylinder', '#527e22', [px, h * 0.5 - 0.14, pz], [0.018, h, 0.018])
    for (let j = 0; j < 6; j++) {
      const b = (j * Math.PI) / 3 + a
      add(
        'rock',
        '#fffbed',
        [px + Math.sin(b) * s * 0.112, y, pz + Math.cos(b) * s * 0.112],
        [s * 0.108, s * 0.058, s * 0.17],
        [0.26, b, 0],
      )
    }
    add('rock', '#ffb01b', [px, y + 0.025, pz], [s * 0.136, s * 0.098, s * 0.136])
  }
}

function ginger(x: number, z: number, s: number) {
  leaves(x, -0.14, z, s)
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1
    const px = x + Math.sin(a) * s * 0.19,
      pz = z + Math.cos(a) * s * 0.19,
      h = (1.05 - 0.16 * i) * s
    add('cylinder', '#619028', [px, h * 0.5 - 0.14, pz], [0.023, h, 0.023])
    for (const dir of [-1, 1])
      add(
        'leaf',
        dir === 1 ? '#ffb117' : '#ff6d15',
        [px, h - 0.18, pz],
        [s * 0.155, s * 0.31, s * 0.19],
        [0, a + dir * 1.15, 0],
      )
  }
}

function tree(x: number, z: number, h: number, pine: boolean) {
  const r = h * 0.044
  add('cylinder', '#845733', [x, h * 0.23 - 0.14, z], [r * 2, h * 0.46, r * 2])
  barrier(x, z, r * 2, r * 2)
  if (pine) {
    for (let i = 0; i < 3; i++) {
      const w = h * (0.53 - i * 0.085)
      add(
        'cone',
        ['#387b47', '#52983b', '#83b92e'][i],
        [x, h * (0.42 + i * 0.175), z],
        [w, h * 0.47, w],
        [0, i * 0.51, 0],
      )
    }
  } else {
    for (const side of [-1, 1]) {
      add(
        'cylinder',
        '#906037',
        [x + side * h * 0.085, h * 0.39, z],
        [r * 1.16, h * 0.31, r * 1.16],
        [0, 0, -side * 0.72],
      )
      add(
        'crown',
        side > 0 ? '#aaca32' : '#679c27',
        [x + side * h * 0.2, h * 0.56, z - h * 0.06],
        [h * 0.41, h * 0.39, h * 0.39],
        [0.28, z, 0.2],
      )
    }
    add('crown', '#97c727', [x, h * 0.66, z], [h * 0.65, h * 0.75, h * 0.61], [0.1, x, 0.2])
    add(
      'crown',
      '#71ab27',
      [x + h * 0.19, h * 0.64, z + h * 0.12],
      [h * 0.41, h * 0.49, h * 0.43],
      [0, z, 0.4],
    )
  }
}
export function buildGarden() {
  tree(-7.4, -5.9, 5.3, false)
  tree(0.03, -8.53, 4.2, true)
  tree(7.35, -7.1, 4.5, false)
  tree(5.74, -7.95, 3.35, true)
  tree(8.44, 3.86, 4.05, false)
  tree(5.9, 7.65, 3.85, false)
  tree(-7.67, 7.85, 3.52, false)
  tree(-6.27, 8.23, 2.35, true)

  let seed = 49
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (const [x, z, r] of [
    [-8, -4, 1],
    [-6.4, -5.25, 0.76],
    [-5.6, -7.9, 0.9],
    [-5.2, 4.7, 0.73],
    [-7.6, 6.9, 0.86],
    [-2.7, 8.45, 0.68],
    [0.06, 8.24, 0.71],
    [4.9, 8, 0.88],
    [8.34, 5.4, 0.74],
    [8.4, -4.2, 0.82],
    [4.33, -8.5, 0.87],
    [-8.5, 2.55, 0.47],
  ]) {
    for (let i = 0; i < 3; i++) {
      const size = r * (1 - i * 0.23),
        px = x + (i === 0 ? 0 : i === 1 ? -0.62 : 0.58) * r,
        pz = z + random() * 0.54
      add(
        'rock',
        i === 0 ? '#9e9e92' : i === 1 ? '#c3bfb1' : '#777d7c',
        [px, size * 0.23 - 0.14, pz],
        [size * 1.34, size * 1.15, size * 1.29],
        [random(), random(), random()],
      )
      if (size > 0.44) barrier(px, pz, size * 0.84, size * 0.84)
    }
  }
  for (const [x, z, s] of [
    [-4.87, -1.99, 0.89],
    [-5.18, 1.98, 1.05],
    [-8.1, 3.15, 0.88],
    [-7.82, -1.96, 0.86],
    [-7.86, 2.04, 0.99],
    [-6.06, -6.88, 1.08],
    [-4.83, 6.43, 1.12],
    [-3.45, 8.36, 0.71],
    [0.61, 7.59, 0.81],
    [4.15, 7.34, 1.28],
    [8.31, 1.65, 0.94],
    [8.17, -5.36, 1.12],
    [3.94, -7.52, 0.91],
    [-2.82, -8.29, 0.86],
  ])
    ginger(x, z, s)

  for (const [x, z, s] of [
    [-5.74, -1.63, 0.75],
    [-6.85, 1.75, 0.7],
    [-7.34, -1.47, 0.68],
    [-8.75, -6.53, 0.75],
    [-6.18, 5.15, 0.78],
    [-4.47, 8.86, 0.88],
    [-0.82, 8.58, 0.72],
    [3.86, 8.52, 0.71],
    [8.61, 6.76, 0.9],
    [8.76, -1.55, 0.76],
    [5.48, -6.62, 0.73],
    [-4.64, -8.9, 0.8],
  ])
    daisies(x, z, s)
  for (const [x, z, s] of [
    [-7.18, -2.7, 0.94],
    [-8.52, 1.66, 0.54],
    [-8.09, -5.09, 0.88],
    [-4.85, 3.91, 0.59],
    [-5.7, 6.74, 0.9],
    [-0.6, 8.16, 0.76],
    [5.34, 6.81, 0.78],
    [8.36, 5.92, 0.88],
    [8.65, -3.05, 0.63],
    [-1.94, -8.06, 0.83],
    [-7.56, -4.37, 0.62],
    [6.41, -6.38, 0.71],
  ]) {
    for (let i = 0; i < 3; i++)
      add(
        'rock',
        greens[i],
        [x + Math.sin(2.1 * i) * s * 0.47, s * 0.24 - 0.14, z + Math.cos(2.1 * i) * s * 0.49],
        [s, s * (1.29 - i * 0.28), s],
        [0.35, x + i, 0],
      )
  }
}
