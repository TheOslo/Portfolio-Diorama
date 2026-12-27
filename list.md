# Container house portfolio

## Locked decisions

This is a personal creative project. The goal is to give visitors a playful, artistic escape into a miniature world. The storyboard and build sequence are ready for the first prototype. Use [plan.md](plan.md) as the living plan and keep this file as the short record of decisions.

### Identity and introduction

- Use a placeholder occupational title and a short introduction around the opening diorama. Final wording can change.
- Do not use a personal photograph.
- An existing résumé is available. There is no established personal brand to match.

### World and architecture

- Build the 3D experience with React Three Fiber. Author the environment in Blender and match the lighting response to each material.
- Finalise the architecture and visual design before adding portfolio content.
- Show the full one-storey, low-poly diorama from above on the opening screen. Allow a full 360° horizontal rotation at a fixed elevation. Vertical dragging leaves the island still.
- Keep the geometry visibly faceted and the world toy-like, including first-person views.
- Use a warm, sunny afternoon with a clear sky-blue background. Keep sunlight close to white with cool blue shadows and minimal yellow tint.
- Use the annotated container-house reference. The island is square, with a one-storey house made from two connected containers.

### Layout and arrival

Use the top of the marked reference as north and the left edge as west for the storyboard.

- Shorten the main north-south wing. Use a single container across its width. Leave grass visible at both ends.
- Place the main entrance on the west wall at the marked stone path near the junction of the two wings. Keep both leaves of the double front door wide open at all times, without a prompt or trigger. The decks are secondary outdoor spaces.
- Put the kitchen at the north end, with the fridge to the right when facing the counter. The dining table sits between the kitchen and the entry.
- Place the lounge south of the entrance. The sofa faces the TV at the south end.
- Connect a shorter container to the east side of the main container. This is the bedroom and computer setup area. Put the setup at the outer end, as marked.
- Keep a timber deck on each side of the shorter wing, with access from the bedroom to both. Open each deck to the garden with a sloping walkway.

### Camera and controls

- “Click to explore” starts one automatic GSAP move using easeOutExpo from the current overview angle to the west stone walkway. Finish turning above the roof and descend straight along the path. Keep the first-person handoff short. Allow more time to align the camera after rotation. Follow shots 01, 03 and 04. Scrolling leaves the camera still. Stop at eye height outside the open door. The visitor walks inside under their own control. No cutaways or automatic entry.
- Map the corrugations and skirting onto flat walls. The walking boundary stays continuous across decorative trim and window seams.
- Use conventional first-person mouse look. Walk with W/A/S/D or the arrow keys.
- Show the visitor’s torso, legs and shoes when they look down. Keep hands out of view.
- Give interactive objects visible prompts and use camera close-ups for inspection.
- Keep ordinary furniture and appliances decorative for now. No sitting or general object manipulation.
- No room-to-room teleportation.

## Still open

The following ideas are outside the locked decisions. The storyboard illustrates one possible arrangement.

- **Layout and route.** Exact dimensions, bed position, deck opening positions, clearances, and how far visitors may explore the garden.
- **Art direction.** The blue cladding, yellow door colour, plants, furniture styles and deck lighting are visual proposals.
- **Interaction details.** Prompt wording, keys for inspecting and leaving, camera timing, and the first object to inspect.
- **Portfolio content.** Projects, profiles, experience, certificates, skills, contact and résumé placement. The dining table and fridge locations are fixed. Project plates, profile frames, scrolls, skills inside the fridge and a contact telephone remain ideas to revisit.
- **Other choices.** Mobile navigation, accessibility options, sound, performance targets and production schedule.

Record new proposals and the next build step in plan.md. Mirror confirmed decisions here.
