"use client";

import { useState } from "react";
import { filterLevels, filterNames, signal, type Filter } from "./challenge-logic";
import "./filters-challenge.css";

type Slot = Filter | "";
type Props = {
  send: (payload: Record<string, unknown>, files?: Record<string, File>) => Promise<void>;
  busy: boolean;
};

const difficulty = ["Easy", "Easy", "Medium", "Medium", "Hard"];
const descriptions: Record<Filter, string> = {
  "Low-pass": "Keep slow waves",
  "High-pass": "Keep fast waves",
  "Gain ×2": "Double amplitude",
  "Attenuate ×½": "Halve amplitude",
};

function Waveform({ label, samples, scale }: { label: string; samples: number[]; scale: number }) {
  const points = samples.map((sample, index) => `${index * 3},${43 - sample * scale}`).join(" ");
  return <div className={`neptune-wave neptune-wave-${label.toLowerCase()}`}>
    <span>{label}</span>
    <svg viewBox="0 0 381 86" role="img" aria-label={`${label} waveform`}>
      <path d="M0 43H381" stroke="currentColor" opacity=".26" />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.7" vectorEffect="non-scaling-stroke" />
    </svg>
  </div>;
}

export default function FiltersChallenge({ send, busy }: Props) {
  const [level, setLevel] = useState(0);
  const [circuits, setCircuits] = useState<Record<number, Slot[]>>({});
  const [solutions, setSolutions] = useState<Record<number, Slot[]>>({});
  const [selected, setSelected] = useState<Slot>("");
  const [feedback, setFeedback] = useState<{ text: string; success: boolean }>();
  const spec = filterLevels[level];
  const slots = circuits[level] ?? Array<Slot>(spec.slots).fill("");
  const input = signal(spec.input, []);
  const target = signal(spec.input, spec.expected);
  const output = signal(spec.input, slots);
  const scale = 34 / Math.max(1, ...[...input, ...target, ...output].map(Math.abs));
  const matchedCount = Object.keys(solutions).length;

  function selectLevel(index: number) {
    setLevel(index);
    setSelected("");
    setFeedback(undefined);
  }

  function place(index: number, block: Slot) {
    setCircuits(previous => ({ ...previous, [level]: slots.map((value, i) => i === index ? block : value) }));
    setFeedback(undefined);
  }

  function compare() {
    if (!slots.every(Boolean)) {
      setFeedback({ text: "Fill every slot before comparing the signals.", success: false });
      return;
    }
    const matched = output.every((value, index) => Math.abs(value - target[index]) < 0.001);
    if (matched) setSolutions(previous => ({ ...previous, [level + 1]: [...slots] }));
    setFeedback({ text: matched ? "Signal matched." : "Output differs from the target. Try changing the filters or their order.", success: matched });
  }

  return <div className="neptune-filters">
    <section className="neptune-filter-panel" aria-labelledby="signal-monitor">
      <header className="neptune-filter-heading">
        <h2 id="signal-monitor">Signal monitor</h2>
        <span>{matchedCount} / {filterLevels.length} matched</span>
      </header>
      <div className="neptune-filter-levels" role="group" aria-label="Signal levels">
        {filterLevels.map((_, index) => <button key={index} type="button" aria-pressed={level === index}
          aria-label={`Level ${index + 1}, ${difficulty[index]}${solutions[index + 1] ? ", matched" : ""}`} onClick={() => selectLevel(index)}>
          {String(index + 1).padStart(2, "0")}{solutions[index + 1] && <span aria-hidden="true">✓</span>}
        </button>)}
      </div>
      <div className="neptune-scope">
        <Waveform label="Input" samples={input} scale={scale} />
        <Waveform label="Target" samples={target} scale={scale} />
        <Waveform label="Output" samples={output} scale={scale} />
      </div>
    </section>
    <section className="neptune-filter-panel" aria-labelledby="patch-circuit">
      <header className="neptune-filter-heading">
        <h2 id="patch-circuit">Patch circuit</h2>
        <span>{difficulty[level]}</span>
      </header>
      <p>Drag in a block, or choose a filter in each slot. Connect the chain to match the target waveform.</p>
      <div className="neptune-filter-palette" role="group" aria-label="Filter blocks">
        {filterNames.map(name => <button key={name} type="button" draggable aria-pressed={selected === name}
          onClick={() => setSelected(selected === name ? "" : name)}
          onDragStart={event => { event.dataTransfer.setData("text/plain", name); event.dataTransfer.effectAllowed = "copy"; }}>
          <strong>{name}</strong><span>{descriptions[name]}</span>
        </button>)}
      </div>
      <ol className="neptune-filter-chain" aria-label="Signal chain from input to output">
        <li className="neptune-terminal">Input</li>
        {slots.map((value, index) => <li key={index} className="neptune-filter-slot"
          onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; }}
          onDrop={event => {
            event.preventDefault();
            const filter = filterNames.find(name => name === event.dataTransfer.getData("text/plain"));
            if (filter) place(index, filter);
          }}>
          <label>Slot {index + 1}<select value={value} onChange={event => place(index, event.target.value as Slot)}>
            <option value="">Empty</option>
            {filterNames.map(name => <option key={name}>{name}</option>)}
          </select></label>
          {selected && <button type="button" aria-label={`Place ${selected} in slot ${index + 1}`} onClick={() => place(index, selected)}>Place block</button>}
        </li>)}
        <li className="neptune-terminal">Output</li>
      </ol>
      <p role="status" className={`neptune-filter-feedback${feedback?.success ? " is-matched" : ""}`}>
        {feedback?.text || (solutions[level + 1] ? "Level matched. Your last passing circuit is kept." : "Output updates when you change a block.")}
      </p>
      <div className="neptune-filter-actions">
        <button type="button" onClick={compare}>Compare signals</button>
        {feedback?.success && level < filterLevels.length - 1 && <button type="button" onClick={() => selectLevel(level + 1)}>Next level</button>}
        <button type="button" disabled={busy || !matchedCount} onClick={() => void send({ solutions, levelsSolved: matchedCount })}>Save circuit progress</button>
      </div>
    </section>
  </div>;
}
