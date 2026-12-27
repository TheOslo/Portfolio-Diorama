# Container house portfolio

**Living project plan · v0.11 · 27 December 2026**

**Current phase** — Kitchen and dining lighting review. The first room now has baked daylight across the walls, ceiling, cabinets, table and chairs. Portfolio content remains deferred.

**Next build** — Review the kitchen from the entrance, table and worktop before extending the lighting treatment to another room. Check sustained performance on the intended phone. Keep portfolio content and public release on hold.

This is a personal, playful portfolio. The visitor should feel as though they have stepped into a miniature world they first saw from above. They decide where to go and what to inspect.

## 1. What the visitor experiences

| Moment | What happens | Who moves the camera |
| --- | --- | --- |
| Arrival | The full island sits beside the introduction on wide screens and below it on phones. Drag sideways for full 360° rotation at a fixed elevation. Left and right arrow keys also rotate the island. Home resets the view. | The visitor controls the overview angle. |
| Approach | “Click to explore” or “Tap to explore” starts one uninterrupted move to the west walkway. The introduction fades as the house fills the screen. | GSAP drives the approach. |
| Walkway | The camera comes to rest outside at eye height. Several stones and the already-open doorway remain visible. | The camera waits for the visitor to start mouse look. |
| Exploration | Walk through the entrance or turn around. The kitchen is left, the lounge right and the bedroom and workstation ahead. | The visitor uses the mouse and WASD or arrows. |
| Inspection | A visible prompt identifies an approved object. Selecting it brings the camera closer. Closing the view restores the same position and direction. | The close-up temporarily takes control. Walking resumes on exit. |

**Storyboard guide.** The new click trigger supersedes the scroll cues in the original document. In Storyboard.docx, use shot 01 as the starting view, 03 as a framing reference during descent and 04 as the endpoint. Shot 02 and the layout key on page 2 are design references. Shots 05–24 show possible views after handoff. The visitor can discover them in any order.

## 2. Locked decisions

### World and mood

- Use React Three Fiber for a single-storey, low-poly 3D diorama. Keep the facets visible and the proportions toy-like at both camera distances.
- Set the scene on a warm, sunny afternoon. Use a solid, clear sky-blue background, near-white sunlight, soft blue fill and natural greens. Keep white surfaces neutral. Use warm materials and small accents for warmth.
- Keep the introduction outside the footprint of the island. Use a placeholder occupational title and a short personal introduction. No portrait. A résumé exists, and the final visual identity remains open.
- Keep the camera journey simple. Omit the butterfly shot, cutaways, automatic indoor tour and opening-door animation.

### Site and floor plan

Use the annotated reference with north at the top and west on the left. The site is square. Preserve grass around both ends of the shortened main wing.

| Area | Fixed placement | Check from the visitor’s view |
| --- | --- | --- |
| West walkway | Stone path to the west wall near the junction of the two containers | Land on the path, facing east. The entrance is always open and passable. |
| Main wing | One container wide, running north to south | There is room to walk past the dining chairs and sofa. |
| North end | Dining table between the entrance and open kitchen. Fridge on the right when facing north. | Turn left from the entrance and see the dining area before the kitchen. |
| South end | Lounge with the sofa facing the TV on the end wall | Turn right from the entrance and walk around the sofa. |
| East wing | Shorter connected container with a bed and the workstation at the outer end | Walk straight ahead indoors, without crossing a deck. |
| Two decks | Timber decks on opposite sides of the bedroom, one north and one south | Walk between the bedroom and garden on either deck using the sloping walkways. |

The layout key governs room positions where illustrated details vary. Furniture sizes, finishes and exact measurements can change during the walk-through.

### Controls and interaction

- Conventional first-person mouse look. WASD and arrow keys walk relative to the viewing direction. The torso, legs and shoes appear when looking down. Hands stay hidden.
- Show prompts for selected portfolio objects. Use close-ups and preserve the visitor’s previous view on return.
- Keep both leaves of the double front door fixed open from the first frame. Give it no interaction prompt, trigger, animation or invisible barrier.
- No sitting, room teleportation or general furniture and appliance controls. Only confirmed portfolio objects get special behaviour.

## 3. Camera implementation

**Fixed outcome** — One click starts an automatic GSAP descent from the rotated overview to the walkway. The visitor takes every step from there.

**Prototype implementation** — The GSAP approach uses a short, normalised portion of easeOutExpo. It takes 2.45 seconds from the default view, 3.15 seconds from a 90° rotation and up to 3.85 seconds at 180°. The camera turns toward the west entrance while high above the island. Below the roofline it stays on the path centreline, facing east. The eye height, lens and direction match the start of walking.

1. **Overview.** Fit every island corner and leave space for the copy. Hold the chosen angle until the visitor activates Explore.
2. **Descent.** Animate position, viewing target and field of view together. Keep the horizon level. Aim along the stepping stones as the roof leaves the frame. Pass shot 03 without a pause. Keep the door fixed open.
3. **Stop.** Finish on a named walkway point outside the doorway. Start the first-person controller at that exact position, orientation and field of view. End GSAP’s control before enabling mouse input.
4. **Walk.** Offer a click to start mouse look. Ignore page-scroll movement while exploring. On Escape or focus loss, clear held keys, release the cursor and offer a way to resume in place.
5. **Inspect.** Pause walking, save the view, focus the object and allow links to be used. On dismissal, restore the saved view. Only one system moves the camera at a time.

**Controls** — Enter starts the descent. End or Skip intro goes directly to the same pose. Reduced motion skips the flight automatically on activation. Wheel input leaves the camera alone. Replay intro restores the opening view.

## 4. Build sequence

Each unchecked step is planned work. Check it off only after its exit test passes.

- [x] **00 · Set the direction.** Record the layout, controls and lighting. Align the illustrated storyboard and decision list with this plan.
- [x] **01 · Start the project.** Proposed baseline is Vite, React, TypeScript, Three.js, React Three Fiber and GSAP. Set up a responsive canvas, a separate text layer and a shared scene configuration. **Exit test:** the development and production builds both show the title and a simple island at phone and desktop widths.
- [x] **02 · Block out the house.** Use simple shapes at a consistent scale. Mark the walkway endpoint, entrance, indoor junction, bedroom openings and both deck limits. Add furniture-sized blocks and basic collision boundaries. **Exit test:** the overhead view matches page 2 and a standing visitor fits through every opening.
- [x] **03 · Build the approach.** Rotate the island, click to explore and land on the walkway. **Exit test:** each initial rotation joins the same route without passing through trees, the roof or door. Resizing, skipping and reduced motion all preserve the walkway pose.
- [x] **04 · Make the island walkable.** Add mouse look, movement, collision, edge protection and a simple first-person body. **Exit test:** walk from the path to the TV, fridge, desk and both decks, then return to the path. No camera jump, wall clipping, stuck keys or blocked threshold.

**First playable milestone** — Review steps 01–04 together. Record the room scale, final landing point, walking speed and any clearance changes here before replacing the simple shapes.

- [x] **05 · Finish the visual pass.** Replace the blocks with faceted models, then add timber, grass, planting and furniture. Compare the daylight at the overview, entrance, kitchen and desk. **Exit test:** whites stay neutral, the sky reads blue and the indoor route stays legible without an amber tint.
- [x] **06 · Test one interaction.** Choose a single object. Implement proximity, focus, a visible prompt, a close-up and return. **Exit test:** a wall blocks the prompt, only one target responds, and closing the view returns the visitor to the same spot and direction.
- [ ] **07 · Add portfolio content.** Confirm mappings below. Keep names, links, descriptions and asset references in one editable content file. Remove unfilled prompts. **Exit test:** verify each approved link, email action and résumé destination. No invented credentials or placeholder links appear in the release.
- [ ] **08 · Test access and performance.** Choose touch controls or a guided mobile route. Add a readable portfolio view for people who skip 3D or cannot load it. Test keyboard, reduced motion, loading, focus recovery, narrow screens and an integrated-graphics device. **Exit test:** record measured loading and frame performance against agreed targets and confirm all core content is reachable.
- [ ] **09 · Review and release.** Prepare a private preview, check a fresh visit and repeat visits, confirm the host and obtain approval before public launch. **Exit test:** run the full route and link checks on the release build, then record the approved URL and known issues.

### Kitchen lighting review · 27 December 2026

- The west sun remains live. Cycles bakes the indirect sunlight, cool window fill, pendant pool and worktop strip into one padded atlas. Crockery, hardware and appliance finishes pick up local reflections. The plate stays view-lit during inspection.
- The six scene assets total 4.11 MB, up from 3.83 MB. The mesh still has 203,586 triangles. The model uses 31 draw calls, up from 26.
- At 1200 × 675 in Edge on Intel Arc 130T, a short kitchen pan measured 16.7 ms median frame intervals before and after. This refresh-limited sample does not measure sustained mobile performance. The plate return matched the original frame pixel for pixel.

### Movement, model budget and inspection · 27 December 2026

- Window jambs and trim share the flat walking boundary of each wall. Cladding, baseboards and the studio slat wall use texture mapping. Door leaves, furniture and windows still block passage.
- The Blender model uses 203,586 triangles, down from 439,054. Its compressed size fell from 4.64 MB to 3.04 MB. Changes include sparser groundcover, fewer secondary trees, lighter shading grids and fewer bevel segments on small parts. Browser pixel ratio is capped at 1.25 for coarse input and 1.5 otherwise. Actual phone frame rates remain unmeasured.
- The lounge has a flat rug with a mapped border and no cast shadow, separate back cushions and a pleated throw with a woven stripe and fringe. The dining chairs have tapered legs and curved backs.
- Walk toward the table from the entrance and look at the near right plate. Click, press E or tap **Inspect plate**. Use **Back to walk**, Escape or E to restore the original camera. The viewing zone stays inside the room. Reduced motion skips the transitions.
- All 11 navigation and interaction tests passed. Edge passed desktop and touch emulation checks in both builds. A separate browser walkthrough verified click and keyboard inspection, with identical frames before and after returning.

### Blender and lighting review · 27 December 2026

- **Design.** The steel shell has pressed ribs and corner fittings. The entry has two open yellow doors with hardware, a slatted soffit and recessed fixtures. The decks have screens on their east edges. Both outward paths to the lawn stay open.
- **Materials.** The current model uses 23 surface materials. The browser adds grain, surface relief, fabric sheen, clear finishes and angle-dependent window reflections. Model dimensions and walking boundaries share the same source.
- **Lighting.** A west sun casts filtered shadows. Blender calculates local occlusion, indoor and outdoor reflection maps and an indirect lighting map for the floor and rugs. Moving fixed furniture or changing large openings requires a new bake. See [the art build notes](art/README.md).
- **Review.** Compare shot 04 at eye level with the open double doors. Check reflections from both sides of the glass, daylight at the table, bed and desk, leg clearance and visibility from both terrace exits. The initial camera path and controls remain unchanged.

- **Verification.** All eight movement and camera tests passed. Development and production browser runs loaded all four art assets and checked the intro, approach, room views and touch controls. A separate keyboard walkthrough crossed both terraces to the garden and returned to the bedroom. Physical phone performance remains unmeasured.

### First visual pass · 27 December 2026

The model uses blue corrugated steel, yellow double doors, a green lawn, faceted planting and pale deck boards. Both decks have seats and low tables outside the garden routes. Inside, the mint fridge, dining pendant, green sofa, orange bedding and teal desk chair help distinguish the rooms. These models are decorative. No portfolio data has been added.

### Greybox playtest · 27 December 2026

- **Scale.** One scene unit equals one metre. The island measures 20 × 20 m. The main wing measures 4.3 × 14.8 m and the east wing measures 6.95 × 4.5 m. Both have 3.25 m ceilings. The north and south decks each extend 3.5 m from the bedroom.
- **Route.** The west opening spans 2.2 m between jamb centres. Pass the dining chairs on the east side and the sofa on the west. The bed sits on the north side of the bedroom, beyond the two aligned 2.14 m deck openings. Visitors can explore the lawn up to the island edge. The north and south edges are open to the lawn. Each 2.1 m wide walkway slopes down 0.14 m over 1.65 m. The east rails remain in place.
- **Approach.** The camera faces east at (−9.12, 1.62, 0), 5.12 m outside the door, with a 70° vertical field of view. Walking speed is 2.7 m/s and collision radius is 0.28 m. The floor, paving and deck thresholds are flush for movement.
- **Controls to test.** Drag horizontally to rotate, then select Explore. Enter starts the approach and a second press after landing starts walking. Use WASD or arrows to move, mouse or I/J/K/L to look, and Escape to pause. Touch uses a movement stick and drag to look. First-person mouse, drag and keyboard look are about 36% slower than in v0.6. Pausing offers replay or resume.
- **Verification.** Development and production builds passed Edge checks at desktop and phone viewport sizes. Automated route tests reached the fridge, TV, workstation and both decks, then returned to the path. The room relationships match the page 2 layout key. Shot 02 is a layout reference only. The automatic descent still goes directly toward shot 03. The entrance has two outward-facing open leaves and faceted stepping stones. Both decks have walkable routes to the lawn and back. No portfolio objects are interactive yet.

## 5. Decisions to make as we build

| Decide by | Question | Current proposal |
| --- | --- | --- |
| Blockout | How large are the rooms and where does the bed fit? | Bed along one side of the short wing, clear of the deck paths. Test real walking clearance first. |
| Camera prototype | How does the timing feel from different starting angles? | Test the 2.45–3.85 second approach and the 5.12 m stopping distance on desktop and touch devices. |
| First playtest | How far can the visitor explore outdoors? | Keep both decks and the walkway accessible. Test the lawn boundary. |
| Visual pass | Which finishes and plants become permanent? | Deep blue steel, pale wood, yellow double doors, bright greens and restrained orange accents. |
| Interaction prototype | Which object goes first and what are the controls? | The near right plate is in the prototype. Review click, tap, E and Escape before extending the interaction. |
| Content pass | What does each object reveal? | Plates for project previews and live demos, framed logos for profiles, wall displays for experience and certificates, fridge for skills, phone for contact and monitor for the résumé. These are candidates. |
| Testing | What are the target devices, performance budget, sound and mobile experience? | Choose after measuring the first playable version. Keep sound optional. |

## 6. How to maintain this plan

Use this document as the working record. At each review, update the affected section, check completed steps, name the next task and append one dated entry below. Move confirmed choices out of the open table. Keep list.md as the short decision summary. Revise storyboard frames when a change affects the visible scene or route.

| Date | Revision | Change | Next task |
| --- | --- | --- | --- |
| 26 Dec 2026 | 0.4 | Confirmed the direct GSAP approach, permanently open entrance and sunny sky-blue afternoon. Updated the 24-shot storyboard. | Set up the scene and build the walkable blockout. |
| 27 Dec 2026 | 0.5 | Built and tested the local walkable greybox, camera handoff and route. | Compare with the storyboard and test room scale and scrolling on hardware. |
| 27 Dec 2026 | 0.6 | Reviewed the final storyboard and added a rotatable overview, click-triggered descent and single open door. | Playtest timing and clearances, then begin the exterior visual pass. |
| 27 Dec 2026 | 0.7 | Added exponential easing, overhead rotation, open double doors, garden walkways, a torso and slower look controls. | Playtest the new camera settings and both garden paths before the visual pass. |
| 27 Dec 2026 | 0.8 | Locked overview elevation, slowed alignment from rotated angles and completed the first visual pass. | Test a single inspection and return at the dining table. |
| 27 Dec 2026 | 0.9 | Rebuilt the island in Blender, added surface-specific finishes and baked daylight, and preserved the walkable plan. | Review the design and architecture before starting portfolio work. |
| 27 Dec 2026 | 0.10 | Flattened wall details and collision boundaries, shortened the approach, reduced mesh density, refined furnishings and tested a plate close-up. | Review camera feel and hardware performance before adding content. |
| 27 Dec 2026 | 0.11 | Baked the kitchen and dining light, tuned local reflections and checked matching views and inspection return. | Review this room before applying the lighting elsewhere. |
