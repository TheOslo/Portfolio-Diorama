# Island art build

Open [Island.blend](Island.blend) in Blender 4.5 LTS. The active camera faces the entry. Collections separate the shell, garden, rooms, terraces and fittings. The browser uses the exported files in `public/models`. A normal Vite build needs only those files and the web dependencies.

## Rebuild

Use Node 24, the installed npm dependencies and Blender 4.5 LTS. Run `npm run art` from the repository root. If Blender is outside PATH, set the `BLENDER` environment variable to the full path of its executable first.

The build **replaces Island.blend and the web assets**. Save hand edits to a separate blend file before rebuilding. Make durable layout changes in `src/world.ts`, `src/garden.ts` and `src/furniture.ts`. Model shaping and fixtures live in `island.py` and `details.py`. Dimensions are metres, with positive X east and positive browser Z south. The Blender conversion maps this to negative Y south and Z up.

1. The Node script serialises the same layout used to locate walkable boundaries. Blender builds the meshes, sets metric UVs along the grain and samples ambient occlusion against the opaque geometry.
2. The kitchen chart packer in `kitchen.py` reserves the second UV set for fixed receivers. Leave the first set active for material textures. Cycles renders two HDR panoramas for reflection lighting. The saved scene contains both probes, the west camera, daylight and interior fixtures.
3. Blender exports the mesh. gltfpack merges by material and applies Meshopt compression. Preserve floating-point UVs because physical texture scale is applied after loading.
4. A second Blender process opens the saved scene, renders the 16 m square indirect lighting map and exits without changing the source file. Live sunlight is excluded from this bake. Rerun the bake when fixed furnishings or openings move.
5. `kitchen_bake.py` opens the saved scene in a fresh process and renders `kitchen.hdr` for local reflections. It bakes the sky, garden, pendant and worktop fill with the sun hidden, then adds indirect light with the sun on. The 1024 × 1024 `kitchen.jpg` stores linear diffuse lighting divided by three. Keep it in linear space and preserve glTF UV orientation. The live sun supplies direct shadows. Use the default 192 samples for review. Set `KITCHEN_SAMPLES` for faster draft bakes. Rebuild the model and maps together when changing the chart layout.
6. Run `npm test` and `npm run test:browser`. Review the images in `test-results` for seams, misplaced shadows and colour shifts. Browser tests use Edge by default. For repeatable kitchen comparisons, start `npm run dev` and run `node tests/kitchen.mjs review` in another terminal. Set `TEST_URL` if Vite is outside `http://127.0.0.1:5173`. Use a new label for each revision. The script saves matching views, checks a pixel-identical inspection return and reports frame intervals for a short pan.

The web renderer adds surface grain, mapped corrugations, skirting, the studio slats, the lounge rug border, clearcoat, fabric sheen, glazing and both light maps in `src/finishes.ts`. Cycles previews and the browser use different shading pipelines. Judge the final appearance in the walkthrough.
