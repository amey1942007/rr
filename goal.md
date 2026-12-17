# Product Goal: Robotics Club 2027 Recruitment Portal

## Product outcome

Build a complete recruitment website for Robotics Club 2027. The experience should feel like entering a pixel-art space world: a spaceship accompanies applicants from login/signup through a wormhole into a three-planet recruitment hub, then into the problem statements for their chosen vertical. The whole site should maintain the pixelated visual identity and use 3D scenes, objects, and transitions as a core part of the experience.

Design reference: [NASA Team W](https://nasateamw.com/). Use it for visual inspiration and interaction ideas while making the portal's own identity clear.

## Shared visual and interaction direction

- Use a consistent pixel-art space aesthetic across screens, planets, effects, controls, and challenge areas. Keep text legible and interfaces usable.
- Use a starfield and an animated pixel spaceship. Motion and transitions should feel smooth, with a 60 FPS target and a 30 FPS floor on the agreed reference device.
- Keep important forms and controls operable with keyboard and touch. Respect reduced-motion preferences and provide a useful fallback when a device cannot render WebGL.
- All problem-statement environments should use the requested pixelated Earth-land setting, including those entered from Mars or Neptune.

## Applicant entry and planet hub

### Login and signup

The landing view has the pixelated spaceship on the left and a login/signup panel on the right. The designer chooses a cohesive animation and transition language.

- Login fields: entry number and password.
- Signup fields: name, entry number, mobile number, personal Gmail address, hostel, date of birth, password, confirm password, previous experience (optional), clubs/societies the applicant is part of or aims to join, project idea (optional), and hours per week available for the club.
- After a successful login or signup, animate the ship forward into a wormhole, use a brief white-screen flash as it enters, then reveal it exiting the pixelated hole into the hub and turning toward the planets.

### Hub and verticals

Center the title **Robotics Club 2027 Recruitment** above three cursor-reactive pixelated 3D planets in a starfield. Give each planet a visible name and pointer/leader to the planet, with distinct related effects:

1. **Earth — Simulation / Coding**
2. **Mars — Mechanical and Design**
3. **Neptune — Electrical and Electronics**

Selecting a planet animates the spaceship zooming toward it and reveals its surface with the two problem-statement choices listed below.

## Problem statements and submission requirements

These are later roadmap milestones; the first goal only needs the hub and problem-choice surfaces. Preserve the detailed requirements here for their implementation milestones.

### Earth: Simulation / Coding

**P.S. 1 — Forward Kinematics**

- Provide boilerplate code with a defined function signature. The input is a six-value array describing arm-section lengths and joint angles relative to the horizontal; the function returns the arm end-point coordinates in 2D. The arm base is `(0, 0)`.
- Show a pixelated arm rooted at `(0, 0)`, run one visible test case, animate the arm to the submitted function's returned `(x, y)`, and show the correct solution so the applicant can compare.
- On submission, animate the arm/debug view and show whether all 100 hidden test cases passed. Keep hidden cases and expected answers private to the applicant.

**P.S. 2 — Drone Farm**

- Reference gameplay: [The Farmer Was Replaced](https://store.steampowered.com/app/2060160/The_Farmer_Was_Replaced/).
- Recreate the requested gameplay mechanisms closely, except for the tree element specified in the brief. Build ten pixelated levels with increasing difficulty, smooth animation, and an Earth-land background.
- Select applicants based on the number of levels solved.

### Mars: Mechanical and Design

**P.S. 1 — Three-Roller Launcher**

- Provide the problem PDF for download. Show a pixelated animation of three rollers rotating in a vertical plane and a basketball passing through the center and being launched.
- Applicants calculate the launch speed `v` and angular speed `ω`, then submit a solution PDF (including a scan if needed) and a short explanation of their reasoning.

**P.S. 2 — CAD Design**

- Show an isometric view of the reference CAD model and an option to download the problem PDF beside it.
- Accept only a ZIP file of part designs or an F3Z file of the completed assembly. Reject other formats.

### Neptune: Electrical and Electronics

**P.S. 1 — Tinkercad PDB**

- Provide the problem PDF for download. Applicants design a Tinkercad breadboard simulation for a power-distribution board with 22.2 V input and 1 V, 3.3 V, 5 V, and 11.1 V outputs.
- Collect a screen-recorded video, a Tinkercad link, and a short explanation. Clarify any additional circuit requirement from the final problem PDF before defining grading criteria.

**P.S. 2 — Filter Blocks**

- Build a five-level drag-and-drop puzzle. Applicants connect filter blocks such as low-pass and high-pass filters with wires to transform noisy or differently scaled input signals into the target signal.
- Levels 1–2 are easy; levels 3–4 are medium; level 5 is the capstone. Show the signal result as the circuit changes.

## Roadmap

1. Research and select the stack and architecture before coding; record the choice and rationale.
2. Build the active first milestone: the pixel-art 3D login/signup-to-planet-hub shell and problem-choice surfaces.
3. Implement secure applicant authentication, profile persistence, and submission storage.
4. Implement the Simulation/Coding problems: Forward Kinematics and Drone Farm.
5. Implement the Mechanical/Design problems: Three-Roller Launcher and CAD Design.
6. Implement the Electrical/Electronics problems: Tinkercad PDB and Filter Blocks.
7. Integrate, review, and harden the complete portal against the product, security, accessibility, responsive, and performance requirements.
