'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { evaluateGrowth, hashSeed } from '@/src/botanical/core/growth'

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.19, 0.16, 0.145, 0.43)
  shape.quadraticCurveTo(0.105, 0.82, 0, 1)
  shape.quadraticCurveTo(-0.105, 0.82, -0.145, 0.43)
  shape.quadraticCurveTo(-0.19, 0.16, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 18)
  geometry.computeVertexNormals()
  return geometry
}

function Stem({ height, lean }: { height: number; lean: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.009, height * 0.34, 0),
      new THREE.Vector3(lean * 0.018, height * 0.72, 0),
      new THREE.Vector3(lean * 0.025, height, 0),
    ])
    return new THREE.TubeGeometry(curve, 36, 0.026, 10, false)
  }, [height, lean])
  return <mesh geometry={geometry} castShadow><meshStandardMaterial color="#62794b" roughness={0.9} /></mesh>
}

function Leaves({ count, height, spread }: { count: number; height: number; spread: number }) {
  const geometry = useMemo(makeLeafGeometry, [])
  const leaves = useMemo(() => Array.from({ length: count }, (_, index) => {
    const angle = index * GOLDEN_ANGLE
    const vertical = (index + 1) / (count + 1)
    const length = (0.28 + Math.sin(vertical * Math.PI) * 0.22) * spread
    const y = height * (0.13 + vertical * 0.67)
    const droop = 0.2 + vertical * 0.26
    return { key: index, angle, y, length, droop }
  }), [count, height, spread])

  return <group>
    {leaves.map((leaf) => <group key={leaf.key} position={[0, leaf.y, 0]} rotation={[0, leaf.angle, -Math.PI / 2 + leaf.droop]} scale={[leaf.length, leaf.length, leaf.length]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#718957" roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.48, 0.006]} scale={[0.008, 0.46, 0.004]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#b9c394" roughness={0.95} />
      </mesh>
    </group>)}
  </group>
}

function makeSeedDisk(): THREE.BufferGeometry {
  const positions: number[] = []
  const count = 520
  for (let index = 0; index < count; index += 1) {
    const radius = 0.145 * Math.sqrt((index + 0.5) / count)
    const angle = index * GOLDEN_ANGLE
    positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.006)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
}

function makePetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.045, 0.09, 0.038, 0.25, 0, 0.34)
  shape.bezierCurveTo(-0.038, 0.25, -0.045, 0.09, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 12)
  geometry.computeVertexNormals()
  return geometry
}

function FlowerHead({ open, scale }: { open: number; scale: number }) {
  const petalGeometry = useMemo(makePetalGeometry, [])
  const seedGeometry = useMemo(makeSeedDisk, [])
  const petalCount = 34
  const petalRadius = 0.075 + open * 0.075 * scale
  return <group rotation={[-0.24, 0, 0]}>
    <mesh position={[0, 0, -0.018]} scale={[0.19, 0.19, 0.075]} castShadow>
      <sphereGeometry args={[1, 32, 20]} />
      <meshStandardMaterial color="#657b43" roughness={0.92} />
    </mesh>
    {Array.from({ length: petalCount }, (_, index) => {
      const angle = index * Math.PI * 2 / petalCount
      return <mesh key={index} geometry={petalGeometry} position={[Math.cos(angle) * petalRadius, Math.sin(angle) * petalRadius, 0]} rotation={[0, 0, angle - Math.PI / 2]} scale={[open, open, 1]} castShadow>
        <meshStandardMaterial color={index % 5 === 0 ? '#e9bd5b' : '#dba844'} roughness={0.76} side={THREE.DoubleSide} />
      </mesh>
    })}
    <mesh position={[0, 0, 0.012]} scale={[0.17, 0.17, 0.055]} castShadow>
      <sphereGeometry args={[1, 40, 28]} />
      <meshStandardMaterial color="#714824" roughness={1} />
    </mesh>
    <points geometry={seedGeometry} position={[0, 0, 0.071]}>
      <pointsMaterial color="#c18a43" size={0.012} sizeAttenuation />
    </points>
  </group>
}

function Sunflower({ day, seed }: { day: number; seed: string }) {
  const plant = evaluateGrowth({ ageDays: day, seed })
  const height = 0.35 + plant.stemHeight * 1.35
  const windRef = useRef<THREE.Group | null>(null)
  const windPhase = (hashSeed(seed) % 1000) / 1000 * Math.PI * 2

  useFrame(({ clock }) => {
    if (!windRef.current) return
    // Presentation-only wind: never writes to the canonical growth state.
    windRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.48 + windPhase) * 0.012
  })

  return <group position={[0, -0.9, 0]}>
    <Stem height={height} lean={plant.variation.stemLean} />
    <group ref={windRef}>
      <Leaves count={plant.leafCount} height={height} spread={plant.variation.leafSpread} />
      {plant.budScale > 0.02 && <group position={[plant.variation.stemLean * 0.025, height, 0]}>
        {plant.flowerOpen < 0.08
          ? <mesh scale={[0.12 + plant.budScale * 0.04, 0.15 + plant.budScale * 0.05, 0.12]} castShadow><sphereGeometry args={[1, 24, 18]}/><meshStandardMaterial color="#738653" roughness={0.9}/></mesh>
          : <FlowerHead open={plant.flowerOpen} scale={plant.variation.bloomScale} />}
      </group>}
    </group>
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
