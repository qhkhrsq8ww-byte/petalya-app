'use client'
import {Canvas} from '@react-three/fiber'
import {useMemo} from 'react'
import * as THREE from 'three'
import {createTreeSkeleton,sampleTreeGrowth,type TreePreset,type TreeEnvironment} from '@/src/botanical/core/tree-skeleton'

function Branches({preset,seed,age,environment}:{preset:TreePreset;seed:string;age:number;environment:TreeEnvironment}){
 const skeleton=useMemo(()=>createTreeSkeleton(preset,seed),[preset,seed])
 const snapshot=useMemo(()=>sampleTreeGrowth(skeleton,age,environment),[skeleton,age,environment])
 const materialColor=preset==="pine"?"#657b50":preset==="willow"?"#78905d":"#78664f"
 return <group>
  {snapshot.nodes.filter(n=>n.visible&&n.length>.002).map(node=>{
   const start=new THREE.Vector3(node.start.x,node.start.y,node.start.z)
   const end=new THREE.Vector3(node.end.x,node.end.y,node.end.z)
   const delta=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5)
   const quaternion=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize())
   const color=new THREE.Color(node.senescent?"#8b7658":materialColor).lerp(new THREE.Color("#a18a62"),1-node.health)
   return <mesh key={node.id} position={mid} quaternion={quaternion} castShadow>
    <cylinderGeometry args={[Math.max(.001,node.radius*.72),Math.max(.001,node.radius),delta.length(),7,1]}/>
    <meshStandardMaterial color={color} roughness={.9}/>
   </mesh>
  })}
  {snapshot.nodes.filter(n=>n.visible&&n.kind==="branch"&&n.growthProgress>.45).map(n=><mesh key={"bud-"+n.id} position={[n.end.x,n.end.y,n.end.z]} scale={preset==="pine"?.035:.045}>
   <sphereGeometry args={[1,8,7]}/><meshStandardMaterial color={preset==="cherry"?"#a5a96b":"#728c54"}/>
  </mesh>)}
 </group>
}
export default function TreeGrowth3D({preset,seed,age,environment}:{preset:TreePreset;seed:string;age:number;environment:TreeEnvironment}){
 return <Canvas camera={{position:[5,4.2,7],fov:34}} shadows>
  <color attach="background" args={['#eee7d9']}/>
  <ambientLight intensity={1.5}/><directionalLight position={[5,8,4]} intensity={2.2} castShadow/>
  <gridHelper args={[8,16,'#c9bda8','#ded5c5']}/>
  <Branches preset={preset} seed={seed} age={age} environment={environment}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.025,0]} receiveShadow><planeGeometry args={[20,20]}/><shadowMaterial opacity={.12}/></mesh>
 </Canvas>
}
