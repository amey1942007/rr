# Current Goal — Milestone 1: Pixel-Art 3D Entry-to-Hub Shell

**Status:** The revised flight and first-person planet arrivals are implemented and ready for review.

**Priority:** Complete the demo through the surface beacons. Problem-statement interiors belong to a later milestone.

## Outcome

Deliver the applicant entry and credential-free demo, the spaceship's wormhole transition, the three-planet recruitment hub, and a first-person landing view on each planet with its two named challenge beacons.

## Required first task: research and choose the stack

GPT-6 Luna researches before any application code is written. Compare no more than three suitable stacks and choose one based on:

- Pixelated 3D scene quality, React or equivalent frontend fit, animation, and performance.
- Applicant authentication and private profile data.
- PDF and applicant-file storage needs.
- A safe path for future server-side code grading and hidden tests.
- Deployment fit and the installed Context7, Playwright, and frontend skills/tools.

Use Context7 to check current primary documentation for shortlisted technologies. Record the selected stack, important versions, and concise rationale in this file and append the research outcome and evidence to `progress.md` before coding starts. The researcher makes the choice; do not block for approval unless a credential, account, or product decision is genuinely required.

## Selected stack

Use Next.js App Router, React, TypeScript, React Three Fiber with Three.js, and Supabase. Deployable on Vercel when requested. Next.js with Fiber fits stateful 3D scenes and leaves room for server routes. Vite with Fiber would require a separate server for trusted operations. Direct Three.js with Next.js would require more manual synchronization between the scene and React state. Use an isolated runner for any future arbitrary-code grading. Luna's research checked Next.js 16.5.3, React 19.3.1, Fiber 9.8.2, Three.js 0.187.0, and Supabase JS 2.120.1. See the pinned manifest for the actual implementation versions.

The application draft includes private storage and six challenge prototypes. Public navigation for this milestone ends at the planet surfaces.

## Implementation ownership

- GPT-6.3 Astra at medium effort owns all frontend work, including visual direction, pixel and 3D assets, motion, and interface implementation.
- GPT-6.2 Sol handles repetitive work, documentation, non-UI application logic, and integrations.
- GPT-6 Luna reviews the work and diagnoses/fixes defects against the acceptance criteria.
- Follow `AGENTS.md`; record any unavailable preferred model rather than claiming it was used.

## Scope and acceptance criteria

1. Create a responsive pixel-art 3D entry with an animated spaceship and accessible login and signup forms. The production login requirement is entry number and password. The controlled Auth flow also asks for personal Gmail pending a private identity lookup. Signup collects name, entry number, mobile number, personal Gmail, hostel, date of birth, password, password confirmation, clubs or societies joined or of interest, and weekly hours available for the club. Label previous experience and project idea as optional. Keep live applications closed for the public preview and offer a separate demo entry that requires no credentials or applicant information.
2. Move continuously from the entry hero to a 3D chase camera behind the ship. Keep the nose aligned with the flight path through the wormhole and when turning toward a selected planet. Use original streaming filaments, star streaks, and exit particles inspired by No Man’s Sky. Place the brief white flash at the wormhole exit. Give the planet reveal its own beat after the flash clears.
3. Reveal the centered **Robotics Club 2027 Recruitment** title, starfield, and three visibly separated, cursor-reactive 3D planets. Keep the labels and pointers readable. Use distinct appearances and atmospheric effects for Earth (Simulation / Coding), Mars (Mechanical and Design), and Neptune (Electrical and Electronics).
4. Selecting a planet returns to the chase view for a continuous approach, a planet-specific atmosphere crossing, descent over panoramic pixel terrain, and visible touchdown. Move into first person after touchdown. Keep the terrain and flight visually continuous through the arrival.
5. Show two tall, readable challenge beacons on each planet as visual markers. Earth shows Forward Kinematics and Drone Farm. Mars shows Three-Roller Launcher and CAD Design. Neptune shows Tinkercad PDB and Filter Blocks. End public navigation at the first-person surface.
6. Keep foreground controls usable by keyboard and touch. Respect reduced motion and provide a usable no-WebGL fallback. Target 60 FPS and maintain at least 30 FPS on the agreed reference device. Record the device and measurement method.
7. Use Playwright to check desktop and narrow layouts, entry and demo navigation, exit timing and hub reveal, all three approaches and landings, beacon labels, reduced motion, no-WebGL fallback, and browser errors. Record the revised walkthrough with lightweight assets and capture actual check results in `progress.md`.
8. Have GPT-6 Luna review the result against these criteria before marking the milestone complete.

## Out of scope for this milestone

- Opening recruitment to actual applicant credentials, profiles, or uploads.
- Problem-statement interiors, challenge mechanics, submissions, production grading, and organizer-approved challenge assets. Preserve the existing drafts in `app/challenges.tsx`, `app/challenges.css`, `app/challenge-logic.ts`, and `public/briefs/` for the later milestone.
- Opening the live recruitment campaign. The credential-free demo can be deployed for review.

When every in-scope acceptance criterion passes, mark this goal complete in `progress.md`, then replace this file with the next uncompleted roadmap milestone from `goal.md`.
