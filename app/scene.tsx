"use client";
import {Canvas, useFrame, useLoader} from "@react-three/fiber";
import {AdditiveBlending, DoubleSide, Points, MeshBasicMaterial, ShaderMaterial, BufferGeometry, Mesh, Vector3, Group, TextureLoader, NearestFilter, SRGBColorSpace, BoxGeometry, Float32BufferAttribute, Color} from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {type RefObject,useEffect,useMemo,useRef,useState} from "react";

function hull(){
 const parts:BoxGeometry[]=[];
 const snow="#eefaff",steel="#819ec4",shade="#344871",voidBlue="#101c38",orange="#ff6423",gold="#ffad44",ice="#52faff";
 function panel(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
  const geo=new BoxGeometry(w,h,d).translate(x,y,z);
  geo.setAttribute("color",new Float32BufferAttribute(Array.from({length:24},()=>new Color(c).toArray()).flat(),3));
  parts.push(geo)
 }
 for(let i=-12;i<=19;i++){
  const r=Math.min(4,(21-i)*.3);
  panel(i,0,0,1,r*1.42,r*2, i>16?orange:steel)
  panel(i,r*.48,0,1,r*.75,r*1.65,i>16?gold:i===13?shade:snow)
  panel(i,-r*.43,0,1,r*.68,r*1.7,shade)
 }
 for(let i=-3;i<10;i++){
  const h=Math.min(4,(10-i)*.54,(i+5)*1.1)
  panel(i,3+h/2,0,1,h,4.8,i<=-2||i===4?shade:"#0b477b")
  panel(i,3+h,0,1,.55,3.6,i<=-2||i===4?steel:"#36d7ff")
  panel(i,3+h+.3,-1,1,.2,.8,i===4?steel:snow)
 }
 for(const side of [-1,1]){
  for(let i=4;i<16;i++){
   const l=23-i*1.13;
   panel(-11-i*.34+l/2,-.8,i*side,l,1.15,1,i>=13?orange:i===12?shade:steel)
   panel(-10-i*.34+l/2,0,i*side,l-2,.6,1,i>=13?orange:i===12?shade:snow)
   panel(-12-i*.34,-.63,i*side,2,1,1,shade)
   panel(-8-i*.34,.4,i*side,1,.4,1,orange)
  }
  const z=side*7;
  panel(-6,1,z,16,4,4.5,shade)
  panel(-5,2,z,13,3,4,orange)
  panel(-4,3.5,z,10,.8,3,snow)
  panel(2,1,z,2,3,3,steel)
  for(let i=0;i<3;i++)panel(-8+i*1.4,4,z,.7,.35,2,voidBlue)
  panel(-14,1,z,4,3.8,3.9,voidBlue)
  panel(-15,1,z,1,4,4,steel)
  panel(-16.5,1,z,1,3.4,3.4,ice)
  for(let i=0;i<5;i++)panel(-12+i*.23,4+i,z,6-i*.66,1,1,i===4?gold:orange)
  panel(-11,0,side*15,10,1.6,1.5,steel)
  panel(-6,0,side*15,2,1,1,ice)
 }
 panel(-13,0,0,4,5,6,voidBlue)
 panel(-15,0,0,1,4,5,ice)
 return mergeGeometries(parts)
}
export type Stage="entry"|"warp"|"hub"|"landing"|"surface";
type Props={
 stage:Stage; planet:number; still:boolean; hover:number;
 anchor:RefObject<HTMLDivElement|null>; arrive:()=>void;
}
const atmosphere=["#61e5ff","#ff8244","#9580ff"]
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
function ease(t:number,a:number,b:number){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
const vertex=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
const tunnel=`
 varying vec2 vUv;
 uniform float time;
 void main(){
  float z=vUv.y, angle=vUv.x*6.283185;
  float a=angle+z*2.9+sin(z*11.+time*3.)*.06+time*.38;
  float pulse=pow(.5+.5*cos(z*78.+time*11.+sin(6.*a)),12.);
  float ribbons=pow(.5+.5*sin(a*13.+sin(a*23.-time)+z*7.),7.);
  float filaments=pow(.5+.5*cos(a*107.+sin(27.*a)*4.+time),14.);
  float knots=pow(.5+.5*cos(a*285.+z*16.),4.);
  vec3 tint=mix(vec3(.38,.10,1.),vec3(.04,.85,1.),.5+.5*sin(a*5.+time));
  vec3 c=tint*(.18+.5*ribbons+.44*filaments+.16*knots+.26*pulse);
  c+=vec3(.35,.96,1.)*pow(abs(z-.5)*2.,32.)*1.8;
  c+=vec3(.4,.64,1.)*ribbons*(filaments+pulse)*1.5;
  gl_FragColor=vec4(c,1.);
 }
`
// Repeating depth lanes keep the stars evenly distributed as the camera accelerates.
function streams(){
 const points=[],colors=[]
 let seed=77
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<3000;i++){
  const a=random()*Math.PI*2,r=2+random()**2*64,z=random()*105
  for(const end of [0,1]){
   points.push(Math.cos(a)*r,Math.sin(a)*r,z)
   colors.push(end,random(),random())
  }
 }
 const geo=new BufferGeometry()
 geo.setAttribute("position",new Float32BufferAttribute(points,3))
 geo.setAttribute("color",new Float32BufferAttribute(colors,3))
 return geo
}
const trailVertex=`
 attribute vec3 color;
 uniform float travel, speed;
 varying vec3 light;
 void main(){
  float d=mod(position.z-travel,105.);
  float len=.055+speed*(1.+color.y*5.);
  vec3 p=vec3(position.xy,-d-len*color.x);
  gl_Position=projectionMatrix*vec4(p,1.);
  light=vec3(color.y,1.-color.x,1.-smoothstep(62.,105.,d));
 }
`
const trailFragment=`
 uniform vec3 tint;
 varying vec3 light;
 void main(){
  gl_FragColor=vec4(mix(tint,vec3(1.),light.x*.8),light.y*light.z*.7);
 }
`
const cloudFragment=`
 varying vec2 vUv;
 uniform float time, density, flash;
 uniform vec3 tint;
 float hash(vec2 p){return fract(sin(dot(p,vec2(27.1,97.6)))*4277.57);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 p=vUv-.5;
  float r=length(p);
  float a=atan(p.y,p.x);
  vec2 q=vec2(cos(a),sin(a))*log(2.+r*10.)*3.;
  q+=vec2(time*.84,-time*.5);
  float clouds=noise(q)*.5+noise(q*2.1)*.28+noise(q*4.8)*.16+noise(q*10.)*.06;
  float wake=pow(.5+.5*sin(a*55.+clouds*9.),14.)*r;
  vec3 c=mix(tint,vec3(1.),clouds*.85+wake);
  float alpha=smoothstep(.1,1.,density*(.2+r+clouds)+density*density*.94);
  gl_FragColor=vec4(mix(c,vec3(1.),flash),max(alpha,flash));
 }
`
// All sparks in a system share one draw call. The point seeds stay on the GPU.
const particleVertex=`
 uniform float time,mode,speed,density,pixelRatio;
 varying float life,shine;
 void main(){
  float a=position.x*6.283185;
  float u=fract(position.y+time*(.5+.48*position.z));
  float r=position.z;
  vec3 p;
  float size;
  life=sin(u*3.14159);
  shine=fract(34.*r);
  if(mode==0.){
   // Ion jets originate at the three actual engine bells.
   float jet=floor(position.x*3.)-1.;
   float spread=(1.+u*3.8)*r;
   p=vec3(-16.-u*(17.+speed*22.),abs(jet)+spread*sin(a*3.),jet*7.+spread*cos(a*3.));
   life=pow(1.-u,.85);
   size=1.8+3.5*shine;
  }else if(mode==1.){
   float z=fract(position.y+time*.14)*82.-41.;
   float rim=step(.55,r);
   z=mix(z,sign(z)*(41.+sin(a*16.+time)*1.45),rim);
   float angle=a+time*(.4+r*.25)+z*.052;
   float radius=mix(4.8+r*5.2,7.5+3.*u,rim);
   p=vec3(cos(angle)*radius,sin(angle)*radius,z);
   size=(2.+6.*shine)*clamp(28./max(1.,-(modelViewMatrix*vec4(p,1.)).z),.36,1.45);
   life*=.88;
  }else if(mode==2.){
   float angle=a+time*(.18+r*.32);
   float radius=1.1+.32*r;
   p=vec3(cos(angle)*radius,(position.y-.5)*.22+sin(angle)*.22,sin(angle)*radius);
   size=1.25+2.*shine;
   life=.28+.72*life;
  }else{
   float radius=.35+u*(2.+r*2.);
   p=vec3(cos(a)*radius,.04+sin(u*3.14)*(.14+r*.42),sin(a)*radius);
   size=2.+4.*r;
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  gl_PointSize=size*pixelRatio;
 }`
const particleFragment=`
 varying float life,shine;
 uniform vec3 tint;
 uniform float strength;
 void main(){
  float r=length(gl_PointCoord-.5)*2.;
  float alpha=pow(max(0.,1.-r),1.25);
  gl_FragColor=vec4(mix(tint,vec3(1.),shine*.65),alpha*life*strength);
 }`
function Sparks({mode,count,color,still}:{mode:number;count:number;color:string;still:boolean}){
 const ref=useRef<ShaderMaterial>(null!)
 const seeds=useMemo(()=>{
  let seed=29
  return new Float32Array(Array.from({length:count*3},()=>((seed=seed*16807%2147483647)/2147483647)))
 },[count])
 const uniforms=useMemo(()=>({time:{value:0},mode:{value:mode},speed:{value:0},tint:{value:new Color(color)},pixelRatio:{value:1},strength:{value:1}}),[mode,color])
 useFrame(({clock,gl})=>{
  const material=ref.current
  material.uniforms.time.value=still?0:clock.elapsedTime
  material.uniforms.pixelRatio.value=gl.getPixelRatio()
 })
 return <points frustumCulled={false}>
  <bufferGeometry><bufferAttribute attach="attributes-position" args={[seeds,3]}/></bufferGeometry>
  <shaderMaterial ref={ref} transparent depthWrite={false} blending={AdditiveBlending} uniforms={uniforms} vertexShader={particleVertex} fragmentShader={particleFragment}/>
 </points>
}

// A low-poly shelf with a flattened clearing and a drop-off beyond the landing site.
function makeShelf(planet:number){
 const colors=[
  ["#223e2c","#365e2f","#597e35","#779245","#a7b94e"],
  ["#6b2731","#a63e28","#cc6037","#e88547","#eaa05c"],
  ["#213369","#3362a4","#4e86cf","#8fbdeb","#a5efff"]
 ][planet].map(c=>new Color(c))
 const positions:number[]=[],shades:number[]=[],faces:number[]=[]
 const steps=124
 for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
  const x=(i-steps/2)*.65,z=j*.42-6
  const ripple=Math.sin(.38*x+.65*z)+.56*Math.sin(1.15*x-.27*z)+.24*Math.sin(2.9*x+1.43*z)
  const high=ease(Math.abs(x),2,12)
  const y=high*(1.1+.7*ripple)+.13*ripple*ease(Math.hypot(x,z),3,7)
  positions.push(x,y,z)
  const step=Math.max(0,Math.min(4,Math.floor(2.38+ripple*.83+.44*Math.sin(x*58+z*195))))
  shades.push(...colors[step].toArray())
  const k=i+j*(steps+1)
  if(i&&j)faces.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1)
 }
 const geo=new BufferGeometry()
 geo.setAttribute("position",new Float32BufferAttribute(positions,3))
 geo.setAttribute("color",new Float32BufferAttribute(shades,3))
 geo.setIndex(faces)
 geo.computeVertexNormals()
 return geo
}
function Flight({stage,planet,still,anchor,hover,arrive}:Props){
 const shelf=useRef<Group>(null!),shadow=useRef<Mesh<BufferGeometry,MeshBasicMaterial>>(null!)
 const exhaust=useRef<Group>(null!),dust=useRef<Group>(null!)
 const approach=useMemo(()=>new Vector3(),[])
 const groundGeometry=useMemo(()=>makeShelf(planet),[planet])
 const tunnelFX=useRef<ShaderMaterial>(null!),trailFX=useRef<ShaderMaterial>(null!),cloudFX=useRef<ShaderMaterial>(null!)
 const ship=useRef<Group>(null!),flame=useRef<Group>(null!),gate=useRef<Group>(null!),sky=useRef<Group>(null!)
 const worlds=useRef<Group>(null!),terrain=useRef<Group>(null!),cloud=useRef<Mesh>(null!)
 const geometry=useMemo(hull,[]),lines=useMemo(streams,[])
 const maps=useLoader(TextureLoader,["0","1","2","horizon0","horizon1","horizon2","ridge0","ridge1","ridge2"].map(n=>"/art/"+n+".png"))
 useEffect(()=>{for(const map of maps){map.magFilter=NearestFilter;map.colorSpace=SRGBColorSpace;map.needsUpdate=true}},[maps])
 const data=useMemo(()=>({
  time:{value:0},travel:{value:0},speed:{value:0},tint:{value:new Color()},density:{value:0},flash:{value:0}
 }),[])
 const state=useMemo(()=>({stage:"",elapsed:0,x:.3,y:.6,width:.34,px:0,py:0,done:false}),[])
 const pointer=useMemo(()=>({x:0,y:0}),[])
 useEffect(()=>{
  function move(e:PointerEvent){pointer.x=e.clientX/window.innerWidth*2-1;pointer.y=1-e.clientY/window.innerHeight*2}
  window.addEventListener("pointermove",move)
  return ()=>window.removeEventListener("pointermove",move)
 },[pointer])
 const target=useMemo(()=>new Vector3(),[])
 useFrame(({camera,size,clock},delta)=>{
  const w=size.width,h=size.height,aspect=w/h,mobile=w<=800
  const t=still?0:clock.elapsedTime
  if(stage!==state.stage){state.stage=stage;state.elapsed=0;state.done=false}
  const warp=stage==="warp",land=stage==="landing",entry=stage==="entry",ground=stage==="surface"
  const flying=warp||land
  state.elapsed+=Math.min(delta,.1)
  const f=still?1:Math.min(1,state.elapsed/(warp?8.6:8.8))
  if(entry&&anchor.current){
   const rect=anchor.current.getBoundingClientRect()
   state.x=(rect.left+rect.width/2)/w
   state.y=(rect.top+rect.height/2)/h
   state.width=rect.width/w
  }
  const start=entry?1:warp?1-ease(f,0,.18):0
  const hub=stage==="hub"?1:warp?ease(f,.78,1):land?1-ease(f,0,.16):0
  const bank=land?ease(f,0,.16):0
  const emergence=warp?ease(f,.59,.73)*(1-ease(f,.77,1)):0
  const travel=entry?0:warp?48*ease(f,.1,.365)+82*ease(f,.286,.595)+25*ease(f,.54,1):155
  const speed=warp?ease(f,.09,.27)*(1-ease(f,.58,.78)):land?ease(f,.09,.23)*(1-ease(f,.41,.62)):0
  const density=land?ease(f,.31,.445)*(1-ease(f,.465,.647)):0
  const firstPerson=ground?1:land?ease(f,.84,1):0
  const flash=warp&&!still?.68*ease(f,.338,.355)*(1-ease(f,.355,.382))+ease(f,.566,.588)*(1-ease(f,.617,.655)):0
  const u=still?0:Math.min(1,delta*5)
  state.px=mix(state.px,pointer.x,u)
  state.py=mix(state.py,pointer.y,u)
  const planeHeight=40,planetDepth=43
  const hubY=mobile?.866:.825
  const radius=mobile?Math.min(aspect*.149,.078):Math.min(.124,aspect*.093)
  worlds.current.visible=stage==="hub"||warp&&f>.753||land&&f<.452
  worlds.current.children.forEach((world,i)=>{
   const x=mobile?.235:.5+(i-1)*.34,y=mobile?.305+i*.194:.442
   world.position.set((x-.5)*aspect*planeHeight,(.5-y)*planeHeight+(hubY-.5)*9.326,-155+10-planetDepth)
   const hot=hover===i&&stage==="hub"&&!still
   const scale=planeHeight*radius
   world.scale.setScalar(scale*(hot?1.08:1))
   world.rotation.z=-.21+i*.15
   world.children[0].rotation.y=.8+t*(.11+i*.024)+state.px*.45
   world.children[0].rotation.x=state.py*.24
   world.children[1].rotation.y=t*(.32+i*.04)
   if(i===planet)target.copy(world.position)
  })
  target.z+=155
  const yaw=Math.atan2(-target.x,-target.z),pitch=Math.atan2(target.y,Math.hypot(target.x,target.z))
  const progress=land?Math.pow(Math.max(0,(Math.min(f,.455)-.09)/.359),1.85):0
  const plane=land?ease(f,.412,.462):ground?1:0
  const level=land?ease(f,.49,.727):ground?1:0
  const settled=land?ease(f,.692,.798):ground?1:0
  const azimuth=1.19*start-1.46*emergence+yaw*bank*(1-plane)
  const elevation=.53*start+.14*emergence-pitch*bank*(1-plane)+plane*(.32-.22*level)*(1-firstPerson)
  const roll=-.24*start-.12*emergence+.105*speed*Math.sin(f*18)*(1-plane)
  camera.rotation.set(-elevation,azimuth,roll,"YXZ")
  const sizeFactor=Math.min(1,aspect/.82)
  const height=9.326
  const offsetX=(.5-state.x)*start
  const offsetY=(state.y-.5)*start+(hubY-.5)*hub+.161*(1-start-hub)-plane*.084
  camera.position.set(offsetX*aspect*height,offsetY*height,10).applyQuaternion(camera.quaternion)
  ship.current.position.copy(target).multiplyScalar(progress)
  ship.current.position.z-=travel
  ship.current.position.y+=.065*Math.sin(t*1.65)*(1-settled)
  const descent=1-ease(f,.4,.805)
  const altitude=12*descent+1.25*(1-settled)+.235
  if(plane>0){
   ship.current.position.lerp(approach.set(0,altitude,-220+36*descent),plane)
  }
  camera.position.add(ship.current.position)
  if(firstPerson){
   camera.position.lerp(approach.set(0,1.52,-226),firstPerson)
   camera.position.y+=Math.sin(Math.PI*firstPerson)*.65
  }
  ship.current.rotation.set(0,Math.PI/2+bank*yaw*(1-plane)+.1*state.px*start,
   bank*pitch*(1-plane)+.48*hub-.3*plane*(1-level)+.07*level*(1-settled),"YZX")
  ship.current.rotateX(.15*start+(.21*speed*Math.sin(f*18)+.05*Math.sin(t*1.8)+.105*state.py*(start+hub))*(1-settled))
  const heroScale=state.width*aspect*height/56
  ship.current.scale.setScalar(start*heroScale+hub*.047*sizeFactor+(1-start-hub)*.075*sizeFactor)
  ship.current.visible=!ground&&firstPerson<.8
  flame.current.scale.x=(1+.12*Math.sin(t*28)+speed*.95)*(1-settled)
  flame.current.visible=settled<1
  exhaust.current.visible=settled<1
  const engines=(exhaust.current.children[0] as Points<BufferGeometry,ShaderMaterial>).material.uniforms
  engines.speed.value=speed
  engines.strength.value=(1.5+speed)*(1-settled)
  shelf.current.visible=land&&plane===1&&firstPerson<.98
  shadow.current.position.z=36*descent
  shadow.current.scale.setScalar((1.4+.84*descent)*sizeFactor)
  shadow.current.material.opacity=.54*(1-descent)
  dust.current.visible=land&&f>.665&&f<.9
  const dustFX=(dust.current.children[0] as Points<BufferGeometry,ShaderMaterial>).material.uniforms
  dustFX.strength.value=ease(f,.665,.789)*(1-ease(f,.8,.9))*2
  gate.current.visible=warp&&f<.622&&f>.1
  gate.current.scale.x=gate.current.scale.y=ease(f,.1,.195)
  gate.current.rotation.z=t*.4
  sky.current.visible=!ground&&plane<1
  data.time.value=t
  data.speed.value=speed
  data.travel.value=travel+progress*42
  data.tint.value.set(land?atmosphere[planet]:"#609aff")
  data.density.value=density
  data.flash.value=flash
  for(const shader of [tunnelFX.current,trailFX.current,cloudFX.current])Object.assign(shader.uniforms,data)
  cloud.current.visible=density+flash>0
  terrain.current.visible=ground||land&&f>.448
  terrain.current.position.copy(camera.position)
  terrain.current.quaternion.copy(camera.quaternion)
  terrain.current.children.forEach((layer,i)=>{
   const depth=i?68:93
   const zoom=1+(i?.72:.64)*(1-level)+.22*(1-firstPerson)
   layer.scale.set(depth*.932615*aspect*zoom*1.025,depth*.932615*zoom*1.025,1)
   layer.position.set(state.px*(i?.35:.21),state.py*.2+depth*(.19*(1-level)+.09*(1-firstPerson)),-depth)
  })
  if(flying&&f===1&&!state.done){state.done=true;arrive()}
 })

 return <>
 <ambientLight intensity={1.33}/><directionalLight position={[-3,7,3]} intensity={2.5}/>
 <directionalLight position={[2,2,-3]} intensity={1.4} color="#71ceff"/>
 <group ref={ship}>
  <mesh geometry={geometry}><meshStandardMaterial vertexColors roughness={.8}/></mesh>
  <group ref={exhaust}><Sparks mode={0} color="#33ccff" count={700} still={still}/></group>
  <group ref={flame} position={[-15,0,0]}>{[-7,0,7].map(z=><group key={z} position={[z?-2:0,z?1:0,z]}>{["#2f60ff","#00edff","#f1ffff"].map((c,i)=><mesh key={i} position={[-4+i,0,0]}><boxGeometry args={[12-i*3,1+i,1+i]}/><meshBasicMaterial color={c}/></mesh>)}</group>)}</group>
 </group>
 <group ref={sky}>
  <lineSegments geometry={lines} frustumCulled={false} renderOrder={2}>
   <shaderMaterial ref={trailFX} vertexShader={trailVertex} fragmentShader={trailFragment} transparent depthWrite={false} blending={AdditiveBlending}/>
  </lineSegments>
 </group>
 <group ref={gate} position={[0,0,-89]}>
  <Sparks mode={1} color="#68dfff" count={6400} still={still}/>
  <mesh rotation-x={Math.PI/2}>
   <cylinderGeometry args={[8,8,82,96,1,true]}/>
   <shaderMaterial side={DoubleSide} ref={tunnelFX} vertexShader={vertex} fragmentShader={tunnel}/>
  </mesh>
  {[-41,41].map(z=><group key={z} position={[0,0,z]}>
   {Array.from({length:8},(_,n)=><mesh key={n} rotation-z={n*.9}>
    <torusGeometry args={[8+n*.37,.16+n*.037,6,112,n===0?Math.PI*2:4.8]}/>
    <meshBasicMaterial color={n===0?"white":n%2?"#48e7ff":"#8274ff"} transparent opacity={1-n*.115} blending={AdditiveBlending}/>
   </mesh>)}
  </group>)}
 </group>
 <group ref={worlds}>
  {[0,1,2].map(i=><group key={i}>
   <mesh><sphereGeometry args={[1,80,48]}/><meshStandardMaterial map={maps[i]} roughness={1}/></mesh>
   <group>{i===2?<mesh rotation-x={1.32}><ringGeometry args={[1.12,1.33,96]}/><meshBasicMaterial color="#95cfff" transparent opacity={.65} side={DoubleSide}/></mesh>:
   Array.from({length:i?5:1},(_,j)=><mesh key={j} position={[Math.sin(j*1.78+1)*1.22,(j-2)*.14,Math.cos(j*1.78+1)*1.22]}>
    <icosahedronGeometry args={[i?.052:.098,1]}/><meshStandardMaterial color={i?"#ff9564":"#dce9ff"} flatShading/>
   </mesh>)}</group>
   <Sparks mode={2} color={atmosphere[i]} count={240} still={still}/>
   <mesh scale={1.055}>
    <sphereGeometry args={[1,64,40]}/>
    <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
     uniforms={{tint:{value:new Color(atmosphere[i])}}}
     vertexShader={`varying float rim;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);
      rim=pow(1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))),3.);
      gl_Position=projectionMatrix*p;}`}
     fragmentShader={`varying float rim;uniform vec3 tint;
      void main(){gl_FragColor=vec4(tint,rim);}`}/>
   </mesh>
  </group>)}
 </group>
 <group ref={shelf} position={[0,0,-220]}>
  <mesh geometry={groundGeometry}><meshStandardMaterial vertexColors flatShading roughness={1}/></mesh>
  <mesh ref={shadow} position={[0,.025,0]} rotation-x={-Math.PI/2}>
   <circleGeometry args={[1,20]}/><meshBasicMaterial color="#090e1a" transparent depthWrite={false}/>
  </mesh>
  <group ref={dust}><Sparks mode={3} color={["#d7ff81","#ff9a52","#6ccfff"][planet]} count={940} still={still}/></group>
 </group>
 <group ref={terrain}>
  {[0,1].map(i=><mesh key={i}><planeGeometry/><meshBasicMaterial map={maps[3+i*3+planet]} toneMapped={false} alphaTest={.5}/></mesh>)}
 </group>
 <mesh ref={cloud} frustumCulled={false} renderOrder={20}>
  <planeGeometry args={[2,2]}/>
  <shaderMaterial ref={cloudFX} transparent depthTest={false} depthWrite={false}
   vertexShader="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}" fragmentShader={cloudFragment}/>
 </mesh>
 </>
}

export default function Scene(props:Props){
 const [enabled,setEnabled]=useState<boolean|null>(null)
 useEffect(()=>{
  const probe=document.createElement("canvas").getContext("webgl2")
  probe?.getExtension("WEBGL_lose_context")?.loseContext()
  setEnabled(Boolean(probe))
 },[])
 useEffect(()=>{
  if((enabled===false||props.still)&&(props.stage==="warp"||props.stage==="landing"))props.arrive()
 },[enabled,props])
 return <div aria-hidden className={"flight"+(enabled?" ready":"")}>
 {enabled&&<Canvas camera={{position:[0,0,10],fov:50,near:.05,far:320}} gl={{antialias:false,alpha:true}} dpr={[1,1.5]} frameloop={props.still?"demand":"always"}>
 <Flight {...props}/>
 </Canvas>}
 </div>
}
