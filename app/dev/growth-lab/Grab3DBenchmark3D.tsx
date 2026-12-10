'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const MODEL_URL = '/botanical/sunflower/grab3d-sunflower-crop-stages.glb'
const STAGE_NAMES = [1, 2, 3, 4].map((stage) => `sunflower-crop-stages_stage${stage}`)

function StageModel({ stage }: { stage: number }) {
  const gltf = useLoader(GLTFLoader, MODEL_URL)
  const fitted = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const bounds = new THREE.Box3().setFromObject(scene)
    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const groundY = bounds.min.y
    const targetHeight = 2.55
    const scale = targetHeight / Math.max(size.y, 0.001)
    scene.traverse((object) => {
      if (object.name && STAGE_NAMES.includes(object.name)) {
        object.visible = object.name === STAGE_NAMES[stage - 1]
      }
    })
    return { scene, center, groundY, scale }
  }, [gltf.scene, stage])
  return <group scale={fitted.scale} position={[-fitted.center.x * fitted.scale, -0.91 - fitted.groundY * fitted.scale, -fitted.center.z * fitted.scale]}>
    <primitive object={fitted.scene} />
  </group>
}

export default function Grab3DBenchmark3D({ stage }: { stage: number }) {
  return <div className="h-full w-full">
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3.2, 2.7, 5.5], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#eee7d9']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 6, 4]} intensity={2.1} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#d9c99e" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.91, 0]} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial color="#e2d7c3" roughness={1} />
      </mesh>
      <Suspense fallback={<mesh><sphereGeometry args={[0.08]} /><meshStandardMaterial color="#9b8656" /></mesh>}>
        <StageModel stage={stage} />
      </Suspense>
    </Canvas>
  </div>
}
