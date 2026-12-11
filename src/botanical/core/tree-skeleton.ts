/**
 * Deterministic woody plant growth.
 * Native Petalya implementation of node skeletons, age/resource-triggered
 * branching, tropism, health/senescence, and replayable growth samples.
 */
export type TreePreset = "pine" | "willow" | "cherry"
export type TreeNodeKind = "trunk" | "branch"
export interface Vec3 { x:number; y:number; z:number }
export interface TreeEnvironment { light:number; water:number; nutrition:number; wind:number; gravity:number }
export interface TreeSkeletonNode {
  id:string; parentId:string|null; kind:TreeNodeKind; generation:number
  parentAttachment:number; baseDirection:Vec3; baseLength:number; baseRadius:number
  birthAge:number; growthDuration:number; branchPotential:number
}
export interface TreeSkeleton { preset:TreePreset; seed:string; nodes:readonly TreeSkeletonNode[]; topologyHash:string }
export interface TreeNodeSample extends TreeSkeletonNode {
  birthProgress:number; growthProgress:number; length:number; radius:number
  health:number; start:Vec3; end:Vec3; direction:Vec3
  visible:boolean; growing:boolean; senescent:boolean
}
export interface TreeGrowthSnapshot {
  schema:"petalya.tree-growth"; version:1; preset:TreePreset; seed:string
  ageYears:number; environment:TreeEnvironment; topologyHash:string
  nodes:TreeNodeSample[]; stateHash:string
}
const PRESETS:Record<TreePreset,{trunkSegments:number;branchLevels:number;branchesPerWhorl:number;trunkLength:number;branchLength:number;branchAngle:number;droop:number;growthYears:number;apical:number}> = {
  pine:{trunkSegments:9,branchLevels:3,branchesPerWhorl:5,trunkLength:.42,branchLength:.34,branchAngle:.82,droop:.06,growthYears:8,apical:.76},
  willow:{trunkSegments:6,branchLevels:3,branchesPerWhorl:4,trunkLength:.38,branchLength:.48,branchAngle:1.02,droop:.55,growthYears:6,apical:.34},
  cherry:{trunkSegments:7,branchLevels:3,branchesPerWhorl:4,trunkLength:.4,branchLength:.42,branchAngle:.94,droop:.16,growthYears:7,apical:.48},
}
export const NEUTRAL_TREE_ENVIRONMENT:TreeEnvironment={light:.72,water:.72,nutrition:.68,wind:.2,gravity:.5}
const clamp=(v:number,min=0,max=1)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:min))
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)}
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rand(seed:string,key:string){let x=(hash(seed+":"+key)+0x6d2b79f5)>>>0;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296}
const norm=(v:Vec3):Vec3=>{const n=Math.hypot(v.x,v.y,v.z)||1;return{x:v.x/n,y:v.y/n,z:v.z/n}}
const mix=(a:Vec3,b:Vec3,t:number)=>norm({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
const add=(a:Vec3,b:Vec3,s:number):Vec3=>({x:a.x+b.x*s,y:a.y+b.y*s,z:a.z+b.z*s})
const mul=(a:Vec3,s:number):Vec3=>({x:a.x*s,y:a.y*s,z:a.z*s})
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z
const UP:Vec3={x:0,y:1,z:0}
function branchDirection(angle:number,azimuth:number,droop:number,jitter:number):Vec3 {
 return norm({x:Math.sin(angle+jitter)*Math.cos(azimuth),y:Math.cos(angle)-droop,z:Math.sin(angle+jitter)*Math.sin(azimuth)})
}
export function normalizeTreeEnvironment(input:Partial<TreeEnvironment>={}):TreeEnvironment {
 return {light:clamp(input.light??.72),water:clamp(input.water??.72),nutrition:clamp(input.nutrition??.68),wind:clamp(input.wind??.2),gravity:clamp(input.gravity??.5)}
}
/** Build a stable potential-branch graph. Branch events activate nodes at age/resource thresholds. */
export function createTreeSkeleton(preset:TreePreset,seed:string):TreeSkeleton {
 const c=PRESETS[preset];const nodes:TreeSkeletonNode[]=[];const trunk:string[]=[]
 for(let i=0;i<c.trunkSegments;i++){
  const id="trunk-"+i;trunk.push(id)
  nodes.push({id,parentId:i?trunk[i-1]:null,kind:"trunk",generation:0,parentAttachment:1,
   baseDirection:norm({x:(rand(seed,id+"x")-.5)*.045,y:1,z:(rand(seed,id+"z")-.5)*.045}),
   baseLength:c.trunkLength*(1-i/(c.trunkSegments*1.8)),baseRadius:.085*(1-i/(c.trunkSegments*1.25)),
   birthAge:i*c.growthYears*.075,growthDuration:c.growthYears*.17,branchPotential:1})
 }
 let frontier=trunk.slice(1,-1)
 for(let level=1;level<=c.branchLevels;level++){
  const next:string[]=[]
  frontier.forEach((parentId,p)=>{
   const parent=nodes.find(n=>n.id===parentId)!
   for(let b=0;b<c.branchesPerWhorl;b++){
    const id="g"+level+"-"+parentId+"-b"+b
    const az=(b/c.branchesPerWhorl)*Math.PI*2+rand(seed,id+"phase")*.2
    const jitter=(rand(seed,id+"jitter")-.5)*.2
    nodes.push({id,parentId,kind:"branch",generation:level,parentAttachment:.68+rand(seed,id+"attach")*.27,
     baseDirection:branchDirection(c.branchAngle+(level-1)*.12,az,c.droop*(.3+level*.22),jitter),
     baseLength:c.branchLength*Math.pow(.63,level-1)*(.86+rand(seed,id+"length")*.28),
     baseRadius:Math.max(.005,parent.baseRadius*(preset==="pine"?.56:.48)),
     birthAge:parent.birthAge+c.growthYears*(.12+level*.105)+p*.012,
     growthDuration:c.growthYears*.2,branchPotential:.72+rand(seed,id+"potential")*.28})
    next.push(id)
   }
  });frontier=next
 }
 return {preset,seed,nodes,topologyHash:nodes.map(n=>n.id+":"+(n.parentId??"root")).join("|")}
}
function nodeHealth(age:number,node:TreeSkeletonNode,env:TreeEnvironment):number {
 const resource=clamp(env.light*.34+env.water*.27+env.nutrition*.29+(1-env.wind)*.1)
 const stress=clamp((.42-resource)*1.8)
 const recovery=clamp((resource-.58)*.55)
 const ageSenescence=smooth((age-(PRESETS[node.kind==="trunk"?"pine":"pine"].growthYears*2.8+node.generation*.8))/5)*.18
 return clamp(1-stress*smooth((age-node.birthAge)/2)*.72-ageSenescence+recovery*.2)
}
function stateHash(s:string){return hash(s).toString(16).padStart(8,"0")}
/** A pure age sample. No previous frame is mutated; arbitrary seeking and replay are safe. */
export function sampleTreeGrowth(skeleton:TreeSkeleton,ageYears:number,environment:Partial<TreeEnvironment>={}):TreeGrowthSnapshot {
 const age=Math.max(0,Number.isFinite(ageYears)?ageYears:0);const env=normalizeTreeEnvironment(environment)
 const c=PRESETS[skeleton.preset],resource=clamp(env.light*.34+env.water*.27+env.nutrition*.29+(1-env.wind)*.1)
 const byId=new Map<string,TreeNodeSample>(),samples:TreeNodeSample[]=[]
 for(const node of skeleton.nodes){
  const parent=node.parentId?byId.get(node.parentId):undefined
  const resourceDelay=(1-resource)*c.growthYears*.24
  const birthAge=node.birthAge+resourceDelay+(node.kind==="branch"?(1-node.branchPotential)*c.growthYears*.12:0)
  const birthProgress=smooth((age-birthAge)/Math.max(.05,node.growthDuration*.18))
  const apicalFactor=node.generation===0?1:1-c.apical*Math.max(0,1-node.parentAttachment)*.7
  const growthProgress=smooth((age-birthAge)/Math.max(.05,node.growthDuration*(1+(1-resource)*.8)))*apicalFactor
  const health=nodeHealth(age,node,env)
  const parentStart=parent?parent.start:{x:0,y:0,z:0},parentEnd=parent?parent.end:{x:0,y:0,z:0}
  const start=parent?add(parentStart,{x:parentEnd.x-parentStart.x,y:parentEnd.y-parentStart.y,z:parentEnd.z-parentStart.z},node.parentAttachment):{x:0,y:0,z:0}
  const base=node.baseDirection
  // Light seeking is strongest in lateral branches; gravity produces bounded sag.
  const phototropism=clamp((env.light-.35)*.22)
  const gravityPull=node.kind==="branch"?clamp(env.gravity*.13+(1-health)*.08):0
  const windDeflection=node.kind==="branch"?env.wind*.055:env.wind*.012
  const direction=mix(base,{x:base.x+phototropism*.28+windDeflection,y:base.y+phototropism*.12-gravityPull,z:base.z+windDeflection*.7},1)
  const length=node.baseLength*growthProgress*health
  const end=add(start,direction,length)
  const visible=birthProgress>.001&&growthProgress>.001&&health>.025
  const sample:TreeNodeSample={...node,birthAge,birthProgress,growthProgress,length,radius:node.baseRadius*Math.sqrt(growthProgress)*(.55+.45*health),health,start,end,direction,visible,growing:visible&&growthProgress<.999&&health>.2,senescent:health<.48}
  byId.set(node.id,sample);samples.push(sample)
 }
 const signature=[skeleton.topologyHash,age.toFixed(4),...Object.values(env).map(v=>v.toFixed(4)),...samples.flatMap(n=>[n.birthAge,n.length,n.health,n.end.x,n.end.y,n.end.z].map(v=>v.toFixed(4)))].join("|")
 return {schema:"petalya.tree-growth",version:1,preset:skeleton.preset,seed:skeleton.seed,ageYears:age,environment:env,topologyHash:skeleton.topologyHash,nodes:samples,stateHash:stateHash(signature)}
}
export function captureTreeKeyframe(snapshot:TreeGrowthSnapshot):string { return JSON.stringify(snapshot) }
export function restoreTreeKeyframe(serialized:string):TreeGrowthSnapshot {
 const value=JSON.parse(serialized) as TreeGrowthSnapshot
 if(value.schema!=="petalya.tree-growth"||value.version!==1||!Array.isArray(value.nodes))throw new Error("Invalid Petalya tree keyframe")
 return value
}
export function treePresetNames():readonly TreePreset[]{return ["pine","willow","cherry"]}
