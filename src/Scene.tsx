import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { finishMaterial, applyKitchenLight } from './finishes'

const decoder = (loader: GLTFLoader) => loader.setMeshoptDecoder(MeshoptDecoder)
const probes = ['/models/garden.hdr', '/models/inside.hdr', '/models/kitchen.hdr']
useLoader.preload(GLTFLoader, '/models/island.glb', decoder)
useLoader.preload(HDRLoader, probes)
const maps = ['/models/daylight.jpg', '/models/kitchen.jpg']
useLoader.preload(THREE.TextureLoader, maps)

function Downlight({ x, y, z, power }: { x: number; y: number; z: number; power: number }) {
  const target = useMemo(() => {
    const obj = new THREE.Object3D()
    obj.position.set(x, 0, z)
    obj.updateMatrixWorld()
    return obj
  }, [x, z])
  return (
    <spotLight
      position={[x, y, z]}
      intensity={power}
      distance={7}
      angle={1.5}
      penumbra={0.88}
      color="#fff0d9"
      target={target}
    />
  )
}

export default function Scene({ onReady }: { onReady: (ready: boolean) => void }) {
  const [daylight, kitchenMap] = useLoader(THREE.TextureLoader, maps)
  useEffect(() => onReady(true), [onReady])
  const gltf = useLoader(GLTFLoader, '/models/island.glb', decoder)
  const [garden, room, kitchen] = useLoader(HDRLoader, probes)
  const island = useMemo(() => {
    daylight.colorSpace = THREE.SRGBColorSpace
    kitchenMap.flipY = false
    for (const probe of [garden, room, kitchen]) probe.mapping = THREE.EquirectangularReflectionMapping
    const model = gltf.scene.clone()
    model.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return
      mesh.material = finishMaterial(mesh.material.clone(), garden, room, daylight, kitchen)
      if (mesh.geometry.hasAttribute('uv1')) applyKitchenLight(mesh.material, kitchenMap)
      mesh.castShadow = !['Glass', 'Diffuser', 'Grass', 'Flatweave'].includes(mesh.material.name)
      mesh.receiveShadow = mesh.material.name !== 'Glass'
    })
    return model
  }, [gltf, garden, room, daylight, kitchen, kitchenMap])

  return (
    <>
      <hemisphereLight args={['#eef5ff', '#ffedda', 0.88]} />
      {/* Retain a local pendant highlight on the dishes. Mapped receivers use baked diffuse light. */}
      <Downlight x={-2.32} y={2.01} z={-3.79} power={2.65} />
      <Downlight x={-1.76} y={2.89} z={4.35} power={7.8} />
      <Downlight x={4.85} y={2.89} z={0.25} power={8.2} />
      <Downlight x={-2.02} y={2.68} z={0} power={4.2} />
      <directionalLight
        position={[-12, 15, -6]}
        intensity={3.1}
        color="#fff5e4"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={0.5}
        shadow-camera-far={46}
        shadow-bias={-0.00009}
        shadow-normalBias={0.012}
        shadow-radius={3.3}
        shadow-blurSamples={6}
        shadow-autoUpdate={false}
        shadow-needsUpdate={true}
      />
      <primitive object={island} dispose={null} />
    </>
  )
}
