'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { evaluateGrowth, hashSeed } from '@/src/botanical/core/growth'
import { describePlantOrgans, type CotyledonOrgan, type LeafOrgan, type RootSystemOrgan } from '@/src/botanical/core/organs'
import type { PlantEnvironment } from '@/src/botanical/core/environment'

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

function makeLeafGeometry(): THREE.BufferGeometry {
  // Broad ovate sunflower leaf with shallow, repeated marginal teeth.
  const shape = new THREE.Shape()
  const samples = 18
  shape.moveTo(0, 0)
  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples
    const halfWidth = 0.205 * Math.pow(Math.sin(Math.PI * t), 0.82)
    const tooth = i < samples ? (i % 2 === 0 ? 0.012 : -0.006) : 0
    shape.lineTo(halfWidth + tooth, t)
  }
  shape.lineTo(0, 1)
  for (let i = samples - 1; i >= 1; i -= 1) {
    const t = i / samples
    const halfWidth = 0.205 * Math.pow(Math.sin(Math.PI * t), 0.82)
    const tooth = i < samples ? (i % 2 === 0 ? 0.012 : -0.006) : 0
    shape.lineTo(-halfWidth - tooth, t)
  }
  shape.closePath()
  const geometry = new THREE.ShapeGeometry(shape, 32)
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

function Seed() {
  return <group position={[0, 0.025, 0]} rotation={[0.18, 0.2, 0.35]}>
    <mesh scale={[0.046, 0.024, 0.031]} castShadow>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color="#765235" roughness={0.96} />
    </mesh>
    <mesh position={[0, 0.006, 0.006]} scale={[0.018, 0.007, 0.025]}>
      <sphereGeometry args={[1, 16, 10]} />
      <meshStandardMaterial color="#a27b4c" roughness={0.96} />
    </mesh>
  </group>
}

function Stem({ internodes, lean }: { internodes: number[]; lean: number }) {
  const totalHeight = internodes.reduce((sum, length) => sum + length, 0)
  let accumulated = 0
  return <group>
    {internodes.map((length, index) => {
      const start = accumulated
      accumulated += length
      if (length <= 0.0005) return null
      const midpoint = (start + length * 0.5) / Math.max(totalHeight, 0.001)
      const end = accumulated / Math.max(totalHeight, 0.001)
      const startX = lean * 0.008 * Math.pow(start / Math.max(totalHeight, 0.001), 1.55)
      const endX = lean * 0.008 * Math.pow(end, 1.55)
      const radiusBottom = 0.032 * (1 - midpoint * 0.48)
      const radiusTop = radiusBottom * (1 - 0.035 - index * 0.0008)
      const tilt = -Math.atan2(endX - startX, length)
      return <mesh key={index} position={[(startX + endX) * 0.5, start + length * 0.5, 0]} rotation={[0, 0, tilt]} castShadow receiveShadow>
        <cylinderGeometry args={[radiusTop, radiusBottom, length + 0.003, 12, 1]} />
        <meshStandardMaterial color="#62794b" roughness={0.88} />
      </mesh>
    })}
  </group>
}

function StemNodes({ heights, visibility }: { heights: number[]; visibility: number[] }) {
  return <group>
    {heights.map((nodeHeight, index) => <mesh key={index} position={[0, nodeHeight, 0]} scale={[0.037 * visibility[index], 0.026 * visibility[index], 0.037 * visibility[index]]} castShadow>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color="#708653" roughness={0.9} />
    </mesh>)}
  </group>
}

function Cotyledons({ organs, height }: { organs: CotyledonOrgan[]; height: number }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.absellipse(0, 0.5, 0.17, 0.48, 0, Math.PI * 2, false, 0)
    const result = new THREE.ShapeGeometry(shape, 24)
    result.computeVertexNormals()
    return result
  }, [])
  return <group>
    {organs.map((organ) => <group key={organ.id} position={[0, height * 0.13, 0]} rotation={[0, organ.angle, -Math.PI / 2]} scale={[organ.length * organ.visibility, organ.length * organ.widthRatio * organ.visibility, organ.length * organ.visibility]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial color={new THREE.Color('#91a968').lerp(new THREE.Color('#aa9668'), organ.senescence * 0.72)} roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
    </group>)}
  </group>
}

function Leaves({ organs, height }: { organs: LeafOrgan[]; height: number }) {
  const geometry = useMemo(makeLeafGeometry, [])
  const veinGeometry = useMemo(() => new THREE.TubeGeometry(
    new THREE.LineCurve3(new THREE.Vector3(0, 0.02, 0.009), new THREE.Vector3(0, 0.96, 0.009)),
    12, 0.003, 5, false,
  ), [])
  const secondaryVeinGeometry = useMemo(() => {
    const positions: number[] = []
    for (let index = 1; index <= 5; index += 1) {
      const y = index / 6
      const halfWidth = 0.205 * Math.pow(Math.sin(Math.PI * y), 0.82) * 0.78
      positions.push(0, y, 0.009, halfWidth, y + 0.075, 0.009)
      positions.push(0, y, 0.009, -halfWidth, y + 0.075, 0.009)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    return geometry
  }, [])
  const leaves = organs.map((organ) => ({ key: organ.id, angle: organ.angle, y: height * organ.heightRatio, length: organ.length, widthRatio: organ.widthRatio, petioleLength: organ.petioleLength, visibility: organ.visibility, unfold: organ.unfold, droop: organ.droop, senescence: organ.senescence }))

  return <group>
    {leaves.map((leaf) => {
      const unfoldingWidth = 0.28 + leaf.unfold * 0.72
      const unfoldingCurl = (1 - leaf.unfold) * 0.42
      return <group key={leaf.key} position={[0, leaf.y, 0]} rotation={[unfoldingCurl, leaf.angle, -Math.PI / 2 + leaf.droop + unfoldingCurl * 0.35]} scale={[leaf.length * leaf.visibility, leaf.length * leaf.widthRatio * leaf.visibility * unfoldingWidth, leaf.length * leaf.visibility]}>

      <mesh position={[0, (leaf.petioleLength / Math.max(leaf.length * leaf.widthRatio, 0.001)) * 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.009, 0.014, leaf.petioleLength / Math.max(leaf.length * leaf.widthRatio, 0.001), 7]} />
        <meshStandardMaterial color="#62794b" roughness={0.9} />
      </mesh>
      <mesh geometry={geometry} position={[0, leaf.petioleLength / Math.max(leaf.length * leaf.widthRatio, 0.001), 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={new THREE.Color('#718957').lerp(new THREE.Color('#9a8054'), leaf.senescence * 0.72)} roughness={0.78 + leaf.senescence * 0.16} side={THREE.DoubleSide} transmission={0.16 * (1 - leaf.senescence)} thickness={0.08} ior={1.36} attenuationColor="#9dbb72" attenuationDistance={0.35} sheen={0.2} sheenRoughness={0.9} />
      </mesh>
      <mesh geometry={veinGeometry} position={[0, leaf.petioleLength / Math.max(leaf.length * leaf.widthRatio, 0.001), 0]}>
        <meshStandardMaterial color="#b9c394" roughness={0.95} emissive="#8ea76b" emissiveIntensity={0.08} />
      </mesh>
      <lineSegments geometry={secondaryVeinGeometry} position={[0, leaf.petioleLength / Math.max(leaf.length * leaf.widthRatio, 0.001), 0]}>
        <lineBasicMaterial color="#a8ba82" transparent opacity={0.72 * leaf.unfold} />
      </lineSegments>
    </group>
    })}
  </group>
}

function makeRootGeometry(length: number, radius: number, angle = 0, lateral = false, taprootLength = 0): THREE.TubeGeometry {
  const points = lateral
    ? [
        new THREE.Vector3(0, -taprootLength * 0.28, 0),
        new THREE.Vector3(Math.cos(angle) * length * 0.34, -taprootLength * 0.38, Math.sin(angle) * length * 0.34),
        new THREE.Vector3(Math.cos(angle) * length * 0.72, -taprootLength * 0.48, Math.sin(angle) * length * 0.72),
        new THREE.Vector3(Math.cos(angle) * length, -taprootLength * 0.58, Math.sin(angle) * length),
      ]
    : [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.006, -length * 0.38, 0),
        new THREE.Vector3(-0.004, -length * 0.72, 0.004),
        new THREE.Vector3(0, -length, 0),
      ]
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, radius, 6, false)
}

function RootSystem({ roots }: { roots: RootSystemOrgan | null }) {
  const taprootGeometry = useMemo(
    () => roots ? makeRootGeometry(roots.taproot.length, roots.taproot.radius) : null,
    [roots?.taproot.length, roots?.taproot.radius],
  )
  const lateralGeometries = useMemo(
    () => roots ? roots.laterals.map((root) => ({
      id: root.id,
      visibility: root.visibility,
      geometry: makeRootGeometry(root.length, root.radius, root.angle, true, roots.taproot.length),
    })) : [],
    [roots],
  )
  if (!roots || !taprootGeometry) return null
  return <group>
    <mesh geometry={taprootGeometry} scale={[1, roots.taproot.visibility, 1]} castShadow>
      <meshStandardMaterial color="#9a7650" roughness={1} />
    </mesh>
    {lateralGeometries.map((root) => <mesh key={root.id} geometry={root.geometry} scale={[root.visibility, root.visibility, root.visibility]} castShadow>
      <meshStandardMaterial color="#ad8a62" roughness={1} />
    </mesh>)}
  </group>
}

function makeDiscFloretTransforms(count: number): THREE.Matrix4[] {
  const transforms: THREE.Matrix4[] = []
  const dummy = new THREE.Object3D()
  for (let index = 0; index < count; index += 1) {
    const radius = 0.158 * Math.sqrt((index + 0.5) / count)
    const angle = index * GOLDEN_ANGLE
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const size = 0.72 + 0.28 * Math.sin(index * 12.9898)
    dummy.position.set(x, y, 0.055)
    dummy.rotation.set(Math.PI / 2 + 0.12 * Math.sin(angle), 0, angle)
    dummy.scale.set(0.006 * size, 0.018 * size, 0.006 * size)
    dummy.updateMatrix()
    transforms.push(dummy.matrix.clone())
  }
  return transforms
}

function DiscFlorets({ senescence, count, anthesisProgress, seedFill, discMaturity }: { senescence: number; count: number; anthesisProgress: number; seedFill: number; discMaturity: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const transforms = useMemo(() => makeDiscFloretTransforms(count), [count])
  const geometry = useMemo(() => new THREE.ConeGeometry(1, 2, 5), [])
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b87932', roughness: 0.92 }), [])
  useLayoutEffect(() => {
    if (!meshRef.current) return
    const dummy = new THREE.Object3D()
    const pollen = new THREE.Color('#b87932')
    const amber = new THREE.Color('#d49a3c')
    const seed = new THREE.Color('#493522')
    transforms.forEach((matrix, index) => {
      const radial = Math.sqrt((index + 0.5) / Math.max(count, 1))
      // Disc florets progress from the rim toward the centre.
      const opened = Math.max(0, Math.min(1, (anthesisProgress - (1 - radial) * 0.78) / 0.22))
      const filled = seedFill * (0.72 + 0.28 * radial)
      dummy.position.setFromMatrixPosition(matrix)
      dummy.quaternion.setFromRotationMatrix(matrix)
      const baseScale = 0.72 + 0.28 * Math.sin(index * 12.9898)
      const size = baseScale * (0.015 + opened * 0.985) * (1 + filled * 0.28)
      dummy.scale.set(0.006 * size, 0.018 * size, 0.006 * size)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(index, dummy.matrix)
      const color = pollen.clone().lerp(amber, opened * (1 - discMaturity) * 0.55).lerp(seed, Math.max(discMaturity, filled) * 0.92)
      color.lerp(seed, senescence * 0.16)
      meshRef.current!.setColorAt(index, color)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  }, [transforms, count, anthesisProgress, seedFill, discMaturity, senescence])
  return <instancedMesh ref={meshRef} args={[geometry, material, transforms.length]} frustumCulled={false} />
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

function FlowerHead({ open, budScale, scale, senescence, rayFloretCount, rayFloretScale, discFloretCount, colorHue, colorSaturation, receptacleScale, bractScale, rayFloretAbscission, discMaturity, anthesisProgress, seedFill }: { open: number; budScale: number; scale: number; senescence: number; rayFloretCount: number; rayFloretScale: number; discFloretCount: number; colorHue: number; colorSaturation: number; receptacleScale: number; bractScale: number; rayFloretAbscission: number; discMaturity: number; anthesisProgress: number; seedFill: number }) {
  const petalGeometry = useMemo(makePetalGeometry, [])
  const petalCount = rayFloretCount
  const petalColor = new THREE.Color().setHSL(colorHue / 360, colorSaturation, 0.62)
  const petalRadius = 0.075 + open * 0.065 * scale
  const bractGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.quadraticCurveTo(0.08, 0.08, 0.055, 0.26)
    shape.quadraticCurveTo(0, 0.34, -0.055, 0.26)
    shape.quadraticCurveTo(-0.08, 0.08, 0, 0)
    return new THREE.ShapeGeometry(shape, 12)
  }, [])
  return <group rotation={[-0.34, 0, 0.12]} scale={0.62 + scale * 0.38}>
    <mesh position={[0, 0, -0.006]} scale={[0.07 + budScale * 0.075, 0.07 + budScale * 0.075, (0.05 + budScale * 0.035) * (1 - open * 0.88)]} castShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#71864b" roughness={0.94} transparent opacity={1 - open * 0.9} />
    </mesh>
    <mesh position={[0, 0, -0.035]} scale={[0.19 * receptacleScale, 0.19 * receptacleScale, 0.07 * receptacleScale]} castShadow>
      <sphereGeometry args={[1, 32, 20]} />
      <meshStandardMaterial color={new THREE.Color("#6c7b45").lerp(new THREE.Color("#493522"), senescence)} roughness={0.94} />
    </mesh>
    {[0, 1, 2].map((row) => Array.from({ length: 24 }, (_, index) => {
      const angle = (index + row * 0.5) * Math.PI * 2 / 24
      const radial = 0.072 + row * 0.032 + open * (0.018 + row * 0.006)
      const spread = bractScale * (0.58 + open * 0.42)
      return <mesh key={row + '-' + index} geometry={bractGeometry} position={[Math.cos(angle) * radial, Math.sin(angle) * radial, -0.035 + row * 0.006]} rotation={[0, 0, angle - Math.PI / 2]} scale={[0.7 * spread, 0.8 * spread, 1]} castShadow>
        <meshStandardMaterial color={row === 0 ? "#71864b" : "#829657"} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    }))}
    {[0, 1].map((row) => Array.from({ length: petalCount }, (_, index) => {
      const angle = (index + row * 0.5) * Math.PI * 2 / petalCount
      const petalScale = open * rayFloretScale * (1 - rayFloretAbscission) * (1 - senescence * 0.28) * (0.88 + 0.12 * Math.sin(index * 2.4 + row))
      return <mesh key={row + '-' + index} geometry={petalGeometry} position={[Math.cos(angle) * (petalRadius + row * 0.018), Math.sin(angle) * (petalRadius + row * 0.018), 0.004 + row * 0.002]} rotation={[0, 0, angle - Math.PI / 2]} scale={[petalScale * 0.9, petalScale * 0.94, 1]} castShadow>
        <meshPhysicalMaterial color={petalColor.clone().lerp(new THREE.Color('#9b8656'), senescence * 0.62)} roughness={0.62 + senescence * 0.28} sheen={0.35 * (1 - senescence)} sheenRoughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    }))}
    <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]} scale={[0.17 * open, 0.17 * open, 0.17 * open]} castShadow>
      <cylinderGeometry args={[1, 1, 0.025, 48]} />
      <meshStandardMaterial color={new THREE.Color("#694522").lerp(new THREE.Color("#493522"), senescence)} roughness={1} />
    </mesh>
    <DiscFlorets senescence={senescence} count={discFloretCount} anthesisProgress={anthesisProgress} seedFill={seedFill} discMaturity={discMaturity} />
  </group>
}

function Sunflower({ day, seed, environment }: { day: number; seed: string; environment: PlantEnvironment }) {
  const plant = evaluateGrowth({ ageDays: day, seed, environment })
  const organs = describePlantOrgans(plant)
  const height = organs.stem?.height ?? (0.35 + plant.stemHeight * 1.35) * (0.2 + 0.8 * plant.emergence)
  const windRef = useRef<THREE.Group | null>(null)
  const windPhase = (hashSeed(seed) % 1000) / 1000 * Math.PI * 2

  useFrame(({ clock }) => {
    if (!windRef.current) return
    windRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.42 + windPhase) * 0.009
  })

  return (
    <group position={[0, -0.9, 0]}>
      <group scale={[1.28, 1.28, 1.28]}>
        <RootSystem roots={organs.roots} />
        {organs.stem === null ? <Seed /> : <><Stem internodes={organs.stem.internodes} lean={organs.stem.lean} /><StemNodes heights={organs.stem.nodeHeights} visibility={organs.stem.nodeVisibility} /></>}
        {plant.emergence >= 0.04 && (
          <group ref={windRef}>
            <Cotyledons organs={organs.cotyledons} height={height} />
            <Leaves organs={organs.leaves} height={height} />
            {organs.flower && (
              <group position={[(organs.stem?.lean ?? plant.variation.stemLean) * 0.026, height, 0]} rotation={[0, 0, organs.flower.headDroop * 0.52]}>
                <FlowerHead open={organs.flower.openness} budScale={organs.flower.budScale} scale={organs.flower.scale} senescence={organs.flower.senescence} rayFloretCount={organs.flower.rayFloretCount} rayFloretScale={organs.flower.rayFloretScale} discFloretCount={organs.flower.discFloretCount} colorHue={organs.flower.colorHue} colorSaturation={organs.flower.colorSaturation} receptacleScale={organs.flower.receptacleScale} bractScale={organs.flower.bractScale} rayFloretAbscission={organs.flower.rayFloretAbscission} discMaturity={organs.flower.discMaturity} anthesisProgress={organs.flower.anthesisProgress} seedFill={organs.flower.seedFill} />
              </group>
            )}
          </group>
        )}
        <mesh position={[0, 0.015, 0]} scale={[0.17, 0.035, 0.13]} receiveShadow>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color="#76644b" roughness={1} />
        </mesh>
      </group>
    </group>
  )
}

export default function Plant3D({ day, seed, environment }: { day: number; seed: string; environment: PlantEnvironment }) {
  return <div className="h-full w-full">
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [3.2, 2.7, 5.5], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#eee7d9']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <directionalLight position={[-4, 2, -3]} intensity={0.45} color="#d9c99e" />
      <directionalLight position={[0, 3, -4]} intensity={0.65} color="#d8e8b6" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.91, 0]} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial color="#b9a17e" roughness={1} transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <Sunflower day={day} seed={seed} environment={environment} />
    </Canvas>
  </div>
}
