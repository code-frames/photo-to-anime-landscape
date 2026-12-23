---
name: photo-to-anime-landscape
description: Rebuild any photograph as an original anime background made entirely in code, as a still or a moving shot. Use for cities, streets, crossings, skyscrapers, towns, rooftops, landscapes, forests, lakes, or when asked to turn a photo into an anime scene, split it into foreground, midground and background, add parallax, or animate its trees, crowds, traffic, screens and clouds. Includes classic painted town panoramas and tree sprites.
---

# Photo to anime scene (version 3)

**No two photos get the same settings.** The rules below say what must be true of every picture. The numbers come from the photo: its kind of place, its light, and what each building is made of. Copying the Shibuya values into another photo is a mistake, even for another city.

The photo is read by eye. No pixel of it enters the scene: no filter, no tracing, no sampling, no texture. If someone asks for a filter effect, say this skill rebuilds the place instead.

## Subject scope and people policy (environment first)

This skill builds clean, theatrical anime **environment plates**: nature, architecture, streets, skies, water and moving props. It is not a character drawing or character animation engine.

1. **People in the foreground or middle: leave them out, and build what is behind them.** This covers anyone taller than about 5% of the frame height. Remove them in your head, then build the barrier, pavement, markings, fence, bench, plants or track they were hiding. The result is a clean, empty plate, ready for a character to be placed on top later. Never code a close human outline, clothes, hair or face, in Canvas 2D or in Three.js.
2. **Far crowds: optional, in wide high views only.** They are moving texture that gives scale. Aim for under 30 px tall. Use the drawn crowd in `crowdSprites.ts`. Set `"crowds": false` in the scene file to get the same place empty.
3. **All motion and detail goes into the place itself.** Signal lamps, grass and weeds, vines, clouds, water glints, far vehicles, sagging wires, light spill, and a very small camera drift. Every shot needs at least three of these.

Write in `plan.removed` who was left out and what was built in their place. Between 30 px and 5% of the frame, leave people out unless the shot is a wide crowd view.

## Before the first render

Check that `node --version` is 22 or newer and that Chrome or Edge is installed. Films also need `ffmpeg`; still pictures do not. If something is missing, say what it is and ask before installing it. Run the commands from this skill folder, and save scene files, pictures and films in the person's own project folder with full paths, never in here. The first frame can take a minute or more, so allow long commands.

If no photo is attached, ask for one. Good photos have one clear subject, something close to the camera and some distance behind it.

## Start here

1. Look at the photo closely, in enlarged pieces. Write the plan: foreground, midground, background, sun direction, what moves, and whether the camera should move. Skip parallax when it adds nothing.
2. Read the place, the light and the material of every wall with [references/PROFILES.md](references/PROFILES.md), and write `profile` in the scene file. Do this before any colour or number.
3. Choose the engine.

| Photo | Read | Start from |
|---|---|---|
| City, street, town, buildings, crowd, traffic | [references/PHOTO.md](references/PHOTO.md) | [scenes/shibuya.json](scenes/shibuya.json) or [scenes/town.json](scenes/town.json) |
| Meadow, valley, mountains, lake, forest | [references/LAYERS.md](references/LAYERS.md) | `blueprints/valley.json`, `valley-autumn.json` or `lake.json` |
| Something neither engine has | Both | Add the missing painter to `engine/photo/world.ts`, rebuild, and log it |

4. Rewrite every value from the photo. Never reuse an example composition, and never reuse an example tree. Each tree is described from the photo.
5. Render a still with the camera switched off, put it next to the photo once, and correct the view, the big shapes and the light. This is the baseline render. Do not chase small differences.
6. **Run the anime quality check, two passes at most.** Read [references/CRITIC.md](references/CRITIC.md). `max_iterations = 2`: one baseline render and one fix pass, then stop and deliver whatever the result. Grade anime quality, not photo accuracy: never flag missing small building parts or objects that differ from the photo. Five yes/no checks only: (a) clear foreground, midground and background haze, (b) cool, directional shadows, (c) weathered, painterly surfaces, (d) clean sky and water without seams, (e) no people close to the camera. If all five are yes, stop at once.
   If the person asks for a critic, or is not happy and cannot say why, use the prompt in [references/BLIND_CRITIC.md](references/BLIND_CRITIC.md): a fresh agent that sees only the pictures, one fix pass, then stop.
7. **Keep the painted finish on.** It gathers detail into masses, colours the shade, and adds air and glow. Read [references/PAINTED.md](references/PAINTED.md) when a picture still looks like a 3D render.
8. **Compare colour with the photo, then check the glow.** Match the hue first, stay a little less saturated than the photo, and keep the glow under the limits in [references/PAINTED.md](references/PAINTED.md). A washed-out picture is a failed picture.
9. Render a short draft film, check first, middle and last frame, then render the final.

```sh
node render.mjs still.png "width=1080&off=camera" my.json
node film.mjs draft.mp4 "width=540" my.json 6 15
node film.mjs final.mp4 "width=1080" my.json
```

For eye-level photos with signs or poles a few metres away, read [references/CLOSEUP.md](references/CLOSEUP.md) and start from `scenes/seaside-crossing.json`.

For sea, cliffs, bare mountains, waterfalls, snow, lanterns, flags, windmills, canals or old plaster walls, read [references/SCENERY.md](references/SCENERY.md) and start from the closest maker in `scenes/make/`.

For old wooden buildings, railway lines, paths, tall grass, vines, wooded mountains or towering cloud, read [references/RURAL.md](references/RURAL.md) and start from `scenes/rural-station.json`.

For a wide film from a tall photo, use `view` in the scene file, explained at the end of [references/PHOTO.md](references/PHOTO.md).

For a school rooftop at sunset or a wide town view that moves, use the eight finished scenes `scenes/rooftop_*.json` and `scenes/town_*.json`. They are listed in [references/PAINTED.md](references/PAINTED.md).

Use invented names on signs. When you improve the skill itself, run `npm run build` and `npm test`, and add the change to [CHANGELOG.md](CHANGELOG.md) in the same turn.

## 3D Anime Urban Rules (Anti-Roblox / Anti-CG)

These apply to every scene with buildings, streets or vehicles. The photo engine already does all six, so the job is to feed it the right values, never to switch them off, and to pass the audit. How strong each one is depends on the profile: an overcast street has weak shadows on purpose, and a new glass tower has almost no dirt. If you add a new kind of object, it must follow them too. Reasons, settings and the ready prompt are in [references/URBAN.md](references/URBAN.md).

1. **Cel light and shadow drama.**
   - Every solid surface uses `paint()` from `engine/photo/util.ts`. It is `paintMat` for photo scenes: a hard 2 to 3 step ramp that picks between a warm `sun.lit` and a cool cobalt `sun.shade`. Shade is never grey or black. Never use a bare Three.js material on something solid.
   - Match the photo's big shadow shapes first. Tall things in frame cast their own. For things out of frame, trace the shadow outline in `shade`.
   - Ground in shade has its own, deeper colour (`sun.ground`). On a clear day it is a cool cobalt. Go too far and it turns royal blue and looks fake.
   - Give extra warm sun (`flare`) only to the few buildings that face the sun in the photo.
   - Shadow map: 4096 px is the minimum. The engine uses 8192. Do not lower it.
2. **Ink pass from depth and normals.**
   - Lines about 1 px wide in the final image, deep indigo `#242a46`, never pure black.
   - On buildings, frames, poles and vehicles. Not on leaves, people or sky (put those on the `SOFT` layer).
   - Lines fade with distance (`look.inkFade`), so the far skyline stays soft.
3. **No plain colour on anything larger than 1 m.**
   - Road: grain, tyre lanes, sealed joints, cracks, patches, manholes, gutter dirt (`ground.wear`). Paint is chipped and worn from its edges inward.
   - Cracks belong on asphalt only, never on paving stones.
   - Glass: recessed dark bays, mullions, one sky reflection across the whole tower, slanted glare, a few warm rooms.
   - Walls age by material: rain runs on concrete, soot on brick, rust on metal, damp on plaster. Window panes stay clean. Never put the same dirt on every wall.
   - Billboards: a dark metal frame that stands proud, glare, grime. Screens get lamp rows and glow.
4. **No bare cubes.**
   - Vehicles: tapered cabin, raked windshield, wheel arches, lamps, mirrors, and a dark patch on the road below.
   - Roofs: parapet, rails, air conditioners, tanks, aerials. Streets: fences, lamp posts, signal arms.
   - A dark contact band where every wall and kerb meets the ground, and under every person.
   - People are drawings, never capsules or boxes. They stand and walk in small groups, step in time with the ground they cover, and throw their own outline as a shadow. See [references/CROWD.md](references/CROWD.md).
5. **Air and finish.**
   - Cyan haze separates the crossing, the towers and the skyline.
   - Edge-keeping brush pass, paper texture, tight bloom plus wide bloom, lifted cool darks, light grain, a trace of colour fringe at the frame edge. All subtle.
   - A white wall or white sign in the sun must not bloom. If it does, raise `bloom.threshold` to about 1.0.
6. **Audit the finished PNG at 100% zoom.** Reject and fix if you see any of these:
   - [ ] Smooth plastic asphalt, or razor-sharp new crossing paint
   - [ ] Boxy vehicles with no windshield or no shadow below
   - [ ] People who look like pegs, slide on their feet, or walk through a car or hedge
   - [ ] Any person taller than 5% of the frame, or a hole or smear where one was removed
   - [ ] A lamp, window or lantern that glows at night while the metal, wall and ground beside it stay blue
   - [ ] Leaves that read as fur, a mountain that reads as a curtain, or flowers spread like dots on cloth
   - [ ] A flat billboard with no frame or glow, or a frame that cuts through its neighbour
   - [ ] A building that meets the pavement with no dark contact shadow
   - [ ] Midground buildings without drafted edges
   - [ ] On a sunny day: weak sunlight, with little difference between lit and shaded road
   - [ ] A concrete, brick, plaster or metal wall that reads as one flat fill, or dirt that reads as stamps
   - [ ] A round tower that looks like a box (`cylinders` use soft shading and `rings`)
   - [ ] Light that does not fit the hour: sun glare at night, bright trees at dusk, dark signs at night
   - [ ] A tower face burnt to plain white
   - [ ] Shade that looks purple or milky, so white stripes no longer stand out from the road
   - [ ] Tyre lanes or cracks that read as scribbles
   - [ ] A visible end to the road dirt, or streaks in the sky
   - [ ] A layout, camera or cloud type that no longer matches the photo
   - [ ] A foreground arch, eave or undergrowth that went pale grey
   - [ ] Pavers, bricks or blocks that read as a multicoloured checkerboard
   - [ ] A wet road that reflects like glass, with no grain, smear or dry patch

## Painted-surface rules (Anti-vector)

These hold for every new scene.

1. **Keep dark foreground framing dark.** An archway, a deep eave or forest undergrowth close to the camera is a rich, cool, dark shape (indigo-charcoal, about 10-25% brightness). Never wash it out to pale grey. The dark frame is what makes the sunlit middle glow. Give an arch real thickness with `soffit`.
2. **No checkered tile grids.** Pavers, bricks and arch blocks stay in one tight, low-contrast colour family. Use `band` near .2 to .35 on walls and `wash: 1` on `flags`, with colours only a few percent apart. Dirt washes, dark mortar and weather streaks must cross the joints and tie the blocks together.
3. **Rough wet asphalt, never mirror glass.** Use `water` with `wet: 2`. Stone grain breaks the reflection, lights smear downward, tyre lanes (`lanes`) change the roughness, and dark patches near the kerb (`dry`) reflect nothing.

## Daylight nature and softness rules

These apply to every outdoor scene lit by `clear-day`, `golden-hour` or `overcast`. The engine turns them on by itself. Dusk and night keep their own painters, so a change here must leave a night render pixel-identical.

1. **Far mountains lose colour with distance.**
   - Slate-teal or dusty blue-green. Never chartreuse or lime.
   - Broad, soft slope planes. No speckle, no single tree crowns.
   - Two or three bands of valley mist, and a lower ridge in front of the back peak when the photo has one.
   - The outline is about 1 px soft, and has no ink line.
2. **Trees, shrubs and vines are sculpted masses.**
   - Olive and sage in the middle, blue-black inside, warm yellow-green only on the top edge facing the sun.
   - 35 to 45% of each crown is deep shadow. Measure it with `scripts/leaf_check.py`. Do not judge it by eye.
   - Low plants press a dark contact shadow into the stone below, and their edge creeps along the slab in uneven runners.
   - Flowers grow in a few groups of mixed size. Keep the photo's red and orange accents at full colour.
3. **Wild grass has layers.** Dark undergrowth, then broad curved ribbons, then tall blades, then 15 to 20% dry straw. Blades grow in tufts that lean together, never in combed rows.
4. **The lens is a little soft.**
   - A wide, faint glow over the whole picture, with warm halation on clouds, bright stone and sunlit leaves.
   - Far things lose a little contrast and edge. Signs, poles, tracks and the main building stay crisp.
   - Very light paper and film grain. If you notice the grain first, it is too strong.
   - Old wood and stone lean to dusty taupe, with cooler grey-brown shade.

Audit at 100% zoom, next to the photo:

- [ ] Any neon or lime green in a leaf, a blade or a hill
- [ ] A crown with no dark pockets, or one that is nearly all black
- [ ] A bush that floats on the stone like a pillow
- [ ] Leaves in equal round dots, or flowers spaced evenly
- [ ] Grass that is one colour, combed one way, or more straw than green
- [ ] A mountain with speckle, with a hard outline, or so pale that its slopes are gone
- [ ] A sign, pole or rail that went soft with the background
- [ ] A lit window by day that burns out the wall around it

Fields and reasons are in [references/RURAL.md](references/RURAL.md) and [references/PROFILES.md](references/PROFILES.md).

The rest of this page covers the older still landscapes and classic views.

# Photo to anime landscape

Use this folder as the working directory. Keep the source and all supporting files together. Save each scene JSON and each new PNG in the user's project. Keep the bundled example intact. Use the photograph only for visual judgment of composition, palette and light. Never pass the image into code, sample colors from its pixels, trace edges, embed it, filter it or texture geometry with it.

## Read and plan

1. Inspect the supplied photograph visually. Identify the aspect, horizon, camera pitch, dominant light, large negative spaces, overlapping silhouettes, vegetation types and foreground scale. Separate visible features from guesses. If no reference or scene description is available, request one.
2. Read [the painting guide](references/LOOK.md) and [the example JSON](alpine.json). Produce a complete SCENE_BLUEPRINT as JSON before rendering. Use the interface in [sceneBlueprint.ts](engine/sceneBlueprint.ts). Copy the structure, replacing the example's content. Save a plain object or an object with the single key SCENE_BLUEPRINT. Only the JSON travels to the renderer.
3. Estimate palette colors visually. Include all sky stops and place individual cloud banks. Author a small number of ridge and slope landmarks. Use azimuth and elevation in degrees. Mark absent snow, meadow or water with null and omit absent forest zones or clouds with empty arrays. Never add the example's daisies or peaks to an unrelated landscape.
4. Keep the seed, camera and output size fixed during style comparisons. If the reference needs features outside this renderer, explain that and extend a working copy of the closest existing painter.

## Choose a starting preset

Use `scene=alpine` for the flower meadow or `scene=scene02` for [the reflective lake](blueprints/scene02.json). Keep the presets intact and pass a separate JSON file for new references. A JSON override takes precedence over the selected landscape preset. For custom lighting, tune the two bloom passes in the copied JSON. Keep shaded edges legible beside bright windows, snow and reflective water. Leave cloud banks empty for a clear sky.

Use `scene=scene03` for the [sakura castle](blueprints/scene03.json). Keep the architecture sharp at the focus plane. Place distant grove, canopy, twigs and defocused blossoms on separate layers. Check roof and gallery shadows, tiled ridges, window glow and gaps through the branches at full size. Keep empty sky around the highest finials. Adjust the scene bloom settings individually. If lit plaster merges into sky, raise threshold and lower glow before dimming window light.

## Original anime-background workflow

For a school rooftop, town panorama or tree sprite request, use the classic view selector in the same viewer and CLI. Read [the original painting guide](references/CLASSIC.md). Use the original seeded tree, sky and town painters in engine/classic with the shared foreground and school components. Pick the camera for the story beat, reserve negative space for subjects and compare the same camera with and without glow. The four roof views are west, entrance, east and south. Town views are town-west, town-north, town-east and town-south. The tree view exports transparent PNGs with species indices 0 through 7 and lighting classes 0 through 2. Use view or scene in one request. Keep a custom JSON override for the landscape modes only.

```sh
node render.mjs tree.png "view=tree&species=2&light=1&seed=4&density=0.9"
node render.mjs town.png "view=town-west&width=1280"
node render.mjs roof.png "view=west&width=1280&glow=1"
node render.mjs sakura.png "scene=scene03&width=1280"
```

## Render and review

Run Node 22+ and Chrome or Chromium. Set CHROME to the browser path if needed.

```sh
node render.mjs valley-v1.png "width=960&frame=0" valley.json
node render.mjs valley-v2.png "width=960&frame=0" valley-v2.json
node render.mjs valley-motion.png "width=960&frame=90" valley-v2.json
```

Inspect v1 at thumbnail scale next to the reference, then examine sky edges, rock planes, treetop contact, the ground and flower heads at 100%. Use the guide to identify the most visible defect. Change one related group of parameters, save to a fresh name and render again. Log the setting and observed result. Repeat until the visible issues are resolved or describe the remaining limitation. Check another frame for sliding shadows, detached stems and unstable grain when motion is requested.

For changes to painting math or geometry, follow [README](README.md) and rebuild viewer.html. Preserve the procedural tree painter and folded leaves. Keep camera movement modest. Deliver the selected PNG, its exact JSON and camera settings, any edited sources and a short account of tests and remaining issues.

