# Animation and visual tooling reference library

This is a curated reference index for future GhostKey work. These repositories were inspected through their public GitHub READMEs; they were **not cloned or vendored into this project**. Do not add every library as a dependency. Choose the smallest tool that solves the actual interaction or visual task.

## Recommended choices for GhostKey

- **Motion** — preferred first choice for React-style or component-driven web motion, gestures, and layout transitions. https://github.com/motiondivision/motion
- **Anime.js** — alternative when a carefully sequenced timeline, SVG animation, or multi-element choreography is needed. Avoid adding it alongside Motion for the same simple effects. https://github.com/juliangarnier/anime
- **Lottie Web** — playback runtime for a designer-authored After Effects/Bodymovin JSON animation. Use only when there is a real animation asset to play; it is not an animation authoring tool. https://github.com/airbnb/lottie-web
- **Two.js** — useful for custom 2D vector artwork and logo/mark explorations across SVG, Canvas, and WebGL renderers. https://github.com/jonobr1/two.js
- **Konva** — use for genuinely interactive canvas tools (select, drag, transform, annotate), not ordinary page decoration. https://github.com/konvajs/konva

## Video, 3D, and specialist tools

- **Motion Canvas** — TypeScript-driven vector/video scenes with a live editor; good for explainers and product trailers. https://github.com/motion-canvas/motion-canvas
- **Remotion Skills** — agent guidance for creating React-based video compositions with Remotion. Check Remotion's current licensing before commercial use; the skills repository itself does not expose a root LICENSE file. https://github.com/remotion-dev/skills
- **Manim Community** — Python animation engine for mathematical or technical explainers; not a web UI dependency. https://github.com/ManimCommunity/manim
- **Blender** — full 3D modeling, animation, and rendering suite; best for separately rendered product/trailer assets rather than lightweight in-page effects. GPL-3.0 for Blender as a whole; review individual file licensing if reusing code. https://github.com/blender/blender
- **Lume** — HTML-oriented interactive 2D/3D experiences; experimental/heavier than needed for most security dashboard interactions. https://github.com/lume/lume

## Small utilities and legacy alternatives

- **Shifty** — low-level TypeScript tween engine for custom interpolation; usually unnecessary if Motion or Anime.js already covers the job. https://github.com/jeremyckahn/shifty
- **Ola** — small smooth-value interpolation utility. The supplied repository URL could not be fetched during this review; verify its current availability and license before use. https://github.com/franciscop/ola
- **TweenJS** — chained tween/timeline API; keep as a reference or for an existing CreateJS project, not a default new dependency. https://github.com/CreateJS/TweenJS
- **gifenc** — low-level JavaScript GIF encoding from image frames; only needed if GhostKey must generate GIFs in-browser or in a Node tool. Its README describes it as experimental. https://github.com/mattdesl/gifenc
- **affectUI** — React component collection for agent-facing interfaces (tool calls, approvals, traces, etc.); useful only if GhostKey grows a genuine agent activity UI. Some showcased components are Pro, so distinguish free repository items from paid offerings. https://github.com/flohoeller/affectui

## Selection and implementation rules

1. Keep GhostKey's existing brand language and layout. These libraries are implementation tools, not visual direction.
2. Prefer restrained, purposeful motion: clear state changes, short transitions, and meaningful feedback. No decorative motion that competes with scan results.
3. Respect `prefers-reduced-motion`, keyboard access, focus visibility, and mobile performance.
4. Animate transforms and opacity where practical; avoid continuous expensive effects, excessive particles, and unnecessary WebGL.
5. Do not imply security verification through animation. Risk status, confidence, source, and unknown data must remain explicit and text-readable.
6. Before adding a dependency, check the current project architecture, package manager, license, maintenance status, bundle impact, and whether native CSS/SVG is enough.
7. Do not copy third-party code or assets into GhostKey without checking the exact file's license and attribution requirements.

## Review status

- Public repository READMEs were fetched for the listed resources except Ola, which returned 404 for both `main` and `master` during this check.
- Repository archives were not downloaded; no third-party source code has been added.
- This file is a usage guide, not a claim that any package is installed or that every upstream license has been audited.
