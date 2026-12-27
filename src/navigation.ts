import {
  edge,
  eye,
  landing,
  obstacles,
  radius,
  speed,
  west,
  join,
  wing,
  end,
  deck,
  gardenWalk,
  east,
  type Point,
} from './world.ts'

export type View = Point & { yaw: number; pitch: number }
export function blocked(x: number, z: number) {
  if (Math.max(Math.abs(x), Math.abs(z)) > edge - radius) return true
  return obstacles.some((b) => {
    const dx = Math.max(0, b.left - x, x - b.right),
      dz = Math.max(0, b.north - z, z - b.south)
    return dx * dx + dz * dz < radius * radius
  })
}
export function walk(view: View, forward: number, right: number, dt: number) {
  const distance = (speed * dt) / Math.max(1, Math.hypot(forward, right))
  const cos = Math.cos(view.yaw),
    sin = Math.sin(view.yaw)
  const dx = (right * cos - forward * sin) * distance,
    dz = (-forward * cos - right * sin) * distance
  const steps = Math.max(1, Math.ceil(distance / (radius / 2)))
  for (let i = 0; i < steps; i++) {
    if (!blocked(view.x + dx / steps, view.z)) view.x += dx / steps
    if (!blocked(view.x, view.z + dz / steps)) view.z += dz / steps
  }
}
export function ground({ x, z }: Point) {
  const beyond = Math.abs(z) - deck
  const lateral = Math.abs(x - gardenWalk.x) - gardenWalk.width / 2
  if (beyond > 0 && lateral < 0.35) {
    const along = Math.min(1, beyond / gardenWalk.length)
    const offSide = Math.min(1, beyond / 0.45)
    return -gardenWalk.drop * (along + (offSide - along) * smooth(lateral / 0.35))
  }
  // Ease over the small change in height between lawn, paving and floor.
  const outside = Math.min(
    Math.max(x - join, west - x, Math.abs(z) - end),
    Math.max(join - x, x - east, Math.abs(z) - deck),
    Math.max(Math.abs(z) - 0.86, x - west),
  )
  return -gardenWalk.drop * Math.min(1, Math.max(0, outside / 0.45))
}
export function locationName({ x, z }: Point) {
  if (x >= west && x <= join && Math.abs(z) <= end)
    return z < -2 ? 'Kitchen & dining' : z > 2 ? 'Lounge' : 'Entrance'
  if (x > join && x <= east && Math.abs(z) <= deck)
    return Math.abs(z) < wing ? 'Bedroom & desk' : z < 0 ? 'North deck' : 'South deck'
  return x < west && Math.abs(z) < 1.1 ? 'West walkway' : 'Garden'
}

export const overviewYaw = -0.21
export const overviewPitch = -0.76
export const walkFov = 70

export function easeOutExpo(x: number): number {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

export function approachTiming(yaw: number) {
  const base = 2.45
  // Measure the shortest displacement, ignoring complete turns.
  const angle = yaw - overviewYaw
  const extra = (1.4 * Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)))) / Math.PI
  const duration = base + extra
  return {
    duration,
    ease(x: number) {
      if (x === 1) return 1
      // Spend the extra time early, smoothly returning to normal speed for the landing.
      const elapsed = duration * x
      const remaining = Math.max(0, 1 - elapsed / (1.6 + extra))
      // Keep the original exponential push, cropping its nearly motionless tail.
      const cut = 0.415
      const time = (elapsed - extra * (1 - remaining ** 2)) / base
      // Spread the turn across the high part of the flight before the straight descent.
      return easeOutExpo(time * (0.68 + 0.32 * time) * cut) / easeOutExpo(cut)
    },
  }
}

function smooth(t: number) {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

export function approach(t: number, aspect: number, startYaw = overviewYaw) {
  // Shot 01. Keep the whole square in view through a complete rotation.
  const wide = aspect >= 1.25
  const joinAt = 0.55
  const alignment = 1 - smooth(t / joinAt)
  const span = wide ? Math.max(30, 50 / aspect) : Math.max(37, 31.5 / aspect)
  const offset = wide ? 0.167 * (1 - smooth(t / 0.47)) : 0

  // Join the same west-side path from any angle while still above the trees.
  // Unwrap relative to the joining angle so repeated drags never add revolutions.
  const delta = startYaw - landing.yaw
  const yaw = landing.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * alignment

  // Shot 03. Bring the door to centre as the roof leaves frame. Interpolating
  // the visible height keeps the push-in continuous while the lens widens.
  const pitch = landing.pitch + (overviewPitch - landing.pitch) * (1 - t) ** 1.85
  const fov = 12 + (walkFov - 12) * t
  const focus = smooth(t / 0.68)
  const targetX = west * focus
  const targetY = 0.66 + (eye + (west - landing.x) * Math.tan(landing.pitch) - 0.66) * focus
  const endSpan = (2 * (west - landing.x) * Math.tan((walkFov * Math.PI) / 360)) / Math.cos(landing.pitch)
  const visible = endSpan * (span / endSpan) ** ((1 - t) ** 2)
  const distance = visible / (2 * Math.tan((fov * Math.PI) / 360))
  const horizontal = Math.cos(pitch) * distance
  // Shot 04. The final position, pitch and field of view match walking exactly.
  return {
    x: targetX + Math.sin(yaw) * horizontal,
    y: targetY - Math.sin(pitch) * distance,
    z: alignment === 0 ? landing.z : Math.cos(yaw) * horizontal,
    yaw,
    pitch,
    fov,
    offset,
  }
}
