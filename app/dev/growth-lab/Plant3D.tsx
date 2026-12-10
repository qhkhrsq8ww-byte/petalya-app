'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { evaluateGrowth, hashSeed } from '@/src/botanical/core/growth'

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

function makeLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.13, 0.08, 0.19, 0.28)
  shape.quadraticCurveTo(0.23, 0.55, 0.1, 0.78)
  shape.quadraticCurveTo(0.04, 0.91, 0, 1)
  shape.quadraticCurveTo(-0.04, 0.91, -0.1, 0.78)
  shape.quadraticCurveTo(-0.23, 0.55, -0.19, 0.28)
  shape.quadraticCurveTo(-0.13, 0.08, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 24)
  geometry.computeVertexNormals()
  return geometry
}

function makeTaperedStem(height: number, lean: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.008, height * 0.32, 0),
    new THREE.Vector3(lean * 0.018, height * 0.7, 0),
    new THREE.Vector3(lean * 0.026, height, 0),
  ])
  const segments = 48
  const radialSegments = 12
  const frames = curve.computeFrenetFrames(segments, false)
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments
    const center = curve.getPointAt(t)
    const radius = 0.032 * (1 - t * 0.48)
    for (let j = 0; j <= radialSegments; j += 1) {
      const v = j / radialSegments
      const angle = v * Math.PI * 2
      const radial = frames.normals[i].clone().multiplyScalar(Math.cos(angle))
        .add(frames.binormals[i].clone().multiplyScalar(Math.sin(angle)))
      const point = center.clone().addScaledVector(radial, radius)
      positions.push(point.x, point.y, point.z)
      normals.push(radial.x, radial.y, radial.z)
      uvs.push(v, t)
      if (i < segments && j < radialSegments) {
        const a = i * (radialSegments + 1) + j
        const b = a + radialSegments + 1
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

function Stem({ height, lean }: { height: number; lean: number }) {
  const geometry = useMemo(() => makeTaperedStem(height, lean), [height, lean])
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color="#62794b" roughness={0.88} />
  </mesh>
}

function Leaves({ count, height, spread, unfold }: { count: number; height: number; spread: number; unfold: number }) {
  const geometry = useMemo(makeLeafGeometry, [])
  const veinGeometry = useMemo(() => new THREE.TubeGeometry(
    new THREE.LineCurve3(new THREE.Vector3(0, 0.02, 0.009), new THREE.Vector3(0, 0.96, 0.009)),
    12, 0.003, 5, false,
  ), [])
  const leaves = useMemo(() => Array.from({ length: count }, (_, index) => {
    // Sunflower stem leaves are alternate; golden-angle phyllotaxis belongs on the capitulum disk.
    const angle = index * Math.PI + (index % 2 === 0 ? -0.12 : 0.12)
    const vertical = (index + 1) / (count + 1)
    const length = (0.26 + Math.sin(vertical * Math.PI) * 0.24) * spread * (0.42 + unfold * 0.58)
    const y = height * (0.12 + vertical * 0.68)
    const droop = 0.12 + vertical * 0.34
    return { key: index, angle, y, length, droop }
  }), [count, height, spread, unfold])

  return <group>
    {leaves.map((leaf) => <group key={leaf.key} position={[0, leaf.y, 0]} rotation={[0, leaf.angle, -Math.PI / 2 + leaf.droop]} scale={[leaf.length, leaf.length, leaf.length]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#718957" roughness={0.84} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={veinGeometry}>
        <meshStandardMaterial color="#b9c394" roughness={0.95} />
      </mesh>
    </group>)}
  </group>
}

function makeSeedDisk(): THREE.BufferGeometry {
  const positions: number[] = []
  const count = 720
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
  shape.bezierCurveTo(0.052, 0.1, 0.046, 0.27, 0, 0.37)
  shape.bezierCurveTo(-0.046, 0.27, -0.052, 0.1, 0, 0)
  const geometry = new THREE.ShapeGeometry(shape, 16)
  geometry.computeVertexNormals()
  return geometry
}

function FlowerHead({ open, scale }: { open: number; scale: number }) {
  const petalGeometry = useMemo(makePetalGeometry, [])
  const seedGeometry = useMemo(makeSeedDisk, [])
  const petalCount = 38
  const petalRadius = 0.065 + open * 0.085 * scale
  return <group rotation={[-0.34, 0, 0.12]}>
    <mesh position={[0, 0, -0.025]} scale={[0.19, 0.19, 0.075]} castShadow>
      <sphereGeometry args={[1, 32, 20]} />
      <meshStandardMaterial color="#657b43" roughness={0.92} />
    </mesh>
    {Array.from({ length: 18 }, (_, index) => {
      const angle = index * Math.PI * 2 / 18
      return <mesh key={index} geometry={petalGeometry} position={[Math.cos(angle) * 0.115, Math.sin(angle) * 0.115, -0.012]} rotation={[0, 0, angle - Math.PI / 2]} scale={[0.42, 0.7, 1]} castShadow>
        <meshStandardMaterial color="#6f8749" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    })}
    {Array.from({ length: petalCount }, (_, index) => {
      const angle = index * Math.PI * 2 / petalCount
      const petalScale = open * (0.88 + 0.12 * Math.sin(index * 2.4))
      return <mesh key={index} geometry={petalGeometry} position={[Math.cos(angle) * petalRadius, Math.sin(angle) * petalRadius, 0.008]} rotation={[0, 0, angle - Math.PI / 2]} scale={[petalScale, petalScale, 1]} castShadow>
        <meshStandardMaterial color={index % 6 === 0 ? '#edc96c' : '#dda943'} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
    })}
    <mesh position={[0, 0, 0.012]} scale={[0.17, 0.17, 0.055]} castShadow>
      <sphereGeometry args={[1, 40, 28]} />
      <meshStandardMaterial color="#714824" roughness={1} />
    </mesh>
    <points geometry={seedGeometry} position={[0, 0, 0.071]}>
      <pointsMaterial color="#c18a43" size={0.011} sizeAttenuation />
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
    windRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.42 + windPhase) * 0.009
  })

  return <group position={[0, -0.9, 0]}>
    <Stem height={height} lean={plant.variation.stemLean} />
    <group ref={windRef}>
      <Leaves count={plant.leafCount} height={height} spread={plant.variation.leafSpread} unfold={plant.leafUnfold} />
      {plant.budScale > 0.02 && <group position={[plant.variation.stemLean * 0.026, height, 0]}>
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
