'use client'

import { Canvas } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { evaluateGrowth } from '@/src/botanical/core/growth'

function Stem({ height, lean }: { height: number; lean: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.012, height * 0.34, 0),
      new THREE.Vector3(lean * 0.02, height * 0.72, 0),
      new THREE.Vector3(lean * 0.025, height, 0),
    ])
    return new THREE.TubeGeometry(curve, 28, 0.027, 8, false)
  }, [height, lean])
  return <mesh geometry={geometry} castShadow><meshStandardMaterial color="#61784a" roughness={0.88} /></mesh>
}

function Leaves({ count, height, spread }: { count: number; height: number; spread: number }) {
  const leaves = useMemo(() => Array.from({ length: count }, (_, index) => {
    const t = (index + 1) / (count + 1)
    const side = index % 2 === 0 ? -1 : 1
    const angle = side * (0.5 + (index % 3) * 0.22)
    const length = (0.2 + t * 0.22) * spread
    const y = height * (0.16 + t * 0.62)
    return { key: index, x: Math.sin(angle) * length * 0.5, y, z: Math.cos(angle) * length * 0.12, length, angle: side * (0.55 + (index % 3) * 0.12) }
  }), [count, height, spread])
  return <group>{leaves.map((leaf) => <group key={leaf.key} position={[leaf.x, leaf.y, leaf.z]} rotation={[0.15, 0, leaf.angle]}>
    <mesh scale={[leaf.length, leaf.length * 0.34, 0.018]} rotation={[0, 0, 0.12]} castShadow>
      <sphereGeometry args={[1, 20, 12]} />
      <meshStandardMaterial color="#718956" roughness={0.82} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[leaf.length * 0.34, 0, 0.012]} scale={[leaf.length * 0.36, 0.006, 0.004]}>
      <sphereGeometry args={[1, 12, 6]} />
      <meshStandardMaterial color="#bdc49a" roughness={0.9} />
    </mesh>
  </group>)}</group>
}

function FlowerHead({ open, scale }: { open: number; scale: number }) {
  const petalCount = 22
  const petals = useMemo(() => Array.from({ length: petalCount }, (_, index) => index * Math.PI * 2 / petalCount), [])
  const radius = 0.035 + open * 0.23 * scale
  return <group rotation={[-0.28, 0, 0]}>
    {petals.map((angle, index) => <mesh key={index} position={[Math.cos(angle) * radius * 0.62, Math.sin(angle) * radius * 0.62, 0]} rotation={[0, 0, angle - Math.PI / 2]} scale={[0.075 * open, 0.19 * open, 0.025]} castShadow>
      <sphereGeometry args={[1, 18, 12]} />
      <meshStandardMaterial color={index % 4 === 0 ? '#e4b64d' : '#d7a13b'} roughness={0.72} side={THREE.DoubleSide} />
    </mesh>)}
    <mesh position={[0, 0, 0.045]} scale={[0.095 + open * 0.09, 0.095 + open * 0.09, 0.065]} castShadow>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color="#704523" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 0.102]} scale={[0.066 + open * 0.045, 0.066 + open * 0.045, 0.012]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#a36c32" roughness={1} />
    </mesh>
  </group>
}

function Sunflower({ day, seed }: { day: number; seed: string }) {
  const plant = evaluateGrowth({ ageDays: day, seed })
  const height = 0.35 + plant.stemHeight * 1.35
  return <group position={[0, -0.9, 0]}>
    <Stem height={height} lean={plant.variation.stemLean} />
    <Leaves count={plant.leafCount} height={height} spread={plant.variation.leafSpread} />
    {plant.budScale > 0.02 && <group position={[plant.variation.stemLean * 0.025, height, 0]}>
      <FlowerHead open={plant.flowerOpen} scale={plant.variation.bloomScale} />
      {plant.flowerOpen < 0.08 && <mesh scale={[0.12, 0.15, 0.12]}><sphereGeometry args={[1, 20, 16]}/><meshStandardMaterial color="#738653" roughness={0.9}/></mesh>}
    </group>}
    <mesh position={[0, 0.015, 0]} scale={[0.17, 0.035, 0.13]} receiveShadow><sphereGeometry args={[1, 24, 12]}/><meshStandardMaterial color="#76644b" roughness={1}/></mesh>
  </group>
}

export default function Plant3D({ day, seed }: { day: number; seed: string }) {
  return <div className="h-full w-full">
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3.2, 2.7, 5.5], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#eee7d9']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <directionalLight position={[-4, 2, -3]} intensity={0.45} color="#d9c99e" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.91, 0]} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial color="#e2d7c3" roughness={1} />
      </mesh>
      <Sunflower day={day} seed={seed} />
    </Canvas>
  </div>
}
