"use client";
import {Canvas,useFrame} from "@react-three/fiber";
import {useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {Group,BoxGeometry,BufferGeometry,Color,Float32BufferAttribute} from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import meshes from "./drone-meshes.json";
import {tile,type FarmFrame} from "./challenge-logic";

function Stage({children,label,poster,farm=false}:{farm?:boolean;children:ReactNode;label:string;poster:ReactNode}){
 const [enabled,setEnabled]=useState(false)
 const [still,setStill]=useState(false)
 useEffect(()=>{
  const ctx=document.createElement("canvas").getContext("webgl2")
  ctx?.getExtension("WEBGL_lose_context")?.loseContext()
  setEnabled(!!ctx)
  const mq=matchMedia("(prefers-reduced-motion: reduce)")
  const update=()=>setStill(mq.matches)
  update();mq.addEventListener("change",update)
  return ()=>mq.removeEventListener("change",update)
 },[])
 return <div className="robot-window" role="img" aria-label={label}>
 {enabled?<Canvas shadows={farm} dpr={[1,1.4]} gl={{antialias:false}} camera={{position:[0,0,9],fov:39}} frameloop={still?"demand":"always"}>
  <ambientLight intensity={farm?1.3:1.6}/>
  <directionalLight castShadow={farm} shadow-mapSize={[512,512]} shadow-normalBias={.012} shadow-bias={-.0003} position={farm?[-5,6,6]:[-3,7,5]} intensity={farm?2.55:2.15}/>
  <directionalLight position={[4,3,-3]} color="#a4ddff" intensity={1.4}/>
  {children}
 </Canvas>:poster}
 </div>
}

type Box=[number,number,number,number,number,number,string]
function model(boxes:Box[]){
 return mergeGeometries(boxes.map(([x,y,z,w,h,d,c])=>{
  const box=new BoxGeometry(w,h,d).translate(x,y,z)
  const color=new Color(c)
  box.setAttribute("color",new Float32BufferAttribute(Array.from({length:24},()=>color.toArray()).flat(),3))
  return box
 }))
}
function soil(map:string[]){
 const parts:Box[]=[]
 map.forEach((row,y)=>[...row].forEach((cell,x)=>{
  const grass=(x+y)%2?"#649637":"#7da934"
  parts.push([x,-.22,y,.99,.38,.99,"#633722"],[x,-.035,y,.99,.14,.99,grass])
  if(y===map.length-1){
   for(let n=0;n<6;n++)parts.push([x-.43+.165*n,-.14-.15*((n+x)%2),y+.496,.108,.08,.01,n%3?"#995427":"#ba7b42"])
  }
  if(cell==="#"){
   parts.push([x,.18,y,.75,.35,.72,"#454f61"],[x-.09,.43,y,.51,.2,.53,"#8294a3"],[x+.31,.16,y+.29,.26,.2,.24,"#687383"])
  }else if("sgc".includes(cell)){
   parts.push([x,.05,y,.98,.06,.98,"#79401f"])
   for(let n=0;n<5;n++){
    const dz=(n-2)*.19
    parts.push([x,.086,y+dz,.94,.03,.146,n%2?"#b76c35":"#a8612a"])
    parts.push([x+.29*Math.sin(n+x+y),.105,y+dz,.16,.014,.055,"#d48a48"])
   }
  }else for(let i=0;i<23;i++){
   const dx=.425*Math.sin(i*4+y+.1*x),dz=.41*Math.cos(i+x)
   parts.push([x+dx,.046,y+dz,.104,.035+(i%3)*.034,.062,i%2?"#a1c743":"#497f27"])
   if(i%3===0)parts.push([x+dx+.046,.07,y+dz,.028,.14,.035,"#c1d955"])
  }
 }))
 return model(parts)
}
function seedling(){
 const boxes:Box[]=[]
 for(const x of [-.19,.19])for(const z of [-.18,.18]){
  boxes.push([x,.18,z,.08,.2,.08,"#227440"],[x-.06,.24,z,.2,.07,.12,"#96ed53"],[x+.07,.29,z,.14,.08,.15,"#4fc434"])
 }
 return model(boxes)
}
// Blender export stores millimeter vertices and triangles grouped by paint.
function farmMesh(name:keyof typeof meshes){
 const [vertices,groups]=meshes[name] as [number[],[string,number[]][]]
 const positions:number[]=[],colors:number[]=[]
 for(const [paint,indices] of groups){
  const color=new Color("#"+paint)
  for(const i of indices){
   positions.push(vertices[i*3]/1000,vertices[i*3+1]/1000,vertices[i*3+2]/1000)
   colors.push(color.r,color.g,color.b)
  }
 }
 const geometry=new BufferGeometry()
 geometry.setAttribute("position",new Float32BufferAttribute(positions,3))
 geometry.setAttribute("color",new Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 return geometry
}
function Field({map,frame}:{map:string[];frame:FarmFrame}){
 const base=useMemo(()=>soil(map),[map])
 const drone=useMemo(()=>farmMesh("drone"),[]),crops=useMemo(()=>[seedling(),farmMesh("grain")],[])
 const bot=useRef<Group>(null!),rotors=useRef<Group>(null!)
 const motion=useMemo(()=>matchMedia("(prefers-reduced-motion: reduce)"),[])
 const factor=Math.min(1.72,5.43/Math.max(map[0].length,map.length))
 useFrame(({clock},dt)=>{
  const still=motion.matches
  const t=still?0:clock.elapsedTime
  const s=still||!frame.action?1:1-Math.exp(-23*dt)
  const p=bot.current.position
  p.x+=(frame.x-p.x)*s;p.z+=(frame.y-p.z)*s
  p.y=.97+Math.sin(t*4)*.05
  bot.current.rotation.z=(p.x-frame.x)*.22
  rotors.current.children.forEach((rotor,i)=>rotor.rotation.y=t*27*(i%2?1:-1))
 })
 return <group rotation-x={1.03} scale={factor} position={[0,.06,0]}>
  <group position={[-(map[0].length-1)/2,0,-(map.length-1)/2]}>
   <mesh castShadow receiveShadow geometry={base}><meshStandardMaterial vertexColors/></mesh>
   {frame.harvested.map(key=>{
    const [x,z]=key.split(",").map(Number)
    return <mesh receiveShadow key={key} position={[x,.095,z]}>
     <boxGeometry args={[.9,.02,.9]}/><meshStandardMaterial color="#65a447"/>
    </mesh>
   })}
   {map.flatMap((row,y)=>[...row].map((cell,x)=>{
    const key=x+","+y,c=tile(cell,key,frame)
    if(c!=="c"&&c!=="g")return null
    return <mesh castShadow receiveShadow key={key} geometry={crops[Number(c==="c")]} position={[x,0,y]}><meshStandardMaterial vertexColors/></mesh>
   }))}
   <mesh position={[frame.x,.116,frame.y]} rotation-x={-Math.PI/2}>
    <ringGeometry args={[.39,.44,24]}/><meshBasicMaterial color="#78ffff"/>
   </mesh>
   <group ref={bot}>
    <mesh castShadow geometry={drone}><meshStandardMaterial vertexColors/></mesh>
    <group ref={rotors}>{[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+","+z} position={[x*.32,.126,z*.26]}>
     <boxGeometry args={[.335,.024,.055]}/><meshStandardMaterial color="#172836"/>
    </mesh>))}</group>
   </group>
  </group>
 </group>
}
export function FarmScene({map,frame}:{map:string[];frame:FarmFrame}){
 const rows=map.map((row,y)=>[...row].map((cell,x)=>tile(cell==="D"?".":cell,x+","+y,frame)))
 const poster=<div className="farm-map" style={{gridTemplateColumns:`repeat(${map[0].length},1fr)`}}>
  {rows.map((row,y)=>row.map((cell,x)=><span key={x+","+y} data-cell={cell} className={frame.x===x&&frame.y===y?"drone-here":undefined}>{cell}</span>))}
 </div>
 return <Stage farm label={`Drone column ${frame.x+1}, row ${frame.y+1}. ${rows.map(row=>row.join(" ")).join(" / ")}`} poster={poster}>
  <Field map={map} frame={frame}/>
 </Stage>
}

// Solve for the second joint on a circle about the requested endpoint, then the elbow.
function pose(x:number,y:number){
 const a=Math.atan2(y,x),r=Math.max(1,Math.min(7,Math.hypot(x,y)))
 const d=Math.max(2.5,Math.min(5.5,Math.hypot(1.5,4),r+1.5,r+5.5))
 const distance=Math.max(d,r-1.5)
 const acos=(n:number)=>Math.acos(Math.min(1,Math.max(-1,n)))
 const ray=a+acos((r*r+distance*distance-2.25)/(2*r*distance))
 const elbow=ray-acos((distance*distance+2.25-16)/(3*distance))
 const jx=distance*Math.cos(ray),jy=distance*Math.sin(ray)
 return [elbow,Math.atan2(jy-1.5*Math.sin(elbow),jx-1.5*Math.cos(elbow)),Math.atan2(r*Math.sin(a)-jy,r*Math.cos(a)-jx)]
}
function Arm({result}:{result?:number[]}){
 const arm=useRef<Group>(null!)
 const angles=result?pose(result[0],result[1]):[0,Math.PI/2,0]
 const lengths=[1.5,4,1.5]
 useFrame((_,dt)=>{
  let x=0,y=0
  arm.current.children.forEach((part,i)=>{
   part.position.set(x,y,0)
   if(i===3)return
   const delta=angles[i]-part.rotation.z
   part.rotation.z+=Math.atan2(Math.sin(delta),Math.cos(delta))*(matchMedia("(prefers-reduced-motion: reduce)").matches?1:1-Math.exp(-5*dt))
   x+=lengths[i]*Math.cos(part.rotation.z)
   y+=lengths[i]*Math.sin(part.rotation.z)
  })
 })
 const scale=result?Math.min(.89,2.48/(Math.max(2,Math.abs(result[1]-2))),3.35/Math.max(2,Math.abs(result[0]-1.5))):.89
 return <group scale={Math.max(.28,scale)} rotation={[.04,-.24,0]}>
 <group position={[-1.5,-2,0]}>
  <gridHelper args={[18,18,"#7ab7da","#324d67"]} rotation-x={Math.PI/2} position={[0,0,-.5]}/>
  <mesh position={[0,-.28,0]}><boxGeometry args={[1,.35,.8]}/><meshStandardMaterial color="#748baa"/></mesh>
  <mesh position={[3,4,.06]}><torusGeometry args={[.34,.045,6,24]}/><meshBasicMaterial color="#90ff9d"/></mesh>
  <group ref={arm}>{[...lengths,0].map((length,i)=><group key={i}>
   {length>0&&<>
    <mesh position={[length/2,0,0]}><boxGeometry args={[length,.32,.36]}/><meshStandardMaterial color="#ecf4fe"/></mesh>
    <mesh position={[length/2,0,.2]}><boxGeometry args={[length-.25,.12,.065]}/><meshStandardMaterial color="#189bc1"/></mesh>
   </>}
   <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[.24,.24,.57,12]}/><meshStandardMaterial color="#263657"/></mesh>
   <mesh position={[0,0,.3]}><boxGeometry args={[.24,.24,.06]}/><meshBasicMaterial color={i===3?"#ff904b":"#62faff"}/></mesh>
  </group>)}</group>
 </group>
 </group>
}
export function ArmScene({result}:{result?:number[]}){
 return <Stage label="Three-section arm rooted at (0, 0), target (3, 4)" poster={<svg viewBox="0 0 320 210"><path d="M73 178h51V42h51" fill="none" stroke="#59e9ff" strokeWidth="10"/><circle cx="175" cy="42" r="8" fill="#9aff90"/></svg>}>
  <Arm result={result}/>
 </Stage>
}
