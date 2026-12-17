"use client";

import { useEffect, useState, type FormEvent } from "react";
import { farmLevels, filterLevels, filterNames, initialFarm, runFarm, signal, type Filter } from "./challenge-logic";
import "./challenges.css";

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
      setStatus(demo ? "Submission preview complete. Live applications are closed." : "Submission saved.");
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
      {id === "drone" && <Drone send={send} busy={busy} />}
      {id === "filters" && <Filters send={send} busy={busy} />}
      {(id === "launcher" || id === "cad" || id === "pdb") && <Uploads id={id} send={send} busy={busy} />}
      <p className="challenge-status" role="status">{status}</p>
    </div>
  </section>;
}

function Kinematics({ send, busy }: { send: Send; busy: boolean }) {
  const [result, setResult] = useState<{ x: number; y: number; solution: string }>();
  const expected = { x: 3, y: 4 };
  const correct = result && Math.hypot(result.x - expected.x, result.y - expected.y) < .01;
  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult({ x: Number(data.get("x")), y: Number(data.get("y")), solution: String(data.get("solution")) });
  }
  return <div className="challenge-columns">
    <div>
      <div className="challenge-stage arm-stage">
        <svg viewBox="0 0 320 210" aria-label="Arm and visible test endpoint" role="img">
          <path d="M20 155H300 M75 15V195" stroke="#48626d" />
          <path d="M75 155H135V75H195" fill="none" stroke="#5ee4ed" strokeWidth="12" />
          <path d="M70 150h10v10H70z M130 150h10v10h-10z M130 70h10v10h-10z M190 70h10v10h-10z" fill="#effbf4" />
          <rect className="arm-marker" x="70" y="150" width="10" height="10" style={{ opacity: result ? 1 : 0, transform: result ? `translate(${Math.max(-1.5, Math.min(5, result.x)) * 40}px, ${-Math.max(-2, Math.min(7, result.y)) * 20}px)` : undefined }} fill="#f5ad67" />
          <text x="82" y="176" fill="#a7c3ca">(0, 0)</text>
        </svg>
      </div>
      <p className="challenge-help">Cyan shows the arm described by the input. Orange marks your reported endpoint.</p>
    </div>
    <form className="challenge-form" onSubmit={check}>
      <h2>Visible test</h2>
      <p>Inputs alternate link length and absolute angle in degrees, measured counterclockwise from the positive x-axis.</p>
      <code>[1.5, 0, 4, 90, 1.5, 0]</code>
      <div className="challenge-pair"><label>Endpoint x<input name="x" type="number" step="any" required /></label><label>Endpoint y<input name="y" type="number" step="any" required /></label></div>
      <label>Function draft or pseudocode<textarea name="solution" placeholder="function endpoint(values) { … }" maxLength={10000} required rows={4} /></label>
      <div className="challenge-actions"><button type="submit">Check coordinates</button><button type="button" disabled={!result || busy} onClick={() => result && void send({ ...result, visibleTestPassed: !!correct })}>Save checked solution</button></div>
      {result && <p role="status">{correct ? "Visible test passed." : `Your result was (${result.x}, ${result.y}).`} Expected ({expected.x}, {expected.y}).</p>}
      <p className="challenge-help">This draft checks the coordinates you enter. Function execution and hidden grading are pending.</p>
    </form>
  </div>;
}

function Drone({ send, busy }: { send: Send; busy: boolean }) {
  const [level, setLevel] = useState(0);
  const [programs, setPrograms] = useState<Record<number, string>>({});
  const [solutions, setSolutions] = useState<Record<number, string>>({});
  const [frame, setFrame] = useState(initialFarm);
  const [message, setMessage] = useState("");
  const [run, setRun] = useState<ReturnType<typeof runFarm>>();
  const map = farmLevels[level];
  useEffect(() => {
    if (!run) return;
    let index = 1;
    const finish = () => {
      setFrame(run.frames[run.frames.length - 1]);
      setMessage(run.error || (run.solved ? "Field cleared." : "Some crops still need harvesting."));
      if (run.solved) setSolutions((previous) => ({ ...previous, [level + 1]: programs[level] ?? "" }));
      setRun(undefined);
    };
    if (run.frames.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timeout = setTimeout(finish, 0);
      return () => clearTimeout(timeout);
    }
    const timer = setInterval(() => {
      if (index < run.frames.length) setFrame(run.frames[index++]);
      if (index >= run.frames.length) { clearInterval(timer); finish(); }
    }, 130);
    return () => clearInterval(timer);
  }, [level, programs, run]);

  return <div className="challenge-columns">
    <div>
      <label>Field <select value={level} onChange={(event) => { setRun(undefined); setLevel(Number(event.target.value)); setFrame(initialFarm); setMessage(""); }}>
        {farmLevels.map((_, index) => <option key={index} value={index}>Field {index + 1}{solutions[index + 1] ? " · Cleared" : ""}</option>)}
      </select></label>
      <div className="challenge-stage farm-stage">
        <div className="farm-board" style={{gridTemplateColumns: `repeat(${map[0].length}, minmax(0, 1fr))`}} role="img" aria-label={map.map((row) => row.split("").join(" ")).join(" / ")}>
          {map.flatMap((row, y) => [...row].map((cell, x) => {
            const key = `${x},${y}`;
            const symbol = frame.harvested.includes(key) ? "" : cell === "#" ? "▪" : cell === "c" || frame.worked.includes(key) ? "✦" : cell === "g" ? "·" : "";
            return <div key={key} className={`farm-cell ${cell === "#" ? "farm-rock" : ""}`}>{symbol}</div>;
          }))}
          <span className="farm-drone" aria-hidden="true" style={{width: `${100 / map[0].length}%`, height: `${100 / map.length}%`, transform: `translate(${frame.x * 100}%, ${frame.y * 100}%)`}}>▰</span>
        </div>
      </div>
      <details><summary>Read field layout</summary><p>Rows run north to south. D is the start, # is a rock, c is a ripe crop, g is a seed, and . is bare ground.</p><pre>{map.join("\n")}</pre></details>
    </div>
    <div className="challenge-form">
      <h2>Drone program</h2>
      <p>Write one command per line. Use <code>north</code>, <code>south</code>, <code>east</code>, <code>west</code>, <code>water</code>, or <code>harvest</code>. Add a count up to 20 to repeat a command.</p>
      <label>Commands<textarea spellCheck={false} rows={8} placeholder={"east\nharvest\neast\nharvest"} maxLength={4000} disabled={!!run} value={programs[level] ?? ""} onChange={(event) => setPrograms({ ...programs, [level]: event.target.value })} /></label>
      <div className="challenge-actions"><button type="button" disabled={!!run} onClick={() => { setFrame(initialFarm); setMessage("Running…"); setRun(runFarm(map, programs[level] ?? "")); }}>Run program</button><button type="button" disabled={busy || !!run || !Object.keys(solutions).length} onClick={() => void send({ solutions, levelsSolved: Object.keys(solutions).length })}>Save farm progress</button></div>
      <p role="status">{message} {Object.keys(solutions).length} of 10 fields cleared.</p>
    </div>
  </div>;
}

function Filters({ send, busy }: { send: Send; busy: boolean }) {
  const [level, setLevel] = useState(0);
  const [circuits, setCircuits] = useState<Record<number, (Filter | "")[]>>({});
  const [solutions, setSolutions] = useState<Record<number, (Filter | "")[]>>({});
  const [message, setMessage] = useState("");
  const spec = filterLevels[level];
  const slots = circuits[level] ?? Array<Filter | "">(spec.slots).fill("");
  const input = signal(spec.input, []);
  const current = signal(spec.input, slots);
  const target = signal(spec.input, spec.expected);
  const line = (values: number[]) => values.map((value, index) => `${index * 3},${58 - value * 23}`).join(" ");
  function place(index: number, filter: Filter | "") {
    setCircuits({ ...circuits, [level]: slots.map((value, i) => i === index ? filter : value) });
    setMessage("");
  }
  function check() {
    const matched = slots.every(Boolean) && current.every((sample, index) => Math.abs(sample - target[index]) < .001);
    if (matched) setSolutions({ ...solutions, [level + 1]: slots });
    setMessage(matched ? "Signal matched." : "The output still differs from the target.");
  }
  return <div className="challenge-columns">
    <div>
      <label>Level <select value={level} onChange={(event) => { setLevel(Number(event.target.value)); setMessage(""); }}>
        {filterLevels.map((_, index) => <option key={index} value={index}>{index + 1} · {["Easy", "Easy", "Medium", "Medium", "Capstone"][index]}{solutions[index + 1] ? " · Matched" : ""}</option>)}
      </select></label>
      <div className="challenge-stage signal-stage">
        {[["Input", input, "#c39ddd"], ["Target", target, "#f5ad67"], ["Output", current, "#5ee4ed"]].map(([label, samples, color]) => <div key={String(label)}>
          <span>{String(label)}</span><svg viewBox="0 0 381 116" role="img" aria-label={`${label} waveform`}><path d="M0 58H381" stroke="#35505a" /><polyline points={line(samples as number[])} fill="none" stroke={String(color)} strokeWidth="2" /></svg>
        </div>)}
      </div>
    </div>
    <div className="challenge-form">
      <h2>Circuit</h2><p>Drag blocks into the chain or pick a filter in each slot. Low-pass keeps slow waves, high-pass keeps fast waves, and gain and attenuation change their amplitude.</p>
      <div className="filter-palette">{filterNames.map((name) => <span key={name} draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", name); }}>{name}</span>)}</div>
      <div className="filter-wire"><span>Input</span>{slots.map((block, index) => <label key={index} onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
        event.preventDefault();
        const value = event.dataTransfer.getData("text/plain");
        if (filterNames.includes(value as Filter)) place(index, value as Filter);
      }}>Slot {index + 1}<select value={block} onChange={(event) => place(index, event.target.value as Filter | "")}><option value="">Empty</option>{filterNames.map((name) => <option key={name}>{name}</option>)}</select></label>)}<span>Output</span></div>
      <div className="challenge-actions"><button type="button" onClick={check}>Compare signals</button><button type="button" disabled={busy || !Object.keys(solutions).length} onClick={() => void send({ solutions, levelsSolved: Object.keys(solutions).length })}>Save circuit progress</button></div>
      <p role="status">{message} {Object.keys(solutions).length} of 5 circuits matched.</p>
    </div>
  </div>;
}

function Uploads({ id, send, busy }: { id: "launcher" | "cad" | "pdb"; send: Send; busy: boolean }) {
  const [error, setError] = useState("");
  const [animated, setAnimated] = useState(0);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const files: Record<string, File> = {};
    const fields: Record<string, unknown> = {};
    const formats: Record<string, [RegExp, number]> = {
      solution: [/\.pdf$/i, 20], parts: [/\.zip$/i, 20], assembly: [/\.f3z$/i, 20], video: [/\.(mp4|webm|mov)$/i, 50],
    };
    for (const [name, value] of data.entries()) {
      if (typeof value === "string") { fields[name] = value.trim(); continue; }
      if (!value.name) continue;
      const [extension, max] = formats[name];
      if (!extension.test(value.name) || value.size === 0 || value.size > max * 1024 * 1024) {
        setError(`Choose a supported ${name} file between 1 byte and ${max} MiB.`);
        return;
      }
      if (name === "parts" || name === "assembly") {
        const [first, second, third, fourth] = new Uint8Array(await value.slice(0, 4).arrayBuffer());
        const zip = first === 0x50 && second === 0x4b && ((third === 3 && fourth === 4) || (third === 5 && fourth === 6));
        if (!zip) { setError("Choose a valid ZIP or F3Z archive."); return; }
      }
      files[name] = value;
    }
    if (id === "cad" && Object.keys(files).length !== 1) { setError("Choose either a ZIP of parts or an F3Z assembly."); return; }
    if (id === "pdb") {
      try {
        const link = new URL(String(fields.link));
        if (link.protocol !== "https:" || !["tinkercad.com", "www.tinkercad.com"].includes(link.hostname)) throw Error();
      } catch { setError("Enter a shareable HTTPS link from tinkercad.com."); return; }
    }
    if (id !== "cad" && !fields.explanation) { setError("Add a short explanation."); return; }
    void send(fields, files);
  }
  return <div className="challenge-columns">
    <div>
      <div className={`challenge-stage upload-stage ${id}`}>
        {id === "launcher" && <svg viewBox="0 0 320 220" role="img" aria-label="Three rollers and a basketball crossing their shared opening">
          <path d="M28 145h265" stroke="#43626a" strokeDasharray="5 5" />
          {[[134,100],[185,100],[160,185]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}><g key={animated} className={animated ? "moving-roller" : ""}><circle r="26" fill="#355f71" stroke="#8ddde6" strokeWidth="3" /><path d="M-22 0H22M0-22V22" stroke="#a6e9ef" strokeWidth="5" /><rect x="-4" y="-4" width="8" height="8" fill="#102133" /></g></g>)}
          <g key={animated} className={animated ? "moving-basketball" : ""}><circle cx="48" cy="145" r="16" fill="#ee9654" stroke="#171421" strokeWidth="2" /><path d="M32 145h32m-16-16c-12 12-12 20 0 32m0-32c12 12 12 20 0 32" fill="none" stroke="#603521" strokeWidth="2" /></g>
        </svg>}
        {id === "cad" && <svg viewBox="0 0 320 220" role="img" aria-label="Draft isometric CAD reference of a bench fixture">
          <path d="M35 148l122-62 126 62-122 62z" fill="#5b8f9e" stroke="#99e9ef" strokeWidth="2" /><path d="M35 148v17l126 52v-7zm126 62l122-62v17l-122 52z" fill="#244857" />
          <path d="M80 140l62-32V45L80 77z" fill="#7fb6c2" stroke="#a8f0ef" strokeWidth="2" /><path d="M142 45l26 13v64l-26-14z" fill="#3e6c7e" />
          <path d="M163 178l62-32V83l-62 32z" fill="#7fb6c2" stroke="#a8f0ef" strokeWidth="2" /><path d="M225 83l26 13v64l-26-14z" fill="#3e6c7e" />
          <ellipse cx="112" cy="91" rx="13" ry="10" fill="#152b38" transform="rotate(-26 112 91)" /><ellipse cx="195" cy="129" rx="13" ry="10" fill="#152b38" transform="rotate(-26 195 129)" />
        </svg>}
        {id === "pdb" && <div className="pdb-board" role="img" aria-label="22.2 volt input routed to four output rails"><div>22.2 V input</div><span aria-hidden="true">↓</span><div className="pdb-rails"><span>1 V</span><span>3.3 V</span><span>5 V</span><span>11.1 V</span></div></div>}
      </div>
      <div className="challenge-actions">
        <a href={`/briefs/${id}.pdf`} download>Download draft brief (PDF)</a>
        {id === "launcher" && <button type="button" onClick={() => setAnimated((count) => count + 1)}>Play launch</button>}
      </div>
      {id === "cad" && <p className="challenge-help">Draft CAD reference. Organizer dimensions and model are pending.</p>}
    </div>
    <form className="challenge-form" onSubmit={save}>
      <h2>Your submission</h2>
      {id === "launcher" && <><div className="challenge-pair"><label>Launch speed v (m/s)<input name="launchSpeed" type="number" min="0" step="any" required /></label><label>Angular speed ω (rad/s)<input name="angularSpeed" type="number" min="0" step="any" required /></label></div><label>Solution PDF<input name="solution" type="file" accept=".pdf,application/pdf" required /></label></>}
      {id === "cad" && <><p>Upload one file, either a ZIP of your parts or an F3Z assembly.</p><label>Parts archive (.zip)<input name="parts" type="file" accept=".zip,application/zip" /></label><label>Assembly (.f3z)<input name="assembly" type="file" accept=".f3z" /></label></>}
      {id === "pdb" && <><label>Tinkercad share link<input name="link" type="url" maxLength={2048} required /></label><label>Screen recording (MP4, WebM or MOV)<input name="video" type="file" accept=".mp4,.webm,.mov" required /></label></>}
      {id !== "cad" && <label>Short explanation<textarea name="explanation" maxLength={3000} rows={4} required /></label>}
      <p className="challenge-help">Upload limit is {id === "pdb" ? 50 : 20} MiB.</p>
      {error && <p role="alert">{error}</p>}
      <div className="challenge-actions"><button type="submit" disabled={busy}>Save submission</button></div>
    </form>
  </div>;
}
