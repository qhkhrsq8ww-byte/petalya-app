import test from "node:test"
import assert from "node:assert/strict"
import {createTreeSkeleton,sampleTreeGrowth,captureTreeKeyframe,restoreTreeKeyframe,NEUTRAL_TREE_ENVIRONMENT} from "../src/botanical/core/tree-skeleton.ts"

test("woody presets have deterministic connected node graphs and distinct silhouettes",()=>{
 for(const preset of ["pine","willow","cherry"]){
  const a=createTreeSkeleton(preset,"stable"),b=createTreeSkeleton(preset,"stable")
  assert.deepEqual(a,b);assert.ok(a.nodes.length>30);assert.equal(a.nodes[0].parentId,null)
  assert.ok(a.nodes.every(n=>n.parentId===null||a.nodes.some(p=>p.id===n.parentId)))
 }
 assert.notEqual(createTreeSkeleton("pine","s").topologyHash,createTreeSkeleton("willow","s").topologyHash)
})
test("growth is continuous, age-triggered and independently replayable",()=>{
 const tree=createTreeSkeleton("cherry","replay")
 const a=sampleTreeGrowth(tree,1),b=sampleTreeGrowth(tree,3),c=sampleTreeGrowth(tree,7)
 assert.ok(b.nodes.filter(n=>n.visible).length>=a.nodes.filter(n=>n.visible).length)
 assert.ok(c.nodes.filter(n=>n.visible).length>=b.nodes.filter(n=>n.visible).length)
 assert.deepEqual(sampleTreeGrowth(tree,3),b);assert.deepEqual(sampleTreeGrowth(tree,1),a)
})
test("resource availability changes branch timing and health without invalid values",()=>{
 const tree=createTreeSkeleton("pine","resource")
 const good=sampleTreeGrowth(tree,4,{light:1,water:1,nutrition:1})
 const poor=sampleTreeGrowth(tree,4,{light:.05,water:.05,nutrition:.05})
 assert.ok(good.nodes.filter(n=>n.visible).length>=poor.nodes.filter(n=>n.visible).length)
 assert.ok(good.nodes.reduce((s,n)=>s+n.health,0)>poor.nodes.reduce((s,n)=>s+n.health,0))
 for(const n of [...good.nodes,...poor.nodes])assert.ok([n.length,n.radius,n.health,n.end.x,n.end.y,n.end.z].every(Number.isFinite))
})
test("light, gravity and wind alter branch posture",()=>{
 const tree=createTreeSkeleton("willow","tropism")
 const calm=sampleTreeGrowth(tree,6,{...NEUTRAL_TREE_ENVIRONMENT,light:.4,gravity:.1,wind:0})
 const exposed=sampleTreeGrowth(tree,6,{...NEUTRAL_TREE_ENVIRONMENT,light:1,gravity:1,wind:1})
 const branch=n=>n.nodes.find(v=>v.kind==="branch"&&v.visible)
 assert.notDeepEqual(branch(calm).direction,branch(exposed).direction)
})
test("keyframes restore exactly and arbitrary age seek has no accumulated drift",()=>{
 const tree=createTreeSkeleton("cherry","keyframe"),sample=sampleTreeGrowth(tree,5.25)
 assert.deepEqual(restoreTreeKeyframe(captureTreeKeyframe(sample)),sample)
 assert.deepEqual(sampleTreeGrowth(tree,5.25),sample)
 assert.notEqual(sample.stateHash,sampleTreeGrowth(tree,5.26).stateHash)
})
test("different seeds change geometry but preserve node identity contract",()=>{
 const a=createTreeSkeleton("pine","a"),b=createTreeSkeleton("pine","b")
 assert.deepEqual(a.nodes.map(n=>n.id),b.nodes.map(n=>n.id))
 assert.notDeepEqual(a.nodes.map(n=>n.baseDirection),b.nodes.map(n=>n.baseDirection))
})
