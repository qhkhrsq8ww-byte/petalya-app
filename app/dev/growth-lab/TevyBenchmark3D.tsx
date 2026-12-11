'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const MODEL_URL = '/botanical/sunflower/tevy-sunflower-v1-lod0.glb'
const BASIS_URL = '/botanical/basis/'

function TevyModel() {
  const gl = useThree((state) => state.gl)
  const gltf = useLoader(GLTFLoader, MODEL_URL, (loader) => {
    const ktx2 = new KTX2Loader().setTranscoderPath(BASIS_URL).detectSupport(gl)
    loader.setKTX2Loader(ktx2)
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
  const fitted = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const bounds = new THREE.Box3().setFromObject(scene)
    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const groundY = bounds.min.y
    const scale = 2.55 / Math.max(size.y, 0.001)
    return { scene, center, groundY, scale }
  }, [gltf.scene])
  return <group scale={fitted.scale} position={[-fitted.center.x * fitted.scale, -0.91 - fitted.groundY * fitted.scale, -fitted.center.z * fitted.scale]}><primitive object={fitted.scene} /></group>
}

export default function TevyBenchmark3D() {
  return <div className="h-full w-full">
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3.2, 2.7, 5.5], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#eee7d9']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.45} color="#d9c99e" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial color="#e2d7c3" roughness={1} />
      </mesh>
      <Suspense fallback={<mesh><sphereGeometry args={[0.08]} /><meshStandardMaterial color="#9b8656" /></mesh>}>
        <TevyModel />
      </Suspense>
    </Canvas>
  </div>
}
