"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import "./cad-challenge.css";

type CadFileKey = "parts" | "assembly";
type CadFiles = Partial<Record<CadFileKey, File>>;

export type CadChallengeProps = {
  send: (payload: Record<string, unknown>, files?: Record<string, File>) => Promise<void>;
  busy: boolean;
};

const MAX_ARCHIVE_SIZE = 20 * 1024 * 1024;
const ZIP_END = [0x50, 0x4b, 0x05, 0x06] as const;

function findZipEnd(bytes: Uint8Array) {
  for (let i = bytes.length - ZIP_END.length; i >= 0; i -= 1) {
    if (bytes[i] === ZIP_END[0] && bytes[i + 1] === ZIP_END[1] &&
      bytes[i + 2] === ZIP_END[2] && bytes[i + 3] === ZIP_END[3]) return true;
  }
  return false;
}

async function archiveError(file: File, key: CadFileKey): Promise<string | null> {
  const extension = key === "parts" ? ".zip" : ".f3z";
  if (!file.name.toLowerCase().endsWith(extension)) {
    return `Choose a ${extension} file for ${key === "parts" ? "parts" : "the assembly"}.`;
  }
  if (!file.size || file.size > MAX_ARCHIVE_SIZE) {
    return `The ${key === "parts" ? "parts ZIP" : "F3Z assembly"} must be between 1 byte and 20 MiB.`;
  }
  // Most F3Z exports are ZIP containers too. Check both the local-file header and
  // the end-of-central-directory marker, rather than trusting the filename alone.
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const startsWithFile = head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04;
  if (!startsWithFile) return `The ${key === "parts" ? "ZIP" : "F3Z"} file does not have a valid archive header.`;
  const tailStart = Math.max(0, file.size - 65_557);
  const tail = new Uint8Array(await file.slice(tailStart).arrayBuffer());
  if (!findZipEnd(tail)) return `The ${key === "parts" ? "ZIP" : "F3Z"} archive is incomplete or damaged.`;
  return null;
}

function CadModel({ exploded }: { exploded: boolean }) {
  return <svg className={`cadx-model${exploded ? " cadx-model--exploded" : ""}`} viewBox="0 0 560 370" role="img" aria-label={`Isometric provisional CAD reference, ${exploded ? "exploded view" : "assembled view"}`}>
    <defs>
      <linearGradient id="cadx-top" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b9d9ca"/><stop offset="1" stopColor="#719f99"/></linearGradient>
      <linearGradient id="cadx-side" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#557d7c"/><stop offset="1" stopColor="#294b5b"/></linearGradient>
      <radialGradient id="cadx-bore"><stop stopColor="#071927"/><stop offset=".76" stopColor="#101f29"/><stop offset="1" stopColor="#dcf1db"/></radialGradient>
      <pattern id="cadx-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#6d9fa7" strokeOpacity=".12"/></pattern>
      <filter id="cadx-shadow" x="-.3" y="-.3" width="1.7" height="1.8"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dy="11"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="560" height="370" fill="#0a1b2a"/><rect width="560" height="370" fill="url(#cadx-grid)"/>
    <path d="M48 277 274 167 511 281 282 352Z" fill="#193444" opacity=".45"/>
    <g className="cadx-part cadx-part--base" filter="url(#cadx-shadow)">
      <path d="m72 231 214-106 205 100-216 111Z" fill="url(#cadx-top)" stroke="#d1ead5" strokeWidth="2"/>
      <path d="m72 231 203 105v15L72 245Z" fill="#436b70" stroke="#80aaa5"/>
      <path d="m275 336 216-111v15L275 351Z" fill="url(#cadx-side)" stroke="#769e9e"/>
      <path d="m100 232 173-85 177 86-174 89Z" fill="url(#cadx-grid)" opacity=".72"/>
      {[[126,235],[273,164],[421,235],[274,306]].map(([x, y]) => <g key={`${x}-${y}`}><ellipse cx={x} cy={y} rx="10" ry="5" fill="#152e39" stroke="#d8eee0" strokeWidth="2"/><circle cx={x} cy={y} r="2" fill="#80a99d"/></g>)}
    </g>
    <g className="cadx-part cadx-part--rear" filter="url(#cadx-shadow)">
      <path d="m158 208 69-35v-93l-69 35Z" fill="url(#cadx-top)" stroke="#d2e9d3" strokeWidth="2"/>
      <path d="m227 173 21 11v-93l-21-11Z" fill="#456b71" stroke="#84aaa4"/>
      <path d="m158 115 69-35 21 11-69 36Z" fill="#d6ead8" stroke="#e8f4e3"/>
      <ellipse cx="193" cy="135" rx="14" ry="10" transform="rotate(-27 193 135)" fill="url(#cadx-bore)" stroke="#dbedda" strokeWidth="2"/>
      <path d="m168 181 48-24" stroke="#eff8e9" strokeOpacity=".45" strokeDasharray="4 5"/>
    </g>
    <g className="cadx-part cadx-part--front" filter="url(#cadx-shadow)">
      <path d="m294 280 70-36v-93l-70 36Z" fill="url(#cadx-top)" stroke="#d2e9d3" strokeWidth="2"/>
      <path d="m364 244 21 11v-93l-21-11Z" fill="#456b71" stroke="#84aaa4"/>
      <path d="m294 187 70-36 21 11-70 37Z" fill="#d6ead8" stroke="#e8f4e3"/>
      <ellipse cx="329" cy="207" rx="14" ry="10" transform="rotate(-27 329 207)" fill="url(#cadx-bore)" stroke="#dbedda" strokeWidth="2"/>
      <path d="m305 253 48-24" stroke="#eff8e9" strokeOpacity=".45" strokeDasharray="4 5"/>
    </g>
    <g className="cadx-callout" fill="none" stroke="#ffd49b" strokeWidth="1.5" strokeDasharray="5 5" opacity=".85">
      <path d="m192 97-20-31h-79"/><path d="m367 142 19-27h91"/><path d="m118 289-18 24H48"/>
    </g>
    <g className="cadx-callout" fill="#ffd49b" fontFamily="monospace" fontSize="12" letterSpacing="1">
      <text x="44" y="61">SUPPORT BLOCK</text><text x="391" y="111">ALIGNMENT BLOCK</text><text x="44" y="333">MOUNTING PLATE</text>
    </g>
    <g fill="#9cc5c3" fontFamily="monospace" fontSize="10" opacity=".75"><text x="26" y="26">REFERENCE VIEW / PROVISIONAL</text><text x="496" y="343">ISOMETRIC</text></g>
    <path d="M471 45v32m-8-8 8 8 8-8M451 61h40" fill="none" stroke="#83b9b8" strokeWidth="1.5" opacity=".75"/>
  </svg>;
}

export default function CadChallenge({ send, busy }: CadChallengeProps) {
  const [files, setFiles] = useState<CadFiles>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exploded, setExploded] = useState(false);

  async function chooseFile(key: CadFileKey, event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    setError("");
    setNotice("");
    if (!file) {
      setFiles((current) => ({ ...current, [key]: undefined }));
      return;
    }
    const problem = await archiveError(file, key);
    if (problem) {
      input.value = "";
      setFiles((current) => ({ ...current, [key]: undefined }));
      setError(problem);
      return;
    }
    setFiles((current) => ({ ...current, [key]: file }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const selected = files as Record<CadFileKey, File | undefined>;
    const parts = selected.parts;
    const assembly = selected.assembly;
    if (!parts || !assembly) {
      setError("Choose both a ZIP of part designs and an F3Z assembly.");
      return;
    }
    const partsError = await archiveError(parts, "parts");
    if (partsError) { setError(partsError); return; }
    const assemblyError = await archiveError(assembly, "assembly");
    if (assemblyError) { setError(assemblyError); return; }
    try {
      await send({ partFileName: parts.name, assemblyFileName: assembly.name }, {
        parts,
        assembly,
      });
      setNotice("Both CAD files were sent.");
    } catch {
      setError("The submission could not be sent. Check your connection and try again.");
    }
  }

  return <section className="cadx" aria-labelledby="cadx-title">
    <header className="cadx-heading">
      <p className="cadx-route">Mars <span>/</span> Mechanical and Design</p>
      <h1 id="cadx-title">CAD Design</h1>
      <p className="cadx-intro">Use the reference model to guide your design. The current model and brief are provisional.</p>
    </header>
    <div className="cadx-layout">
      <section className="cadx-reference" aria-labelledby="cadx-reference-title">
        <div className="cadx-reference-top">
          <h2 id="cadx-reference-title">Draft assembly</h2>
          <span className="cadx-provisional"><i aria-hidden="true"/> Provisional CAD asset</span>
        </div>
        <div className="cadx-viewport"><CadModel exploded={exploded}/></div>
        <div className="cadx-view-footer">
          <p><strong>Three-piece fixture</strong><span>Isometric reference view</span></p>
          <button className="cadx-toggle" type="button" aria-pressed={exploded} onClick={() => setExploded((value) => !value)}>{exploded ? "Assembled view" : "Explode parts"}</button>
        </div>
        <div className="cadx-download-row">
          <div><span className="cadx-file-icon" aria-hidden="true">PDF</span><p><strong>CAD Design brief</strong><small>Draft problem statement</small></p></div>
          <a href="/briefs/cad.pdf" download>Download PDF <span aria-hidden="true">↓</span></a>
        </div>
        <p className="cadx-note">The reference geometry is a placeholder. Final dimensions and organizer-approved CAD files are pending.</p>
      </section>

      <form className="cadx-upload" onSubmit={submit}>
        <p className="cadx-step">Submission files</p>
        <h2>Upload your design</h2>
        <p className="cadx-copy">Provide the editable parts and the completed Fusion assembly. Both files are required.</p>
        <label className={`cadx-drop${files.parts ? " cadx-drop--ready" : ""}`}>
          <span className="cadx-file-mark" aria-hidden="true">ZIP</span>
          <span className="cadx-file-copy"><strong>Part designs</strong><small>{files.parts?.name ?? "One .zip archive · up to 20 MiB"}</small></span>
          {files.parts && <span className="cadx-ready" aria-label="ZIP archive ready">✓</span>}
          <input name="parts" type="file" accept=".zip,application/zip,application/x-zip-compressed" required onChange={(event) => void chooseFile("parts", event)}/>
        </label>
        <label className={`cadx-drop${files.assembly ? " cadx-drop--ready" : ""}`}>
          <span className="cadx-file-mark cadx-file-mark--assembly" aria-hidden="true">F3Z</span>
          <span className="cadx-file-copy"><strong>Completed assembly</strong><small>{files.assembly?.name ?? "One .f3z archive · up to 20 MiB"}</small></span>
          {files.assembly && <span className="cadx-ready" aria-label="F3Z archive ready">✓</span>}
          <input name="assembly" type="file" accept=".f3z,application/octet-stream,application/zip" required onChange={(event) => void chooseFile("assembly", event)}/>
        </label>
        <p className="cadx-limit">Accepted formats: ZIP for part designs, F3Z for the assembly. Each file may be up to 20 MiB.</p>
        {error && <p className="cadx-message cadx-message--error" role="alert">{error}</p>}
        {notice && <p className="cadx-message" role="status">{notice}</p>}
        <button className="cadx-submit" type="submit" disabled={busy}>{busy ? "Sending files…" : "Send CAD submission"}</button>
        <p className="cadx-pending">Final CAD requirements are pending organizer confirmation.</p>
      </form>
    </div>
  </section>;
}
