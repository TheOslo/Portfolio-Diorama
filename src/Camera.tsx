import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { Group, PerspectiveCamera } from 'three'
import { approach, ground, locationName } from './navigation'
import { walkPose } from './inspection'
import type { Tour } from './tour'

export function Camera({ tour }: { tour: Tour }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const invalidate = useThree((s) => s.invalidate)
  const body = useRef<Group>(null!)
  const legs = useRef<(Group | null)[]>([])
  useLayoutEffect(() => {
    tour.redraw = invalidate
    invalidate()
  }, [tour, invalidate])
  useFrame((state, delta) => {
    const aspect = state.size.width / state.size.height
    tour.update(Math.min(delta, 0.06), aspect)
    const intro = tour.mode === 'intro' || tour.mode === 'approach'
    const p = tour.player
    const pose = intro
      ? approach(tour.progress.value, state.size.width / state.size.height, tour.orbit)
      : walkPose(p, tour.focus.value, aspect)
    camera.position.set(pose.x, pose.y, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
    // Recover depth precision for the paving and deck boards at overview distance.
    camera.near = intro && tour.progress.value < 0.5 ? 1 : 0.04
    if (pose.offset) {
      const { width, height } = state.size
      camera.fov = pose.fov
      camera.setViewOffset(width, height, -width * pose.offset, 0, width, height)
    } else if (camera.view?.enabled || camera.fov !== pose.fov) {
      camera.fov = pose.fov
      camera.clearViewOffset()
    }
    const root = document.documentElement
    root.style.setProperty('--fade', String(Math.max(0, 1 - tour.progress.value * 2.8)))
    root.style.setProperty('--north', pose.yaw + 'rad')
    const marker = document.getElementById('location')
    if (marker) marker.textContent = tour.mode === 'inspecting' ? 'Dining plate' : locationName(p)
    body.current.visible = !intro && !tour.focus.value && p.pitch < -0.55
    if (body.current.visible) {
      body.current.position.set(p.x, ground(p), p.z)
      body.current.rotation.y = p.yaw
      legs.current.forEach((leg, i) => {
        if (leg) leg.rotation.x = Math.sin(tour.stride + i * Math.PI) * 0.23
      })
    }
  })
  return (
    <group ref={body} visible={false}>
      {/* The upper chest sits behind the eyes so the feet remain visible. */}
      <group position={[0, 1.19, 0.266]} rotation={[0.11, 0, 0]}>
        <mesh scale={[1, 1, 0.62]}>
          <cylinderGeometry args={[0.31, 0.257, 0.51, 8, 1, false, Math.PI / 8]} />
          <meshStandardMaterial color="#b7c6d5" flatShading />
        </mesh>
        <mesh position={[0, -0.246, 0]} scale={[1, 1, 0.62]}>
          <cylinderGeometry args={[0.272, 0.266, 0.07, 8, 1, false, Math.PI / 8]} />
          <meshStandardMaterial color="#8395a8" flatShading />
        </mesh>
        <group position={[0, 0, -0.165]} rotation={[-0.06, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.018, 0.51, 0.008]} />
            <meshStandardMaterial color="#64788e" />
          </mesh>
          <mesh position={[0, 0.14, -0.009]}>
            <boxGeometry args={[0.024, 0.055, 0.012]} />
            <meshStandardMaterial color="#dfe6eb" />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.075, -0.114, -0.001]} rotation={[0, 0, -s * 0.39]}>
              <boxGeometry args={[0.012, 0.13, 0.006]} />
              <meshStandardMaterial color="#8d9fb4" />
            </mesh>
          ))}
        </group>
      </group>
      {[-1, 1].map((s, i) => (
        <group
          key={s}
          ref={(v) => {
            legs.current[i] = v
          }}
          position={[s * 0.121, 0.92, 0.18]}
        >
          <mesh position={[0, -0.39, -0.056]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.186, 0.8, 0.196]} />
            <meshStandardMaterial color="#536174" />
          </mesh>
          <mesh position={[0, 0.027, 0.12]} rotation={[0.65, 0, 0]}>
            <boxGeometry args={[0.19, 0.35, 0.22]} />
            <meshStandardMaterial color="#536174" />
          </mesh>
          <mesh position={[0, -0.83, -0.204]}>
            <boxGeometry args={[0.19, 0.145, 0.365]} />
            <meshStandardMaterial color="#727f94" />
          </mesh>
          <mesh position={[0, -0.89, -0.204]}>
            <boxGeometry args={[0.2, 0.055, 0.38]} />
            <meshStandardMaterial color="#8c9baa" />
          </mesh>
          {[-0.23, -0.28].map((z) => (
            <mesh key={z} position={[0, -0.753, z]}>
              <boxGeometry args={[0.12, 0.02, 0.023]} />
              <meshStandardMaterial color="#f4f7f8" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
