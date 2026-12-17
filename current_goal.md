# Current Goal — Direct Planet Hub and Six Recruitment Challenges

**Status:** In progress. The public deployment currently shows the previous preview while this revision is verified.

## Applicant flow

- Show the supplied Robotics Club logo on the applicant entry. Keep log in, sign up, a synthetic test account, and a credential-free demo. Keep real applications closed in the review deployment while operational Auth and recruitment opening are pending.
- Open the three-planet hub directly after login or demo entry. Use high-resolution pixel textures on rotating 3D planets that respond to hover and keyboard focus. Selecting a planet plays a short zoom straight into its panorama. Reduced motion uses an immediate transition. The prior wormhole, atmosphere flight, landing, and transition-video work is superseded.
- Use the supplied Earth panorama exactly. Make an original dusty, rocky Mars vista and a watery Neptune vista without hard composition seams. Place two named, keyboard accessible challenge points per planet. Maintain back navigation and restore focus.

## Challenges

- **Earth / Forward Kinematics:** Articulated 3D arm, a visible result at `(3, 4)`, and a 100-case server-side grader over bounded arithmetic expressions. Keep hidden inputs private. Use green Earth accents and distinct pixel frames around the scene, result, and editor.
- **Earth / Drone Farm:** Original Blender drone with a hat, crops, shadows, and a tiled green field inspired by the Steam reference. Ten beginner-solvable levels; reveal command examples as they are introduced. Use a bounded subset of Python syntax such as `drone.right()`, `if`/`else`, and `for … in range(...)`. Provide visual command examples and short videos. Keep guide text concise.
- **Mars / Three-Roller Launcher:** Basketball visualization, draft PDF, speed answers, solution PDF, and short explanation. Use Mars colors and separate the visualization from the submission controls.
- **Mars / CAD Design:** Isometric fixture, draft PDF, and separate ZIP and F3Z inputs with client validation. Use Mars colors. Draft assets remain visible as such.
- **Neptune / Tinkercad PDB:** Breadboard and selectable rail preview, draft PDF, Tinkercad link, video, and short explanation. Use Neptune colors.
- **Neptune / Filter Blocks:** Five levels with input, target, and current output traces. Use clearly framed draggable blocks and a keyboard alternative. Use Neptune colors and display progression.

## Work and verification

- Use the existing Next.js App Router, React, React Three Fiber, Three.js, and AMR Supabase setup. Keep demo work local to the browser and private applicant data behind the existing closed gates.
- Project role assignments for this milestone are Astra for Drone Farm, Sol for both planet views, the arm, and Filter Blocks, and Luna for the two Mars challenges and Tinkercad PDB. Use medium effort and run Sol retries one at a time. Agents may use Blender and available MCP tools to create original assets. Use installed frontend design and 3D motion guidance when the requested UI/UX Max skill is unavailable.
- Verify with Playwright on desktop and mobile. Check direct hub entry, each planet zoom and surface, all six challenges, representative puzzle and form interactions, reduced motion, keyboard and no-WebGL paths, and console errors. Run independent review and debugging, then deploy the verified demo and record the live URL in `progress.md`.
