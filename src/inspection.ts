import { eye } from './world.ts'
import { ground, walkFov, type View } from './navigation.ts'

// The setting at the near right corner, approached from the open end of the dining table.
export const plate = { x: -2, y: 0.936, z: -3.24 }

function shortest(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}

export function plateVisible(p: View, aspect: number) {
  // This clear approach lies wholly inside the kitchen, south of all four chairs.
  // Restrict sight lines to this side so neither the glazing nor the centrepiece can be targeted through.
  if (p.z < -2.67 || p.x < -3.56 || p.x > -0.45) return false
  const dx = p.x - plate.x,
    dz = p.z - plate.z
  const distance = Math.hypot(dx, dz)
  if (distance > 2.35) return false
  const bearing = shortest(Math.atan2(dx, dz) - p.yaw)
  const pitch = Math.atan2(plate.y - eye, distance)
  const halfWidth = Math.atan(aspect * Math.tan((walkFov * Math.PI) / 360))
  return Math.abs(bearing) < Math.min(0.48, halfWidth * 0.85) && Math.abs(pitch - p.pitch) < 0.51
}

export function walkPose(p: View, focus: number, aspect: number) {
  const y = eye + ground(p)
  if (!focus) return { ...p, y, fov: walkFov, offset: 0 }
  const endY = 1.49,
    endZ = plate.z + 0.36
  const pitch = Math.atan2(plate.y - endY, endZ - plate.z)
  // Keep the plate inside the short edge in portrait as well.
  const fov = (360 / Math.PI) * Math.atan(0.44 / Math.min(1, aspect))
  return {
    x: p.x + (plate.x - p.x) * focus,
    y: y + (endY - y) * focus,
    z: p.z + (endZ - p.z) * focus,
    yaw: p.yaw + shortest(-p.yaw) * focus,
    pitch: p.pitch + (pitch - p.pitch) * focus,
    fov: walkFov + (fov - walkFov) * focus,
    offset: 0,
  }
}
