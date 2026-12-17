"use client";

import { useRef, useState, type FormEvent } from "react";
import "./launcher-challenge.css";

type Props = {
  send: (payload: Record<string, unknown>, files?: Record<string, File>) => Promise<void>;
  busy: boolean;
};

const MAX_PDF_SIZE = 20 * 1024 * 1024;

export default function LauncherChallenge({ send, busy }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [playKey, setPlayKey] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");

    const form = new FormData(event.currentTarget);
    const launchSpeed = Number(form.get("launchSpeed"));
    const angularSpeed = Number(form.get("angularSpeed"));
    const explanation = String(form.get("explanation") ?? "").trim();
    const file = fileInput.current?.files?.[0];

    if (!Number.isFinite(launchSpeed) || launchSpeed <= 0 || !Number.isFinite(angularSpeed) || angularSpeed <= 0) {
      setError("Enter positive, finite values for both speeds.");
      return;
    }
    if (!explanation) {
      setError("Add a short explanation of your reasoning.");
      return;
    }
    if (!file) {
      setError("Attach your solution PDF.");
      return;
    }
    if (!/\.pdf$/i.test(file.name) || file.size === 0 || file.size > MAX_PDF_SIZE) {
      setError("Choose a PDF between 1 byte and 20 MiB.");
      return;
    }
    const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (String.fromCharCode(...signature) !== "%PDF-") {
      setError("That file does not appear to be a PDF. Choose your solution PDF and try again.");
      return;
    }

    try {
      await send({ launchSpeed, angularSpeed, explanation }, { solution: file });
      setStatus("Solution sent.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The solution could not be sent. Try again.");
    }
  }

  return (
    <section className="launcher" aria-labelledby="launcher-title">
      <header className="launcher-heading">
        <p className="launcher-route">Mars / Mechanical and Design</p>
        <h1 id="launcher-title">Three-Roller Launcher</h1>
        <p>Find the basketball’s launch speed and the rollers’ angular speed, then show how you reached your answer.</p>
      </header>

      <div className="launcher-layout">
        <section className="launcher-machine" aria-labelledby="machine-title">
          <div className="launcher-machine-head">
            <h2 id="machine-title">Roller test rig</h2>
            <span className="launcher-live"><i aria-hidden="true" /> READY</span>
          </div>

          <div className="launcher-window">
            <svg key={playKey} className={playKey ? "launcher-surface launcher-fired" : "launcher-surface"} viewBox="0 0 360 250" role="img" aria-labelledby="roller-art-title roller-art-desc">
              <title id="roller-art-title">Basketball launcher with three rotating rollers</title>
              <desc id="roller-art-desc">Three powered rollers squeeze a basketball and send it up and to the right.</desc>
              <defs>
                <pattern id="launcher-grid" width="18" height="18" patternUnits="userSpaceOnUse">
                  <path d="M18 0H0V18" fill="none" stroke="#86d6c9" strokeOpacity=".12" strokeWidth="1" />
                </pattern>
                <pattern id="court-dots" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="#d9ca9e" fillOpacity=".18" />
                </pattern>
              </defs>
              <path d="M0 214H360V250H0z" fill="#16332f" />
              <path d="M0 214H360V250H0z" fill="url(#court-dots)" />
              <path d="M30 215v-18h28v18m204 0v-18h28v18" fill="#435d57" stroke="#a1c8ad" strokeWidth="3" />
              <path d="M77 215l28-28h150l28 28" fill="none" stroke="#71938a" strokeWidth="8" />
              <path d="M0 190H360M12 0V214" stroke="#53746c" strokeDasharray="5 8" strokeOpacity=".45" />
              <path d="M0 0H360V250H0z" fill="url(#launcher-grid)" />
              <path d="M25 178C74 178 87 143 125 135S185 151 216 122 269 75 330 54" fill="none" stroke="#ffc47a" strokeWidth="2" strokeDasharray="4 8" strokeOpacity=".55" />
              <text x="18" y="233" className="launcher-svg-label">FEED</text>
              <text x="297" y="42" className="launcher-svg-label">FLIGHT</text>

              {[
                { x: 126, y: 89, label: "A" },
                { x: 222, y: 89, label: "B" },
                { x: 174, y: 163, label: "C" },
              ].map(({ x, y, label }) => (
                <g className={playKey ? "launcher-rotor-spin" : ""} style={{ transformBox: "view-box", transformOrigin: `${(x / 360) * 100}% ${(y / 250) * 100}%` }} key={label}>
                  <circle cx={x} cy={y} r="42" fill="#213f48" stroke="#91d4c2" strokeWidth="5" />
                  <circle cx={x} cy={y} r="34" fill="#315c5f" stroke="#4a8a82" strokeWidth="2" strokeDasharray="5 4" />
                  <path d={`M${x - 26} ${y}h52M${x} ${y - 26}v52M${x - 18} ${y - 18}l36 36m0-36-36 36`} stroke="#b5e0b4" strokeWidth="5" />
                  <circle cx={x} cy={y} r="9" fill="#ffc47a" stroke="#203439" strokeWidth="3" />
                  <rect x={x - 2} y={y - 2} width="4" height="4" fill="#18313b" />
                  <text x={x} y={y + 3} className="launcher-wheel-id">{label}</text>
                </g>
              ))}

              <g className="launcher-ball launcher-ball-start">
                <circle cx="31" cy="178" r="16" fill="#e7793f" stroke="#2e2828" strokeWidth="3" />
                <path d="M15 178h32M31 162c-10 10-10 22 0 32m0-32c10 10 10 22 0 32" fill="none" stroke="#633927" strokeWidth="2" />
                {playKey > 0 && <animateMotion begin="0s" dur="2.1s" fill="freeze" path="M0 0 C47 0 62 -37 101 -43 C139 -49 155 -17 177 -51 C199 -85 223 -108 276 -124" />}
              </g>
              <g className="launcher-ball launcher-ball-resting" transform="translate(307 54)">
                <circle r="16" fill="#e7793f" stroke="#2e2828" strokeWidth="3" />
                <path d="M-16 0h32M0-16c-10 10-10 22 0 32m0-32c10 10 10 22 0 32" fill="none" stroke="#633927" strokeWidth="2" />
              </g>
              <g className="launcher-spark" aria-hidden="true"><path d="M278 70v-10m0 30v10m-10-20h-10m30 0h10" stroke="#ffe9ab" strokeWidth="3" /></g>
            </svg>
            <div className="launcher-legend"><span><i className="legend-ball" /> Basketball</span><span><i className="legend-wheel" /> Driven rollers</span></div>
          </div>

          <div className="launcher-machine-foot">
            <p>The ball is fed through the three-wheel nip and leaves on the rising path.</p>
            <button type="button" className="launcher-play" onClick={() => setPlayKey((key) => key + 1)}>
              <span aria-hidden="true">▶</span> Play launch
            </button>
          </div>
          <p className="launcher-motion-status" role="status" aria-live="polite">{playKey ? "The rollers have launched the ball." : "Launch animation ready."}</p>
          <a className="launcher-pdf" href="/briefs/launcher.pdf" download>
            <span className="launcher-file-icon" aria-hidden="true">PDF</span>
            <span><strong>Problem statement</strong><small>Download the launcher brief</small></span>
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        <form className="launcher-submit" onSubmit={submit}>
          <div className="launcher-submit-head"><span className="launcher-pencil" aria-hidden="true">✎</span><div><h2>Your solution</h2><p>Enter your values and attach your working.</p></div></div>
          <div className="launcher-answers">
            <label>Launch speed <span>v</span>
              <div className="launcher-number"><input name="launchSpeed" type="number" min="0" step="any" inputMode="decimal" required disabled={busy} aria-label="Launch speed v in meters per second" /><i>m/s</i></div>
            </label>
            <label>Angular speed <span>ω</span>
              <div className="launcher-number"><input name="angularSpeed" type="number" min="0" step="any" inputMode="decimal" required disabled={busy} aria-label="Angular speed omega in radians per second" /><i>rad/s</i></div>
            </label>
          </div>
          <label className="launcher-file-label">Solution PDF
            <input ref={fileInput} name="solution" type="file" accept=".pdf,application/pdf" required disabled={busy} />
            <small>Attach a scan or exported PDF, up to 20 MiB.</small>
          </label>
          <label className="launcher-explanation">How did you get your answer?
            <textarea name="explanation" maxLength={3000} rows={5} required disabled={busy} placeholder="Describe your assumptions, equations and steps." />
            <small>Keep it brief. Your PDF can include the full derivation.</small>
          </label>
          {error && <p className="launcher-error" role="alert">{error}</p>}
          {status && <p className="launcher-status" role="status">{status}</p>}
          <button type="submit" className="launcher-submit-button" disabled={busy}>{busy ? "Sending solution…" : "Send solution"}<span aria-hidden="true">↗</span></button>
          <p className="launcher-privacy">Your numerical answers, explanation and PDF are sent together.</p>
        </form>
      </div>
    </section>
  );
}
