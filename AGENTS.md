# Project Instructions for Agents

This file governs every coding, research, design, review, and debugging task in this repository.

## Required reading and task priority

At the start of every task, read these files in this order:

1. `current_goal.md` — the active milestone and its acceptance criteria.
2. `goal.md` — the full product brief and roadmap.
3. `progress.md` — completed work, evidence, and current blockers.

Work on the active goal first. Do not silently replace it with optional improvements or skip ahead to later milestones. If the user explicitly redirects the work, follow the latest user instruction and update the active goal and progress record to match. If the goal is blocked by a decision or missing source material, identify the blocker and ask only for what cannot be discovered from the repository or installed tools.

## Keep context small

- Read only the three project documents above at startup. Start code inspection once you have a concrete task that requires it.
- Use targeted file and symbol searches in the relevant directories. Open the smallest useful sections of the files involved, including nearby callers, configuration, or tests when needed to make a correct change.
- Skip whole-repository reads, broad directory dumps, generated output, and dependency files unless the assigned task specifically requires them. Reuse context you already have and use `progress.md` to pick up where prior work left off.

## Model responsibilities

Use the requested model for each role when Codex makes that model available:

| Role | Preferred model | Responsibility |
| --- | --- | --- |
| General coding | GPT-6.2 Sol | Repetitive implementation, non-UI application logic, APIs, data handling, integrations, and release tasks. |
| Design, assets, and frontend | GPT-6.3 Astra, medium effort | All frontend implementation, visual direction, pixel and 3D assets, animation, transitions, and UI fixes. |
| Research | GPT-6 Luna | Compare technical options, consult current documentation, and record decisions before dependent coding begins. |
| Review and debugging | GPT-6 Luna | Independently inspect changes, find root causes, and verify fixes against the active goal. |

These preferences persist in this file for future chats in this project. Codex selects the active chat model. When delegation is available and authorized, request the preferred model explicitly for the assigned role if the runtime supports that model. Record the model actually used for each role in `progress.md`, including any fallback or unconfirmed model.

## Work and progress rules

- Implement one coherent deliverable at a time and compare it with the active goal's acceptance criteria.
- After each deliverable succeeds and its relevant checks pass, immediately append a dated entry to `progress.md` stating the outcome, changed areas, and verification evidence.
- Never mark unfinished or unverified work complete. Keep current work and blockers clearly labeled; do not erase or rewrite earlier progress entries.
- Update `current_goal.md` when a milestone is completed or the user changes priorities. Select the next milestone from `goal.md`, preserve completed history in `progress.md`, and state its acceptance criteria before starting it.
- Use the stack and architecture selected in `current_goal.md`. Do not add a framework or major dependency without recording why it fits the goal.
- Keep applicant personal information private: do not use real applicant data in demos, logs, screenshots, or tests; keep secrets out of source control; and use least-privilege access for stored records and files.
- Keep hidden coding tests and their expected answers server-side. Run submitted code in an appropriately isolated environment, not in a privileged application process.
- For CAD uploads, accept only the formats the active problem statement specifies. Validate type and size on the server as well as in the UI.

## Design, research, and verification

- Deliver finished graphics, UI, and production assets. Use original assets and the user's supplied artwork as requested. Keep draft artwork and placeholders out of completed deliverables. Use Blender, MCP, or other available tools when they improve the result.
- Inspect assets in the actual interface at desktop and mobile sizes. Fix blur, visible seams, poor crops, broken lighting, and inconsistent pixel scale before marking the work complete. Design for clear content hierarchy and well-framed controls.
- For frontend tasks, use the installed `frontend-design` and `frontend-3d-motion` skills. Preserve the brief's pixel-art space identity and real 3D experience; keep forms, text, and controls accessible HTML layered with the scene where appropriate.
- Target smooth motion at 60 FPS and maintain at least 30 FPS on the agreed reference device. Respect reduced-motion preferences and provide a usable fallback when WebGL is unavailable.
- Use Context7 for current documentation on selected libraries and versions. Prefer primary documentation and record consequential technical choices in `current_goal.md` plus `progress.md` before coding depends on them.
- Use Playwright for relevant browser flows, responsive layouts, reduced-motion behavior, and interaction checks. Run the checks required by the active goal and report their actual results.
- Have the review role inspect the implementation against the brief, security-sensitive behavior, accessibility, and the active goal before calling a milestone complete.
