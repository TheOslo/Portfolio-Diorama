export type Point = { x: number; z: number }
export type Bounds = { left: number; right: number; north: number; south: number }
type Shape =
  | 'box'
  | 'rock'
  | 'cylinder'
  | 'crown'
  | 'cone'
  | 'glass'
  | 'stone'
  | 'leaf'
  | 'lawn'
  | 'pot'
  | 'disc'
  | 'soft'
  | 'peak'
type Triple = [number, number, number]
let section = 'House'
export function setSection(name: string) {
  section = name
}
export type Part = {
  section: string
  shape: Shape
  color: string
  position: Triple
  scale: Triple
  rotation: Triple
}

export const edge = 10
export const west = -4,
  join = 0.3,
  east = 7.25,
  end = 7.4,
  wing = 2.25,
  deck = 5.75
export const gardenWalk = { x: 2.13, width: 2.1, length: 1.65, drop: 0.14 }
export const eye = 1.62,
  radius = 0.28,
  speed = 2.7
export const landing = { x: west - 5.12, z: 0, yaw: -Math.PI / 2, pitch: -0.085 }
export const height = 3.25
export const obstacles: Bounds[] = []
export const parts: Part[] = []
export const snow = '#f7f8fa',
  frame = '#233950',
  dark = '#394454',
  glass = '#88bdd9'
export const steel = '#17467c',
  rib = '#245e99',
  seam = '#133b69',
  trim = '#fff9e9'
export const oak = ['#efc18a', '#e7b477', '#f1c68f', '#ebbd86']
export const flagstone = ['#f1ebdb', '#dedcca', '#fcf5e5']

export function add(
  shape: Shape,
  color: string,
  position: Triple,
  scale: Triple,
  rotation: Triple = [0, 0, 0],
) {
  parts.push({ section, shape, color, position, scale, rotation })
}
export function barrier(x: number, z: number, w: number, d: number) {
  obstacles.push({ left: x - w / 2, right: x + w / 2, north: z - d / 2, south: z + d / 2 })
}
// All vertical measurements start at the bottom of the part, relative to the finished floor.
export function box(
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  solid = false,
) {
  add('box', color, [x, y + h / 2, z], [w, h, d])
  if (solid) barrier(x, z, w, d)
}
export function prop(color: string, x: number, z: number, w: number, h: number, d: number) {
  box(color, x, 0, z, w, h, d, true)
}
