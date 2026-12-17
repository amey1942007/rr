"use client";
import {useRef,useEffect,useState,type CSSProperties,type FormEvent} from "react";
import Scene from "./scene";
import Challenge,{type ChallengeId} from "./challenges";
import PlanetSurface from "./planet-surface";
import type {User} from "@supabase/supabase-js";
import {getSupabase,getProfile,saveProfile,uploadSubmission,type ApplicantProfile} from "./backend";

const open=process.env.NEXT_PUBLIC_RECRUITMENT_OPEN==="true";
const planets=[
 ["Earth","Simulation / Coding","kinematics","Forward Kinematics","drone","Drone Farm"],
 ["Mars","Mechanical and Design","launcher","Three-Roller Launcher","cad","CAD Design"],
 ["Neptune","Electrical and Electronics","pdb","Tinkercad PDB","filters","Filter Blocks"]
] as const;
const fields=[
 ["full_name","Full name"],["entry_number","Entry number"],["mobile","Mobile number","tel"],["email","Personal Gmail","email"],["hostel","Hostel"],["birth_date","Date of birth","date"],["password","Password","password"],["confirm","Confirm password","password"],["experience","Previous experience (optional)"],["societies","Current or prospective clubs and societies"],["project_idea","Project idea (optional)"],["weekly_hours","Hours per week","number"]
];
async function verify(user:User,entry?:string){
 const saved=await getProfile(user);
 const profile:ApplicantProfile|undefined=saved??user.user_metadata.recruitment_2027;
 if(!profile||entry&&profile.entry_number!==entry)throw Error("Check your recruitment account and entry number.");
 if(!saved)await saveProfile(user,profile);
}
export default function Mission(){
 const [user,setUser]=useState<User|null>(null)
 const [challenge,setChallenge]=useState<ChallengeId|null>(null)
 const [confirmed,setConfirmed]=useState(false)
 const [reviewName,setReviewName]=useState("")
 const focusBeacon=useRef(0)
 const lastPage=useRef("entry")
 const anchor=useRef<HTMLDivElement>(null)
 const planetOrigins=useRef<Record<number,{x:number;y:number}>>({})
 const [hover,setHover]=useState(-1)
 const [zoom,setZoom]=useState<{x:number;y:number;direction:"in"|"out"}|null>(null)
 const [busy,setBusy]=useState(false);
 const [stage,setStage]=useState<"entry"|"hub"|"surface">("entry"),[planet,setPlanet]=useState(0);
 const [signup,setSignup]=useState(false),[still,setStill]=useState(false),[demo,setDemo]=useState(true),[msg,setMsg]=useState("");
 useEffect(()=>{
 const mq=matchMedia("(prefers-reduced-motion: reduce)")
 const check=()=>setStill(mq.matches)
 check();mq.addEventListener("change",check);return ()=>mq.removeEventListener("change",check)
 },[])
 useEffect(()=>{
  if(!zoom)return;
  const timer=window.setTimeout(()=>{setZoom(null);if(zoom.direction==="in")setStage("surface")},490);
  return ()=>window.clearTimeout(timer);
 },[zoom])
 useEffect(()=>{
 window.scrollTo(0,0)
 setHover(-1)
 const page=challenge??stage
 if(page!==lastPage.current){
  const returning=lastPage.current==="surface"
  const focus=challenge?".challenge-back":stage==="surface"?".planet-beacon":stage==="entry"?".tabs button":".routes button"
  const index=stage==="hub"&&returning?planet:stage==="surface"&&!challenge?focusBeacon.current:0
  document.querySelectorAll<HTMLElement>(focus)[index]?.focus({preventScroll:true})
  lastPage.current=page
 }
 },[stage,challenge,planet])
 useEffect(()=>{
 const client=getSupabase();
 if(!open||!client||stage!=="entry")return;
 let live=true;
 setBusy(true);
 client.auth.getUser().then(async({data})=>{
 if(!live||!data.user)return;
 await verify(data.user);
 if(live){setUser(data.user);setDemo(false);setStage("hub")}
 }).catch(()=>{if(live)setMsg("Could not restore your application. Log in again.")}).finally(()=>{if(live)setBusy(false)})
 return ()=>{live=false}
 },[stage])
 async function auth(e:FormEvent<HTMLFormElement>){
 e.preventDefault();
 if(busy)return;
 const form=new FormData(e.currentTarget);
 const read=(key:string)=>String(form.get(key)??"").trim();
 const email=read("email").toLowerCase(), password=String(form.get("password")),entry_number=read("entry_number").toUpperCase();
 if(!open){
  if(signup)return;
  setBusy(true);setMsg("");
  try{
   const response=await fetch("/api/review-login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entry:entry_number,password})});
   const result=await response.json();
   if(!response.ok)throw Error(result.error||"Review login failed.");
   setReviewName(result.name);setDemo(true);setStage("hub");
  }catch(error){setMsg(error instanceof Error?error.message:"Review login failed.")}
  finally{setBusy(false)}
  return;
 }
 const client=getSupabase();
 if(!client){setMsg("Applicant login is temporarily unavailable.");return}
 if(!entry_number||!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)){setMsg("Enter your entry number and personal Gmail address.");return}
 if(signup&&password!==form.get("confirm")){setMsg("Passwords must match.");return}
 const profile:ApplicantProfile={entry_number,full_name:read("full_name"),mobile:read("mobile"),hostel:read("hostel"),birth_date:read("birth_date"),experience:read("experience"),societies:read("societies"),project_idea:read("project_idea"),weekly_hours:Number(read("weekly_hours"))};
 if(signup&&(!profile.full_name||!Number.isInteger(profile.weekly_hours)||profile.weekly_hours<1||profile.weekly_hours>168||!profile.hostel||!profile.societies||!/^\+?[\d -]{7,18}$/.test(profile.mobile)||profile.birth_date>=new Date().toISOString().slice(0,10))){setMsg("Check your name, mobile number, birth date, hostel, clubs and weekly hours.");return}
 setBusy(true);setConfirmed(false);setMsg("");
 try{
 const {data,error}=signup?await client.auth.signUp({email,password,options:{data:{recruitment_2027:profile},emailRedirectTo:window.location.origin}}):await client.auth.signInWithPassword({email,password});
 if(error)throw Error(error.message)
 if(!data.session||!data.user){setConfirmed(true);setMsg("Check your Gmail to confirm your account, then log in.");setSignup(false);return}
 await verify(data.user,entry_number)
 setUser(data.user);setDemo(false);setStage("hub")
 }catch(error){
 await client.auth.signOut({scope:"local"});
 setMsg(error instanceof Error?error.message:"Could not log in. Please try again.")
 }finally{setBusy(false)}
 }
 async function leave(){
 if(!demo){
 const result=await getSupabase()?.auth.signOut({scope:"local"});
 if(result?.error){setMsg("Could not log out. Please try again.");return}
 }
 setMsg("");setConfirmed(false);setReviewName("");setUser(null);setChallenge(null);setZoom(null);setSignup(false);setStage("entry");
 }
 const selected=planets[planet]
 return <main className={"mission "+stage+" world"+planet+(zoom?" zooming zoom-"+zoom.direction:"")} style={zoom?{"--zoom-x":`${zoom.x}px`,"--zoom-y":`${zoom.y}px`} as CSSProperties:undefined}>
 {stage!=="surface"&&<Scene stage={stage} anchor={anchor} still={still} hover={hover}/>}
 <header className="mast">
 {stage==="entry"?<div className="crest"><img src="/icon.png" alt="" width={42} height={42} style={{objectFit:"contain"}}/>Robotics Club</div>:null}
 {stage==="entry"?<span className="signal">Recruitment 2027</span>:<div className="account-nav">{reviewName&&<span>{reviewName}</span>}<button className="plain" onClick={leave}>Log out</button></div>}
 </header> {msg&&stage!=="entry"&&<p role="alert">{msg}</p>}
 {stage==="entry"&&<div className="launchpad">
 <section className="hero"><h1>Robotics Club<br/><span>2027 Recruitment</span></h1><div ref={anchor} className="craft"><div className="poster"/></div></section>
 <section className="terminal">
 <div className="tabs">{["Log in","Sign up"].map((t,i)=><button key={t} aria-pressed={signup===!!i} disabled={busy} onClick={()=>{setSignup(!!i);setConfirmed(false);setMsg("")}}>{t}</button>)}</div>
 <form key={String(signup)} noValidate={signup&&!open} onSubmit={auth}>
 <div className={signup?"register":"login"}>
 {fields.filter(([name])=>signup||name==="entry_number"||name==="password"||open&&name==="email").map(([name,label,type])=><label key={name}>{label}
 <input readOnly={!open&&signup} name={name} type={type||"text"} placeholder={name==="email"?"you@gmail.com":name==="password"?"Enter password":name==="entry_number"?"Enter entry number":""} required={!label.includes("optional")} minLength={type==="password"&&signup?8:undefined} min={type==="number"?1:undefined} max={type==="number"?168:undefined} autoComplete={type==="password"?signup?"new-password":"current-password":name==="email"?"email":name==="entry_number"&&!signup?"username":"off"}/>
 </label>)}
 </div>
 {msg?<p className="notice" role={confirmed?"status":"alert"}>{msg}</p>:!open&&signup&&<p className="notice">Applications are closed.</p>}
 <button disabled={(!open&&signup)||busy} className="thrust">{busy?"Please wait…":signup?"Create account":"Log in"} <b>➜</b></button>
 </form>
 </section></div>}
 {stage==="hub"&&<section className="map">
 <h1>Robotics Club 2027 Recruitment</h1><p>Choose a planet to explore its challenges</p>
 <div className="routes">{planets.map(([name,track],i)=><button key={name} aria-disabled={!!zoom} onPointerEnter={()=>setHover(i)} onPointerLeave={()=>setHover(-1)} onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)} onClick={event=>{
  if(zoom)return;
  focusBeacon.current=0;setPlanet(i);
  const box=event.currentTarget.querySelector("span")?.getBoundingClientRect();
  if(still||!box){setStage("surface");return}
  const origin={x:(box.left+box.width/2)/window.innerWidth,y:(box.top+box.height/2)/window.innerHeight};
  planetOrigins.current[i]=origin;
  setZoom({x:origin.x*window.innerWidth,y:origin.y*window.innerHeight,direction:"in"});
 }}>
 <span className={"visual"+i}><span className="poster"/></span><i/><strong>{name}</strong>{track}
 </button>)}</div>
 </section>}
 {zoom&&<div className="planet-speed-lines" aria-hidden="true">{Array.from({length:56},(_,i)=><i key={i} style={{"--angle":`${i*6.43}deg`,"--offset":`${32+(i*47%53)}vmin`,"--length":`${7+(i*31%34)}vmin`,"--weight":`${1+(i%5===0?2:0)}px`,"--alpha":.28+(i*11%15)/24} as CSSProperties}/>)}</div>}
 {stage==="surface"&&!challenge&&<PlanetSurface planet={planet} onBack={()=>{
  if(!still){const origin=planetOrigins.current[planet]??{x:.5,y:.5};setZoom({x:window.innerWidth*origin.x,y:window.innerHeight*origin.y,direction:"out"});}
  setStage("hub")
 }} onChallenge={index=>{
  focusBeacon.current=index;setChallenge(index===0?selected[2]:selected[4]);
 }}/>}
 {challenge&&<Challenge id={challenge} onBack={()=>setChallenge(null)} demo={demo}
  submit={async(payload,files)=>{
   if(demo)return
   if(!open||!user)throw Error("Sign in to save your solution.")
   await uploadSubmission(user,challenge,payload,files)
  }}/>}
 </main>
}
