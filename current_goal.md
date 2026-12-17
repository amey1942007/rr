# Current Goal — Milestone 1: Pixel-Art 3D Entry-to-Hub Shell

**Status:** Not started  
**Priority:** Complete this milestone before implementing problem mechanics or optional features.

## Outcome

Deliver the first applicant-facing vertical slice: login/signup entry, the spaceship's wormhole transition, the three-planet recruitment hub, and a surface view for each planet that presents its two problem statements. This is the visual and navigation shell; the challenge mechanics and production applicant data are later goals in `goal.md`.

## Required first task: research and choose the stack

GPT-6 Luna researches before any application code is written. Compare no more than three suitable stacks and choose one based on:

- Pixelated 3D scene quality, React or equivalent frontend fit, animation, and performance.
- Applicant authentication and private profile data.
- PDF and applicant-file storage needs.
- A safe path for future server-side code grading and hidden tests.
- Deployment fit and the installed Context7, Playwright, and frontend skills/tools.

Use Context7 to check current primary documentation for shortlisted technologies. Record the selected stack, important versions, and concise rationale in this file and append the research outcome and evidence to `progress.md` before coding starts. The researcher makes the choice; do not block for approval unless a credential, account, or product decision is genuinely required.

## Implementation ownership

- GPT-6.3 Astra owns visual direction, pixel/3D assets, motion design, and frontend implementation.
- GPT-6.2 Sol owns non-visual application logic and integrations needed by this shell.
- GPT-6 Luna reviews the work and diagnoses/fixes defects against the acceptance criteria.
- Follow `AGENTS.md`; record any unavailable preferred model rather than claiming it was used.

## Scope and acceptance criteria

1. Create a responsive, recognizably pixel-art 3D space experience with an animated pixel spaceship on the left and an accessible login/signup panel on the right.
2. Login exposes entry number and password. Signup exposes name, entry number, mobile number, personal Gmail, hostel, date of birth, password, confirm password, previous experience (optional), clubs/societies joined or of interest, project idea (optional), and weekly hours for the club. Mark optional inputs clearly and provide usable labels, focus states, and validation feedback.
3. Submitting the shell's login or signup flow triggers the intended animation: ship flies into a wormhole, a brief white flash marks entry, and the ship exits the pixelated hole, turns, and reveals the hub. This milestone is a development shell; do not store real applicant credentials or personal data. Production authentication and persistence belong to a later goal.
4. The hub displays the centered title **Robotics Club 2027 Recruitment**, starfield, and three cursor-reactive pixelated 3D planets with visible labels and pointers: Earth — Simulation / Coding; Mars — Mechanical and Design; Neptune — Electrical and Electronics. Use distinct planet effects.
5. Selecting each planet animates the ship toward it and reveals its surface with the correct two choices: Earth — Forward Kinematics and Drone Farm; Mars — Three-Roller Launcher and CAD Design; Neptune — Tinkercad PDB and Filter Blocks. Do not implement challenge mechanics or submission handling in this milestone.
6. Keep all foreground controls keyboard/touch usable and text readable. Respect reduced motion and provide a useful no-WebGL fallback. Target 60 FPS and maintain at least 30 FPS on the agreed reference device; report the actual device and measurement method.
7. Use Playwright for the relevant browser checks: desktop and narrow layout, form interactions, login/signup-to-hub flow, planet selection, reduced-motion behavior, no-WebGL fallback, and browser console errors. Record the actual checks and outcomes in `progress.md`.
8. Have GPT-6 Luna review the result against this list before marking the milestone complete.

## Out of scope for this milestone

- Real authentication, durable applicant profiles, or storing submitted personal information.
- Forward-Kinematics code execution, the ten-level Drone Farm, CAD uploads, the Three-Roller Launcher submission flow, Tinkercad PDB uploads, or the Filter Blocks game.
- Production deployment.

When every in-scope acceptance criterion passes, mark this goal complete in `progress.md`, then replace this file with the next uncompleted roadmap milestone from `goal.md`.
