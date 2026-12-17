"use client";

import { useState, type FormEvent } from "react";
import "./pdb-challenge.css";

type Props = {
  send: (payload: Record<string, unknown>, files?: Record<string, File>) => Promise<void>;
  busy: boolean;
};

const OUTPUTS = ["1 V", "3.3 V", "5 V", "11.1 V"] as const;

export default function PdbChallenge({ send, busy }: Props) {
  const [selected, setSelected] = useState<(typeof OUTPUTS)[number]>("5 V");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const link = String(data.get("link") ?? "").trim();
    const explanation = String(data.get("explanation") ?? "").trim();
    const video = data.get("video");

    try {
      const url = new URL(link);
      if (url.protocol !== "https:" || !["tinkercad.com", "www.tinkercad.com"].includes(url.hostname)) {
        throw new Error();
      }
    } catch {
      setError("Use a shareable HTTPS link from tinkercad.com.");
      return;
    }
    if (!(video instanceof File) || !video.name || !/\.(mp4|webm|mov)$/i.test(video.name) || video.size === 0 || video.size > 50 * 1024 * 1024) {
      setError("Choose an MP4, WebM, or MOV recording between 1 byte and 50 MiB.");
      return;
    }
    if (!explanation) {
      setError("Add a short explanation of your design.");
      return;
    }
    await send({ link, explanation }, { video });
  }

  return (
    <section className="pdb" aria-label="Tinkercad power distribution board challenge">
      <div className="pdb-intro">
        <span className="pdb-orbit-mark" aria-hidden="true"><i /><i /><i /></span>
        <p>NEPTUNE · ELECTRICAL SYSTEMS</p>
        <h2>Power, distributed.</h2>
        <p className="pdb-lede">Design a Tinkercad power board that turns one 22.2 V battery input into four stable output rails.</p>
      </div>

      <div className="pdb-workbench">
        <div className="pdb-diagram-panel">
          <div className="pdb-panel-heading">
            <div><span className="pdb-live-dot" /> CIRCUIT MAP</div>
            <span>INPUT 22.2 V DC</span>
          </div>
          <svg className="pdb-board" viewBox="0 0 740 440" role="img" aria-label={`Breadboard power distribution diagram. 22.2 volt input supplies four selectable rails. ${selected} output is selected.`}>
            <defs>
              <pattern id="pdb-holes" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="8" cy="8" r="2.05" fill="#0b2226" />
                <circle cx="7.2" cy="7.2" r=".7" fill="#cbf4df" opacity=".45" />
              </pattern>
              <pattern id="pdb-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0V32" fill="none" stroke="#c7ecd8" strokeOpacity=".035" />
              </pattern>
              <linearGradient id="pdb-board-face" x2="0" y2="1">
                <stop stopColor="#d5e4ca" />
                <stop offset="1" stopColor="#9bb8a3" />
              </linearGradient>
              <filter id="pdb-glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <rect width="740" height="440" rx="5" fill="#07171d" />
            <rect width="740" height="440" fill="url(#pdb-grid)" />
            <path d="M21 37h31M21 37v31M719 37h-31M719 37v31M21 403h31M21 403v-31M719 403h-31M719 403v-31" fill="none" stroke="#57d8bc" strokeWidth="2" opacity=".65" />
            <text x="40" y="68" fill="#79ab9b" fontSize="12" letterSpacing="2" fontFamily="monospace">POWER DISTRIBUTION · REV 01</text>

            {/* Input terminal and the board substrate */}
            <path d="M57 226H144" fill="none" stroke="#ffb768" strokeWidth="5" />
            <circle cx="51" cy="226" r="20" fill="#162e30" stroke="#ffb768" strokeWidth="2" />
            <text x="51" y="222" textAnchor="middle" fill="#ffe0aa" fontSize="11" fontFamily="monospace">+</text>
            <text x="51" y="234" textAnchor="middle" fill="#ffe0aa" fontSize="10" fontFamily="monospace">−</text>
            <text x="43" y="270" fill="#ffca81" fontSize="11" fontFamily="monospace">BATTERY</text>
            <rect x="144" y="87" width="548" height="270" rx="9" fill="#25483d" stroke="#73c5a7" strokeWidth="2" />
            <rect x="154" y="97" width="528" height="250" rx="4" fill="url(#pdb-board-face)" />
            <rect x="164" y="107" width="508" height="230" fill="url(#pdb-holes)" />
            <rect x="158" y="120" width="518" height="13" fill="#8fa98e" opacity=".7" />
            <rect x="158" y="311" width="518" height="13" fill="#8fa98e" opacity=".7" />
            <line x1="165" y1="126" x2="669" y2="126" stroke="#cf6b55" strokeWidth="2" />
            <line x1="165" y1="317" x2="669" y2="317" stroke="#4d82a3" strokeWidth="2" />
            <text x="170" y="119" fill="#a94738" fontSize="10" fontFamily="monospace">+ BUS</text>
            <text x="170" y="340" fill="#3b6a8a" fontSize="10" fontFamily="monospace">− BUS</text>

            {/* Converter blocks */}
            <path d="M144 226H205L226 203H257M226 203H351M226 203H445M226 203H539" fill="none" stroke="#ffb768" strokeWidth="3" />
            <path d="M257 203v25M351 203v25M445 203v25M539 203v25" fill="none" stroke="#dbfbca" strokeWidth="2" />
            <g fontFamily="monospace" textAnchor="middle">
              {[[257,"1 V"],[351,"3.3 V"],[445,"5 V"],[539,"11.1 V"]].map(([cx,label]) => (
                <g key={String(label)}>
                  <rect x={Number(cx)-38} y="228" width="76" height="50" rx="3" fill={selected === label ? "#173b37" : "#36574a"} stroke={selected === label ? "#ffb768" : "#5c7e6a"} strokeWidth={selected === label ? 2 : 1} />
                  <path d={`M${Number(cx)-24} 242h10l6 10 8-18 7 14h9`} fill="none" stroke={selected === label ? "#ffcd84" : "#9adbc0"} strokeWidth="2" />
                  <text x={cx} y="296" fill="#243f35" fontSize="13" fontWeight="bold">{label}</text>
                  {selected === label && <circle cx={cx} cy="203" r="5" fill="#ffb768" filter="url(#pdb-glow)" />}
                </g>
              ))}
            </g>
            <text x="145" y="383" fill="#78ab9b" fontSize="11" letterSpacing="1.5" fontFamily="monospace">SELECT AN OUTPUT TO TRACE ITS RAIL</text>
          </svg>
          <div className="pdb-outputs" role="group" aria-label="Select an output rail">
            {OUTPUTS.map((output, index) => <button key={output} type="button" aria-pressed={selected === output} onClick={() => setSelected(output)}>
              <span className={`pdb-output-dot dot-${index}`} />{output}<small>RAIL 0{index + 1}</small>
            </button>)}
          </div>
          <div className="pdb-constraints"><span>ONE BATTERY INPUT</span><span>FOUR REGULATED OUTPUTS</span><span>SIMULATE BEFORE SHARING</span></div>
          <a className="pdb-brief" href="/briefs/pdb.pdf" download><span aria-hidden="true">↧</span><span><strong>Download the challenge brief</strong><small>Problem statement · PDF</small></span></a>
        </div>

        <form className="pdb-submit" onSubmit={submit}>
          <div className="pdb-submit-head"><span>SUBMISSION</span><span>01 / 01</span></div>
          <h3>Show your circuit.</h3>
          <p>Share the simulation and walk us through how your board works.</p>
          <label htmlFor="pdb-link">Tinkercad share link</label>
          <input id="pdb-link" name="link" type="url" maxLength={2048} placeholder="https://www.tinkercad.com/things/…" required />
          <span className="pdb-field-note">Set the circuit to public or enable link sharing.</span>
          <label className="pdb-upload" htmlFor="pdb-video">
            <span className="pdb-upload-icon" aria-hidden="true">↑</span>
            <strong>Choose a screen recording</strong>
            <span>MP4, WebM, or MOV · up to 50 MiB</span>
            <input id="pdb-video" name="video" type="file" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" required />
          </label>
          <label htmlFor="pdb-explanation">Short explanation</label>
          <textarea id="pdb-explanation" name="explanation" rows={4} maxLength={3000} placeholder="How did you make the four output rails?" required />
          {error && <p className="pdb-error" role="alert">{error}</p>}
          <button className="pdb-submit-button" type="submit" disabled={busy}>{busy ? "Saving your work…" : "Submit challenge"}<span aria-hidden="true">↗</span></button>
          <p className="pdb-private-note">Your recording and design link are attached to this challenge submission.</p>
        </form>
      </div>
    </section>
  );
}
