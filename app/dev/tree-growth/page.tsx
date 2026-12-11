'use client'
import dynamic from 'next/dynamic'
import {useMemo,useState} from 'react'
import {createTreeSkeleton,sampleTreeGrowth,NEUTRAL_TREE_ENVIRONMENT,type TreePreset} from '@/src/botanical/core/tree-skeleton'
const Tree3D=dynamic(()=>import('./TreeGrowth3D'),{ssr:false,loading:()=> <div className="grid h-full place-items-center text-sm text-[#897b64]">正在生成树木骨架…</div>})
const names:Record<TreePreset,string>={pine:'松树',willow:'柳树',cherry:'樱花树'}
export default function TreeGrowthPage(){
 const [preset,setPreset]=useState<TreePreset>('pine'),[seed,setSeed]=useState('petalya-tree-01'),[age,setAge]=useState(4)
 const [light,setLight]=useState(.72),[water,setWater]=useState(.72),[nutrition,setNutrition]=useState(.68),[wind,setWind]=useState(.2),[gravity,setGravity]=useState(.5)
 const environment=useMemo(()=>({light,water,nutrition,wind,gravity}),[light,water,nutrition,wind,gravity])
 const skeleton=useMemo(()=>createTreeSkeleton(preset,seed),[preset,seed])
 const sample=useMemo(()=>sampleTreeGrowth(skeleton,age,environment),[skeleton,age,environment])
 const visible=sample.nodes.filter(n=>n.visible).length,healthy=sample.nodes.length?sample.nodes.reduce((s,n)=>s+n.health,0)/sample.nodes.length:0
 return <main className="min-h-screen bg-[#eee7d9] px-5 py-8 text-[#3a3428] md:px-10"><div className="mx-auto max-w-6xl">
 <header className="border-b border-[#b9aa91] pb-5"><p className="text-xs tracking-[.28em] text-[#82745e]">PETALYA / WOODY GROWTH</p><h1 className="mt-2 font-serif text-3xl">树木生长实验室</h1><p className="mt-1 text-sm text-[#82745e]">节点骨架 · 动态分枝 · 环境反馈 · 确定性重放</p></header>
 <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
 <div className="h-[620px] overflow-hidden rounded-3xl border border-[#c8bba5] bg-[#f5efe4]"><Tree3D preset={preset} seed={seed} age={age} environment={environment}/></div>
 <aside className="space-y-5 rounded-3xl border border-[#c8bba5] bg-[#f6f0e5] p-5">
 <div><label className="mb-2 block text-xs tracking-widest text-[#897b64]">TREE SPECIES</label><div className="grid grid-cols-3 gap-2">{(['pine','willow','cherry'] as const).map(k=><button key={k} onClick={()=>setPreset(k)} className={`rounded-xl border px-2 py-2 text-sm ${preset===k?'border-[#7d865f] bg-[#e5e6d8]':'border-[#c8bba5]'}`}>{names[k]}</button>)}</div></div>
 <label className="block text-sm">Seed<input value={seed} onChange={e=>setSeed(e.target.value)} className="mt-2 w-full rounded-lg border border-[#c8bba5] bg-white/70 px-3 py-2"/></label>
 <div><div className="mb-2 flex justify-between text-sm"><span>树龄</span><strong>{age.toFixed(1)} 年</strong></div><input type="range" min="0" max="18" step=".1" value={age} onChange={e=>setAge(Number(e.target.value))} className="w-full accent-[#7d865f]"/><div className="flex justify-between text-xs text-[#897b64]"><span>幼苗</span><span>幼树</span><span>成熟树</span></div></div>
 <div className="space-y-3 border-t border-[#d8cdbb] pt-4"><p className="text-xs tracking-widest text-[#897b64]">ENVIRONMENT</p>
 {([[light,setLight,'光照'],[water,setWater,'水分'],[nutrition,setNutrition,'营养'],[wind,setWind,'风力'],[gravity,setGravity,'重力/枝条负载']] as const).map(([v,set,label])=><label key={label} className="block text-xs">{label}<input type="range" min="0" max="1" step=".01" value={v} onChange={e=>set(Number(e.target.value))} className="mt-1 w-full accent-[#7d865f]"/></label>)}
 <button onClick={()=>{setLight(.72);setWater(.72);setNutrition(.68);setWind(.2);setGravity(.5)}} className="text-xs text-[#897b64] underline">恢复中性环境</button></div>
 <div className="grid grid-cols-2 gap-3 border-t border-[#d8cdbb] pt-4 text-sm"><div><p className="text-xs text-[#897b64]">可见节点</p><strong>{visible} / {sample.nodes.length}</strong></div><div><p className="text-xs text-[#897b64]">平均健康度</p><strong>{(healthy*100).toFixed(0)}%</strong></div></div>
 <div className="rounded-xl bg-[#e9dfcf] p-3 text-xs leading-5 text-[#6f604c]">当前状态由 seed、树种、树龄和环境参数直接计算。拖动时间轴可任意跳转，不依赖逐帧累积。</div>
 </aside></section></div></main>
}
