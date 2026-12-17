"use client";
import {useRef,useEffect,useState,type FormEvent} from "react";
import Scene,{type Stage} from "./scene";
import type {User} from "@supabase/supabase-js";
import {getSupabase,getProfile,saveProfile,uploadSubmission,type ApplicantProfile} from "./backend";
import Challenge,{type ChallengeId} from "./challenges";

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
 const anchor=useRef<HTMLDivElement>(null)
 const [hover,setHover]=useState(-1)
 const [user,setUser]=useState<User|null>(null),[busy,setBusy]=useState(false);
 const [stage,setStage]=useState<Stage>("entry"),[planet,setPlanet]=useState(0),[challenge,setChallenge]=useState<ChallengeId|null>(null);
 const [signup,setSignup]=useState(false),[still,setStill]=useState(false),[demo,setDemo]=useState(true),[msg,setMsg]=useState("");
 useEffect(()=>{
 const mq=matchMedia("(prefers-reduced-motion: reduce)")
 const check=()=>setStill(mq.matches)
 check();mq.addEventListener("change",check);return ()=>mq.removeEventListener("change",check)
 },[])
 useEffect(()=>{
 window.scrollTo(0,0)
 setHover(-1)
 },[stage])
 function arrive(){setStage(current=>current==="warp"?"hub":current==="landing"?"surface":current)}
 function launch(){setMsg("");setDemo(true);setStage("warp")}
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
 if(!open||busy)return;
 const client=getSupabase();
 if(!client){setMsg("Applications are not open yet. Explore the demo without saving data.");return}
 const form=new FormData(e.currentTarget);
 const read=(key:string)=>String(form.get(key)??"").trim();
 const email=read("email").toLowerCase(), password=String(form.get("password")),entry_number=read("entry_number").toUpperCase();
 if(!entry_number||!email.endsWith("@gmail.com")){setMsg("Enter your entry number and personal Gmail address.");return}
 if(signup&&password!==form.get("confirm")){setMsg("Passwords must match.");return}
 const profile:ApplicantProfile={entry_number,full_name:read("full_name"),mobile:read("mobile"),hostel:read("hostel"),birth_date:read("birth_date"),experience:read("experience"),societies:read("societies"),project_idea:read("project_idea"),weekly_hours:Number(read("weekly_hours"))};
 if(signup&&(!profile.full_name||!profile.hostel||!profile.societies||!/^\+?[\d -]{7,18}$/.test(profile.mobile)||profile.birth_date>=new Date().toISOString().slice(0,10))){setMsg("Check your name, mobile, date of birth, hostel and clubs.");return}
 setBusy(true);setMsg("");
 try{
 const {data,error}=signup?await client.auth.signUp({email,password,options:{data:{recruitment_2027:profile},emailRedirectTo:window.location.origin}}):await client.auth.signInWithPassword({email,password});
 if(error)throw Error(error.message)
 if(!data.session||!data.user){setMsg("Check your Gmail to confirm your account, then log in.");setSignup(false);return}
 await verify(data.user,entry_number)
 setUser(data.user);setDemo(false);setStage("warp")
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
 setMsg("");setUser(null);setSignup(false);setStage("entry");setChallenge(null);
 }
 const selected=planets[planet]
 return <main className={"mission "+stage+" world"+planet}>
 {!challenge&&<Scene stage={stage} anchor={anchor} still={still} hover={hover} planet={planet} arrive={arrive}/>}
 <header className="mast">
 <div className="crest"><svg width="39" height="33" viewBox="0 0 13 11" fill="#ff803b" aria-hidden><path d="M6 0h1v2h4v1h1v2h1v3h-1v2H1V8H0V5h1V3h1V2h4z"/><path fill="#07112c" d="M2 4h9v4H2z"/><path fill="white" d="M3 5h2v2H3zM8 5h2v2H8z"/></svg>Robotics Club</div>
 {stage==="entry"?<span className="signal">Recruitment 2027</span>:stage!=="warp"&&stage!=="landing"&&<button className="plain" onClick={leave}>{demo?"Exit demo":"Log out"}</button>}
 </header> {msg&&stage!=="entry"&&<p role="alert">{msg}</p>}
 {stage==="entry"&&<div className="launchpad">
 <section className="hero"><h1>Robotics Club<br/><span>2027 Recruitment</span></h1><div ref={anchor} className="craft"><div className="poster"/></div></section>
 <section className="terminal">
 <div className="tabs">{["Log in","Sign up"].map((t,i)=><button key={t} aria-pressed={signup===!!i} onClick={()=>{setSignup(!!i);setMsg("")}}>{t}</button>)}</div>
 <form key={String(signup)} noValidate={!open} onSubmit={auth}>
 <div className={signup?"register":"login"}>
 {fields.filter(([name])=>signup||["email","entry_number","password"].includes(name)).map(([name,label,type])=><label key={name}>{label}
 <input readOnly={!open} name={name} type={type||"text"} placeholder={name==="email"?"you@gmail.com":name==="password"?"Enter password":name==="entry_number"?"Enter entry number":""} required={!label.includes("optional")} minLength={type==="password"?8:undefined} min={type==="number"?1:undefined} max={type==="number"?168:undefined} autoComplete={type==="password"?signup?"new-password":"current-password":name==="email"?"email":"off"}/>
 </label>)}
 </div>
 {msg?<p className="notice" role="alert">{msg}</p>:!open&&<p className="notice">Review demo · Applications are not open yet.</p>}
 <button disabled={!open||busy} className={open?"thrust":"preview secondary"}>{signup?"Create account":"Log in"} <b>➜</b></button>
 </form>
 <button disabled={busy} className={open?"preview":"thrust"} onClick={launch}>Explore demo <span>»</span></button>
 </section></div>}
 {(stage==="warp"||stage==="landing")&&<div className="transit" role="status">{stage==="warp"?"Entering warp":"Approaching "+selected[0]}<button className="plain" onClick={arrive}>Skip flight</button></div>}
 {stage==="hub"&&<section className="map">
 <h1>Robotics Club 2027 Recruitment</h1><p>Choose a planet to explore its challenges</p>
 <div className="routes">{planets.map(([name,track],i)=><button key={name} onPointerEnter={()=>setHover(i)} onPointerLeave={()=>setHover(-1)} onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)} onClick={()=>{setPlanet(i);setStage("landing")}}>
 <span className={"visual"+i}><span className="poster"/></span><i/><strong>{name}</strong>{track}
 </button>)}</div>
 </section>}
 {stage==="surface"&&!challenge&&<section className="station">
 <button className="plain" onClick={()=>setStage("hub")}>← All planets</button>
 <h1>{selected[1]}</h1>
 <div>{([2,4] as const).map((n,i)=><button key={n} onClick={()=>setChallenge(selected[n])}><i aria-hidden/><span><small>{selected[0]} / Problem {i+1}</small>{selected[n+1]}</span></button>)}</div>
 </section>}
 {challenge&&<Challenge id={challenge} onBack={()=>setChallenge(null)} submit={async(payload,files)=>{if(!demo&&user)await uploadSubmission(user,challenge,payload,files)}} demo={demo}/>}
 </main>
}
