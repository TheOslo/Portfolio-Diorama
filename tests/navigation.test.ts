import { plateVisible, walkPose, plate } from '../src/inspection.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  approach,
  approachTiming,
  blocked,
  easeOutExpo,
  overviewPitch,
  ground,
  locationName,
  overviewYaw,
  walk,
  type View,
} from '../src/navigation.ts'
import { deck, east, edge, eye, gardenWalk, landing, parts, radius, speed, west } from '../src/world.ts'

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-6, `expected ${expected}, reached ${actual}`)
}

// Move along the route using the controller's real collision and sliding logic.
function go(view: View, x: number, z: number, expected?: string) {
  const dx = x - view.x,
    dz = z - view.z
  view.yaw = Math.atan2(-dx, -dz)
  walk(view, 1, 0, Math.hypot(dx, dz) / speed)
  assert.ok(!blocked(view.x, view.z))
  close(view.x, x)
  close(view.z, z)
  if (expected) assert.equal(locationName(view), expected)
}
test('walk to the fridge, TV, both decks and workstation, then back outside', () => {
  const v = { ...landing }
  go(v, -0.55, 0, 'Entrance')
  go(v, -0.55, -5.65, 'Kitchen & dining')
  go(v, -0.55, 0)
  go(v, -3.36, 0)
  go(v, -3.36, 5.5, 'Lounge')
  go(v, -1.2, 5.5)
  go(v, -3.36, 5.5)
  go(v, -3.36, 0)
  go(v, 2.12, 0, 'Bedroom & desk')
  go(v, 2.12, -4.7, 'North deck')
  go(v, 5.95, -4.7)
  go(v, 2.12, -4.7)
  go(v, 2.12, 4.7, 'South deck')
  go(v, 5.95, 4.7)
  go(v, 2.12, 4.7)
  go(v, 2.12, 0)
  go(v, 5.86, 0, 'Bedroom & desk')
  go(v, landing.x, landing.z, 'West walkway')
})

test('walls, windows, props, deck rails and island edges stop a long step', () => {
  for (const z of [-4, 4, 1.6]) {
    const v = { ...landing, x: -5, z }
    walk(v, 1, 0, 5)
    assert.ok(v.x < west - radius)
  }
  const v = { ...landing }
  walk(v, -1, 0, 8)
  assert.ok(v.x >= -edge + radius && v.x < -9.5)
  walk(v, 1, 0, 12)
  const deskStop = 6.275 - radius
  assert.ok(v.x > deskStop - radius / 2 && v.x <= deskStop)
  for (const sign of [1, -1]) {
    const byTable = { ...landing, x: 2, z: sign * 4 }
    walk(byTable, 1, 0, 5)
    assert.ok(byTable.x > 3.05 && byTable.x < 3.4)
    const v = { ...landing, x: 2, z: sign * 5.1 }
    walk(v, 1, 0, 5)
    assert.ok(v.x < east - radius && v.x > east - 0.5)
  }
})
test('both open decks lead down to the lawn and back through the bedroom', () => {
  const { x, width, length, drop } = gardenWalk
  const v = { ...landing }
  go(v, x, 0, 'Bedroom & desk')
  for (const s of [-1, 1]) {
    go(v, x, s * (deck - 0.5), s === 1 ? 'South deck' : 'North deck')
    for (let i = 0; i <= 10; i++) {
      const z = s * (deck + (length * i) / 10)
      go(v, x, z)
      close(ground(v), (-drop * i) / 10)
      for (const side of [-1, 1]) assert.ok(!blocked(x + side * width * 0.45, z))
    }
    go(v, x, s * 9.5, 'Garden')
    walk(v, 1, 0, 5)
    assert.ok(Math.abs(v.z) <= edge - radius)
    go(v, x, 0, 'Bedroom & desk')
  }
})
test('the intro uses the specified exponential curve and reaches exactly one', () => {
  close(easeOutExpo(0), 0)
  close(easeOutExpo(0.1), 0.5)
  close(easeOutExpo(0.5), 0.96875)
  assert.equal(easeOutExpo(1), 1)
})
test('only the initial approach slows for rotated views and full revolutions cancel out', () => {
  const base = approachTiming(overviewYaw)
  close(base.duration, 2.45)
  assert.ok(base.ease(0.42 / base.duration) < 0.42)
  assert.ok(base.ease(0.8) < 0.97, 'Leave visible movement for the last half second')
  for (const turns of [-2, -1, 0, 1, 2])
    for (const delta of [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
      const { duration, ease } = approachTiming(overviewYaw + turns * 2 * Math.PI + delta)
      close(duration, 2.45 + (1.4 * Math.abs(delta)) / Math.PI)
      close(ease(0), 0)
      close(ease(1), 1)
      if (delta) assert.ok(ease(0.42 / duration) < base.ease(0.42 / base.duration))
      for (let i = 1; i <= 100; i++) assert.ok(ease(i / 100) > ease((i - 1) / 100))
      for (const left of [0.8, 0.5, 0.1])
        close(ease(1 - left / duration), base.ease(1 - left / base.duration))
    }
})
test('every overview angle joins the west approach, clearing the house and trees', () => {
  const canopies = parts
    .filter((p) => p.shape === 'cone' || p.shape === 'crown')
    .filter((p) => p.scale[1] > 1)
  for (const aspect of [0.43, 0.72, 1, 1.33, 1.78, 2.5]) {
    const garden = approach(0.62, aspect)
    assert.ok(garden.x < west && garden.z === 0 && garden.y < 4.5)
    for (let angle = -24; angle <= 24; angle++) {
      const yaw = overviewYaw + (angle * Math.PI) / 6
      const opening = approach(0, aspect, yaw)
      close(opening.pitch, overviewPitch)
      close(Math.cos(opening.yaw), Math.cos(yaw))
      close(Math.sin(opening.yaw), Math.sin(yaw))
      for (let i = 0; i <= 100; i++) {
        const pose = approach(i / 100, aspect, yaw)
        // Allow alignment on any side above roof height. Below it stay west of the entire door leaf.
        if (pose.y < 3.8) {
          assert.ok(pose.x < west - 2.3)
          close(pose.z, landing.z)
          close(pose.yaw, landing.yaw)
        }
        for (const {
          position: [x, y, z],
          scale: [w, h, d],
        } of canopies) {
          assert.ok(Math.hypot(pose.x - x, pose.y - y, pose.z - z) > Math.max(w, h, d) * 0.6 + 0.1)
        }
      }
      assert.deepEqual(approach(0.62, aspect, yaw), garden)
      const pose = approach(1, aspect, yaw)
      close(pose.x, landing.x)
      close(pose.z, landing.z)
      close(pose.y, eye + ground(landing))
      close(pose.pitch, landing.pitch)
      close(pose.yaw, landing.yaw)
      close(pose.fov, 70)
      close(pose.offset, 0)
    }
  }
})
test('both open doors block their leaves, leaving the centre of the walkway clear', () => {
  for (const sign of [-1, 1]) assert.ok(blocked(west - 0.55, sign * 1.15))
  for (let x = landing.x; x < west + 1; x += 0.1) assert.ok(!blocked(x, 0))
})
test('diagonal walking keeps the same speed and pitch does not affect movement', () => {
  const v = { ...landing, pitch: -1.5 }
  walk(v, 1, 1, 0.4)
  close(Math.hypot(v.x - landing.x, v.z), speed * 0.4)
})
test('walking flush with a wall crosses the cladding and window seams without catching', () => {
  for (const side of [-1, 1]) {
    const view = { ...landing, x: west + side * (0.1 + radius + 0.001), z: 1.77, yaw: Math.PI }
    go(view, view.x, 5.95)
    go(view, view.x, 1.77)
  }
})
test('the plate is available only in range, in view, through the open end of the table', () => {
  const p = { x: -2, z: -1.7, pitch: -0.42, yaw: 0 }
  assert.ok(plateVisible(p, 1.8))
  assert.ok(!plateVisible({ ...p, yaw: Math.PI }, 1.8))
  assert.ok(!plateVisible({ ...p, x: west - 0.5, yaw: -Math.PI / 2, z: -3.24 }, 1.8))
  assert.ok(!plateVisible({ ...p, z: 0 }, 1.8))
  assert.ok(!plateVisible({ ...p, z: -5.4, yaw: Math.PI }, 1.8))
  assert.ok(!plateVisible({ ...p, yaw: 0.42 }, 0.45))
})
test('the close-up centres the plate and restores the saved position and heading, including full turns', () => {
  for (const aspect of [0.43, 1, 1.8]) {
    const p = { x: -2.2, z: -1.8, pitch: -0.34, yaw: -Math.PI * 4 - 0.1 }
    const saved = { ...p }
    const focus = walkPose(p, 1, aspect)
    close(focus.x, plate.x)
    close(Math.sin(focus.yaw), 0)
    close(focus.y + Math.tan(focus.pitch) * (focus.z - plate.z), plate.y)
    assert.deepEqual(walkPose(p, 0, aspect), { ...saved, y: eye, fov: 70, offset: 0 })
    assert.deepEqual(p, saved)
  }
})
