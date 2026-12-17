"use client";

import { useState, type FormEvent } from "react";
import Filters from "./filters-challenge";
import "./challenges.css";
import {calculateEndpointExpression,EXPRESSION_HELP} from "./kinematics-engine";
import {ArmScene} from "./earth-scenes";
import DroneFarm from "./drone-farm";
import Launcher from "./launcher-challenge";
import Cad from "./cad-challenge";
import Pdb from "./pdb-challenge";

export type ChallengeId = "kinematics" | "drone" | "launcher" | "cad" | "pdb" | "filters";
type Send = (payload: Record<string, unknown>, files?: Record<string, File>) => Promise<void>;
const info = {
  kinematics: ["Earth / Simulation & Coding", "Forward Kinematics", "Find where a three-section robotic arm ends in a horizontal coordinate plane."],
  drone: ["Earth / Simulation & Coding", "Drone Farm", "Program a farm drone to water seeds and gather every crop across ten fields."],
  launcher: ["Mars / Mechanical & Design", "Three-Roller Launcher", "Calculate the launch speed and angular speed of a basketball passing through three rollers."],
  cad: ["Mars / Mechanical & Design", "CAD Design", "Model the parts and assembly shown in the draft reference."],
  pdb: ["Neptune / Electrical & Electronics", "Tinkercad PDB", "Build a breadboard simulation with a 22.2 V input and 1 V, 3.3 V, 5 V, and 11.1 V outputs."],
  filters: ["Neptune / Electrical & Electronics", "Filter Blocks", "Wire filters into a chain to match each target signal."],
} as const;

export default function Challenge({ id, onBack, submit, demo }: { id: ChallengeId; onBack: () => void; submit: Send; demo: boolean }) {
  return <ChallengeView key={id} id={id} onBack={onBack} submit={submit} demo={demo} />;
}

function ChallengeView({ id, onBack, submit, demo }: { id: ChallengeId; onBack: () => void; submit: Send; demo: boolean }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [vertical, name, intro] = info[id];
  const send: Send = async (payload, files) => {
    setBusy(true);
    setStatus("");
    try {
      await submit(payload, files);
      setStatus(demo ? "Demo only. Your work was not saved to an account." : "Submission saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The submission could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return <section className="challenge-deck" aria-labelledby="challenge-title">
    <header className="challenge-header">
      <button className="challenge-back" type="button" onClick={onBack}>← Back to planet</button>
      <p>{vertical}</p>
      <h1 id="challenge-title">{name}</h1>
      <p>{intro}</p>
    </header>
    <div className="challenge-body">
      {id === "kinematics" && <Kinematics send={send} busy={busy} />}
      {id === "drone" && <DroneFarm send={send} busy={busy} />}
      {id === "filters" && <Filters send={send} busy={busy} />}
      {id === "launcher" && <Launcher send={send} busy={busy} />}
      {id === "cad" && <Cad send={send} busy={busy} />}
      {id === "pdb" && <Pdb send={send} busy={busy} />}
      <p className="challenge-status" role="status">{status}</p>
    </div>
  </section>;
}

function Kinematics({send,busy}:{send:Send;busy:boolean}){
 const [result,setResult]=useState<number[]>()
 const [x,setX]=useState("l1 * cosd(a1)")
 const [y,setY]=useState("l1 * sind(a1)")
 const [error,setError]=useState("")
 const [grade,setGrade]=useState("")
 const [testing,setTesting]=useState(false)
 const correct=result&&Math.abs(result[0]-3)<=1e-6&&Math.abs(result[1]-4)<=1e-6
 const radius=result?Math.hypot(...result):0
 function check(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  try{setError("");setGrade("");setResult(calculateEndpointExpression(x,y,[1.5,0,4,90,1.5,0]))}
  catch(e){setError(e instanceof Error?e.message:"Check your expressions.")}
 }
 function clear(){setError("");setGrade("");setResult(undefined)}
 async function gradeSolution(){
  setTesting(true);setError("");setGrade("")
  try{
   const response=await fetch("/api/kinematics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({x,y})})
   const data=await response.json()
   if(!response.ok)throw Error(data.error||"Tests could not run.")
   setGrade(`${data.passed} of ${data.total} hidden tests passed.`)
   await send({solution:{x,y},visibleTestPassed:!!correct})
  }catch(e){setError(e instanceof Error?e.message:"Try submitting again.")}
  finally{setTesting(false)}
 }
 return <div className="challenge-columns">
 <div>
  <div className="console-line"><strong>Visible test</strong><code>Base (0, 0)</code></div>
  <ArmScene result={result}/>
  <div className="console-line"><span className="target">● Target (3, 4)</span><span className="actual">■ {result?"Your tip ("+result.map(v=>Number(v.toFixed(8))).join(", ")+")":"Arm tip"}</span></div>
  {result&&(radius<1||radius>7)&&<p>Outside the arm’s reach. The preview stops at the closest reachable point.</p>}
  <p>Each pair gives a link length and its angle in degrees, measured counterclockwise from the positive x-axis.</p>
  <code>[1.5, 0, 4, 90, 1.5, 0]</code>
 </div>
 <form onSubmit={check} className="challenge-form">
  <h2>Write your function</h2>
  <p>The starter expressions cover the first link. Add the other two links to return the end position.</p>
  <div className="math-editor">
   <code>endpoint([l1, a1, l2, a2, l3, a3])</code>
   <label>x expression<input name="x" disabled={testing} value={x} onChange={e=>{clear();setX(e.target.value)}} maxLength={256} spellCheck={false} required/></label>
   <label>y expression<input name="y" disabled={testing} value={y} onChange={e=>{clear();setY(e.target.value)}} maxLength={256} spellCheck={false} required/></label>
   <code>return [x, y]</code>
  </div>
  <p className="challenge-help">{EXPRESSION_HELP}</p>
  <div className="challenge-actions"><button disabled={testing||busy}>Run visible test</button><button type="button" disabled={!result||testing||busy} onClick={gradeSolution}>{testing?"Testing…":"Submit for 100 tests"}</button></div>
  {error&&<p role="alert">{error}</p>}
  <p role="status">{result&&(correct?"Visible test passed.":"Compare your tip with the green target.")} {grade}</p>
 </form>
 </div>
}
