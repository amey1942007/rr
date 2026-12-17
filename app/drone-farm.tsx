"use client";

import {useEffect, useState} from "react";
import {farmLevels, farmUnlocks, type FarmCommand, initialFarm, runFarm, tile} from "./challenge-logic";
import {FarmScene} from "./earth-scenes";
import "./drone-farm.css";

type Send = (payload:Record<string,unknown>, files?:Record<string,File>)=>Promise<void>;
const examples:Record<FarmCommand,[string,string]>={
 right:["→","Move one tile right."],
 harvest:["✦","Collect ripe wheat."],
 down:["↓","Move one tile down."],
 left:["←","Move one tile left."],
 up:["↑","Move one tile up."],
 water:["◈","Grow a seedling into wheat."],
 for:["↻","Repeat the indented steps twice. Use 1–20."],
 if:["?","Harvest ripe wheat. Otherwise, water the seedling."],
 plant:["◆","Sow a seed on brown soil."]
}
function Guide({field,insert,disabled}:{field:number;insert:(text:string)=>void;disabled:boolean}){
 const available=(Object.keys(examples) as FarmCommand[]).filter(name=>farmUnlocks[name]<=field)
 const [active,setActive]=useState<FarmCommand>(()=>available.find(name=>farmUnlocks[name]===field)??"right")
 const sample=active==="for"?"for i in range(2):\n    drone.right()":
   active==="if"?"if drone.is_ripe():\n    drone.harvest()\nelse:\n    drone.water()":"drone."+active+"()"
 return <aside className="farm-handbook"><section className="farm-guide">
  <h2>Command guide</h2>
  <div className="command-list">{available.map(name=><button type="button" key={name} aria-pressed={name===active} onClick={()=>setActive(name)}>
   <span aria-hidden>{examples[name][0]}</span> {name==="if"?"if / else":name}
  </button>)}</div>
  <video controls key={active} playsInline preload="auto" aria-label={examples[active][1]} src={"/art/farm-"+active+".mp4"}/>
  <div aria-live="polite" className="farm-sample"><code>{sample}</code><p>{examples[active][1]}</p></div>
  <button disabled={disabled} onClick={()=>insert(sample)}>Insert code</button>
 </section></aside>
}
export default function DroneFarm({send,busy}:{send:Send;busy:boolean}){
 const [level,setLevel]=useState(0)
 const [programs,setPrograms]=useState<Record<number,string>>({0:"drone.right()\ndrone.harvest()"})
 const [solutions,setSolutions]=useState<Record<number,string>>({})
 const [run,setRun]=useState<ReturnType<typeof runFarm>>()
 const [index,setIndex]=useState(0)
 const [playing,setPlaying]=useState(false)
 const [speed,setSpeed]=useState(320)
 const map=farmLevels[level],source=programs[level]??""
 const frame=run?.frames[index]??initialFarm
 const target=map.join("").match(/[cgs]/g)?.length??0
 const cleared=Object.keys(solutions).length
 const done=run&&index===run.frames.length-1
 const current=tile(map[frame.y][frame.x],frame.x+","+frame.y,frame)
 const underDrone=({c:"Ripe crop",g:"Seedling",s:"Soil"} as Record<string,string>)[current]??"Grass"
 const remaining=target-frame.harvested.length
 const nextLevel=farmLevels.findIndex((_,i)=>i>level&&!solutions[i+1])
 const unsolved=nextLevel<0?farmLevels.findIndex((_,i)=>i!==level&&!solutions[i+1]):nextLevel
 let status=[
  "Repeat the first two lines to harvest both patches.",
  "Collect the wheat. Avoid rocks.",
  "Water seedlings, then harvest.",
  "Plant bare soil, water seedlings and harvest."
 ][level===0?0:level<3?1:level<6?2:3]
 if(run)status=playing?`Running · ${index} / ${run.frames.length-1} actions`:"Paused. Step through commands or resume."
 if(done)status=run.error||(run.solved
   ?unsolved<0?"All ten fields cleared!":"Field cleared."
   :`${remaining} ${remaining===1?"crop remains":"crops remain"}. Extend your program and run again.`)
 function reset(){setIndex(0);setRun(undefined);setPlaying(false)}
 function edit(text:string){reset();setPrograms({...programs,[level]:text.slice(0,4000)})}
 function select(i:number){reset();setLevel(i)}
 function start(step=false){
  const next=run??runFarm(map,source)
  setRun(next)
  const last=next.frames.length-1
  const resumeFrom=done?0:index
  setIndex(step?Math.min(index+1,last):matchMedia("(prefers-reduced-motion: reduce)").matches?last:resumeFrom)
  setPlaying(!step)
 }
 useEffect(()=>{
  if(!run)return
  if(index===run.frames.length-1){
   setPlaying(false)
   if(run.solved)setSolutions(previous=>previous[level+1]===source?previous:{...previous,[level+1]:source})
   return
  }
  if(!playing)return
  const id=setTimeout(()=>setIndex(index+1),speed)
  return ()=>clearTimeout(id)
 },[run,index,playing,level,source,speed])
 return <div className="challenge-columns drone-farm">
  <div className="farm-view">
   <div className="console-line"><label>Field <select aria-label="Field" value={level} onChange={e=>select(Number(e.target.value))}>
    {farmLevels.map((_,i)=><option key={i} value={i}>{i+1} / 10 {solutions[i+1]?"✓":""}</option>)}
   </select></label><strong>{frame.harvested.length} / {target} crops</strong></div>
   <FarmScene map={map} frame={frame}/>
   <div className="console-line"><span>Column {frame.x+1} · Row {frame.y+1} · {underDrone}</span><code>{index?("Line "+frame.line+" / "+frame.action):"Ready"}</code></div>
   <p role="status" className={done&&run.error?"farm-error":""}>{status}</p>
   {done&&run.solved&&unsolved>=0&&<button onClick={()=>select(unsolved)}>Next field →</button>}
   <details><summary>Read field layout</summary><pre>{map.join("\n")}</pre><p>Rows face north to south. D marks the drone start, # a rock, c a ripe crop, g a seedling, s a soil plot and . grass.</p></details>
   <div className="console-line"><span>{cleared} of 10 fields cleared.</span>
   <button disabled={busy||playing||!cleared} onClick={()=>void send({solutions,levelsSolved:cleared})}>Save farm progress</button></div>
  </div>
  <div className="challenge-form farm-editor">
   <div className="console-line"><h2>Python editor</h2><select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={640}>0.5×</option><option value={320}>1×</option><option value={160}>2×</option></select></div>
   <textarea aria-label="Commands" onKeyDown={event=>{
    if(event.key!=="Enter"||playing)return
    const input=event.currentTarget, before=source.slice(0,input.selectionStart)
    const line=before.split("\n").at(-1)??""
    const indent=(line.match(/^ */)?.[0]??"")+(line.trimEnd().endsWith(":")?"    ":"")
    if(!indent)return
    event.preventDefault()
    const head=before+"\n"+indent
    edit(head+source.slice(input.selectionEnd))
    requestAnimationFrame(()=>input.setSelectionRange(head.length,head.length))
   }} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={6} maxLength={4000} readOnly={playing} value={source} placeholder="drone.right()" onChange={e=>edit(e.target.value)}/>
   <div className="challenge-actions">
    <button disabled={!source.trim()} onClick={()=>playing?setPlaying(false):start()}>{playing?"Pause":run&&!done?"Resume":"Run program"}</button>
    <button disabled={playing||!source.trim()||!!done} onClick={()=>start(true)}>Step</button>
    <button onClick={reset}>Reset</button>
    {solutions[level+1]&&solutions[level+1]!==source&&<button onClick={()=>edit(solutions[level+1])}>Restore solution</button>}
   </div>
  </div>
  <Guide key={level} field={level+1} disabled={playing} insert={cmd=>edit(source.trimEnd()+(source.trim()?"\n":"")+cmd)}/>
 </div>
}
