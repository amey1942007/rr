"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { BoxGeometry, Color, Float32BufferAttribute, Group, NearestFilter, SRGBColorSpace, TextureLoader } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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

type Stage = "entry" | "hub";
type SceneProps = { stage: Stage; anchor: RefObject<HTMLDivElement | null>; still: boolean; hover: number };

function align(group: Group, rect: DOMRect, width: number, height: number) {
  group.position.set(rect.left + rect.width / 2 - width / 2, height / 2 - rect.top - rect.height / 2, 0);
}

function Ship({ anchor, still }: Pick<SceneProps, "anchor" | "still">) {
  const node = useRef<Group>(null);
  const geometry = useMemo(hull, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ size, clock }) => {
    if (!node.current || !anchor.current) return;
    const rect = anchor.current.getBoundingClientRect();
    const time = still ? 0 : clock.elapsedTime;
    align(node.current, rect, size.width, size.height);
    node.current.position.y += Math.sin(time * 1.7) * 6;
    node.current.rotation.set(.4, -.7 + Math.sin(time * .63) * .14, .28 + Math.sin(time * .87) * .06);
    node.current.scale.setScalar(Math.min(rect.width * .78, rect.height * 1.48) / 37);
  });

  return <group ref={node}><mesh geometry={geometry}><meshStandardMaterial vertexColors roughness={.75} /></mesh></group>;
}

function Planets({ still, hover }: Pick<SceneProps, "still" | "hover">) {
  const worlds = useRef<Group>(null);
  const textures = useLoader(TextureLoader, ["/art/0.png", "/art/1.png", "/art/2.png"]);
  useEffect(() => {
    for (const texture of textures) {
      texture.magFilter = NearestFilter;
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;
    }
  }, [textures]);

  useFrame(({ size, clock }, delta) => {
    const targets = document.querySelectorAll(".routes button > span");
    worlds.current?.children.forEach((child, i) => {
      const box = targets[i]?.getBoundingClientRect();
      if (!box) return;
      const planet = child as Group;
      align(planet, box, size.width, size.height);
      const radius = box.width * .47 * (!still && hover === i ? 1.12 : 1);
      const scale = !planet.userData.aligned || still ? radius : planet.scale.x + (radius - planet.scale.x) * Math.min(1, delta * 10);
      planet.userData.aligned = true;
      planet.scale.setScalar(scale);
      planet.children[0].rotation.y = [1.1, -.8, .5][i] + (still ? 0 : clock.elapsedTime * (.09 + .023 * i));
    });
  });

  return <group ref={worlds}>{textures.map((texture, i) => <group key={i} rotation-z={[.17, -.11, .11][i]}>
    <mesh><sphereGeometry args={[1, 96, 64]} /><meshStandardMaterial map={texture} roughness={.95} /></mesh>
    <mesh scale={1.035}><sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial transparent depthWrite={false} uniforms={{ tint: { value: new Color(["#4cbdff", "#ff7b51", "#758fff"][i]) } }}
        vertexShader="varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=pow(1.-max(0.,dot(normalize(normalMatrix*normal),vec3(0.,0.,1.))),3.);gl_Position=projectionMatrix*p;}"
        fragmentShader="varying float edge;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,edge*.6);}" />
    </mesh>
  </group>)}</group>;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Scene(props: SceneProps) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    try {
      const probe = canvas.getContext("webgl2");
      setEnabled(!!probe);
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { setEnabled(false); }
  }, []);

  if (!enabled) return null;
  return <SceneBoundary><div className={`flight${ready ? " ready" : ""}`} aria-hidden="true">
    <Canvas orthographic camera={{ position: [0, 0, 640], far: 1500 }} dpr={[1, 1.5]} gl={{ antialias: true }} onCreated={({ gl }) => {
      setReady(true);
      gl.domElement.addEventListener("webglcontextlost", () => setReady(false), { once: true });
    }}>
      <ambientLight intensity={.76} /><directionalLight position={[-120, 135, 180]} intensity={2.25} />
      <directionalLight position={[130, -30, -80]} intensity={1.1} color="#627dff" />
      {props.stage === "entry" ? <Ship anchor={props.anchor} still={props.still} /> : <Planets still={props.still} hover={props.hover} />}
    </Canvas>
  </div></SceneBoundary>;
}
