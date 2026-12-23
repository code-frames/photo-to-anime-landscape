# Urban look: settings, reasons and prompt

The rules are in [SKILL.md](../SKILL.md). This page says how to reach them. **The numbers here are Shibuya's: a dense city on a clear day.** For any other photo start from [PROFILES.md](PROFILES.md).

## Settings

| Setting | Use |
|---|---|
| `sun.lit`, `sun.shade`, `sun.gain` | The two light colours. Shibuya uses `#fff2d8` and `#7593b4`. Move `shade` toward blue, away from purple. `gain` 1.0 to 1.15 brightens sunlit areas only |
| `sun.ground` | Colour of shaded ground, deeper than shaded walls. Shibuya uses `#5776b1`, the quiet town `#7a8fbb` |
| `flare` on a building, eighth value of a skyline tower, `sun.spark` | Extra warm sun on the lit side. .2 to .7 on two or three faces. `spark` is its colour |
| `wall.material`, `wall.age`, scene `age` | What the wall is made of and how old it looks |
| `rings` on a cylinder | Photo rows of the joints around a round tower |
| `ground.road` | Colour of the road in shade-free light. Too light and the stripes lose contrast. About `#696f73` for a city |
| `ground.wear` | `tracks` (lines cars follow, in photo pixels), `manholes`, `patches`, `cracks` (a count), `reach` (how far the map goes) |
| `look.ink`, `line`, `inkFade` | Line strength, colour, and the two distances in metres between which lines fade out |
| `look.brush` | 0 to 1. About 0.5. Higher starts to melt small lettering |
| `bloom` | `strength`, `radius`, `threshold` for the tight pass, `glow`, `glowThreshold` for the wide pass |
| `haze` | Cyan such as `#a8d8f4`. Density .0003 to .0005 for a big city |
| `fences`, `poles`, `shade` | Street clutter, and shadows from things out of frame |

`off=weather`, `off=ink`, `off=brush`, `off=bloom` and `off=haze` show what each part adds.

## Notes from the Shibuya overhaul

- **Port, do not import.** `paintMat`, `paintSky` and `cumulus` in the landscape engine need a landscape blueprint and stop with an error in a photo scene. Photo scenes have their own: `paint()`, the brushed `sky()` and `clouds.ts`.
- **Follow the photo's clouds.** The Shibuya photo has thin streaks. Big cumulus would be a different day. Use `puff` clouds only if the photo has them, or very small and faint along the horizon.
- **Keep the sun angle if it already matches.** Read it from the people's shadows. The big diagonal shadow comes from buildings out of frame, so it is shaped with `shade`, not by turning the sun.
- **Contact shadows need two parts:** a soft wide one on the ground (`ground.wear` does this alone) and a hard dark line at the foot of the wall.
- **Lines need their own pass.** Lines from depth alone miss the corner between two walls. Use normals as well. Hide lines where a leaf or a person is in front.
- **Line width follows the output size.** Measure it in final pixels, not in render pixels.
- **Tall frames:** decide on 2x supersampling by the number of pixels, not by the longest side. A 1280 by 2274 picture was losing it.
- **Frames on signs grow outward.** Leave a gap between neighbouring signs, or one frame pokes through the next. On small signs keep the frame thin or it hides the lettering from the side.
- **Tyre lanes stay faint.** If you notice them at first glance, halve them.
- **Do not name a living director or a studio** in prompts, titles or files. Describe the look: theatrical anime, crisp daylight, cobalt shade, drafted lines.

## Prompt for a look overhaul

Use this on a finished layout. Replace the parts in brackets.

> First read the place, light and wall materials of the photo and write `profile`. Do not reuse numbers from another scene.
>
> Keep the exact layout, camera, building footprints and invented brand names of [scene]. Do not rebuild the composition. Check the current render against the 3D Anime Urban Rules in SKILL.md, then overhaul the look until it reads as a theatrical anime city in [the photo's own light].
>
> 1. **Light.** Keep the sun direction read from the photo. Shape the large diagonal shadow with `shade` so its edge matches the photo. Every solid surface uses `paint()`: light and shade colours from the profile, for a clear day warm cream and cool cobalt, deeper on the ground. Extra `flare` only on faces that catch the sun in the photo. Shadow map 4096 or higher. Contact shade under every wall, kerb, vehicle and person.
> 2. **Ink.** Lines from depth and normals, about 1 px, `#242a46`, on near and middle buildings, poles, signs and vehicles. Fade to nothing on the skyline. None on leaves, people or sky.
> 3. **Surfaces.** Worn asphalt with faint tyre lanes along the real driving lines, fine grain, thin cracks, manholes, chipped crossing paint. Recessed window bays, one sky reflection across each glass tower, slanted glare. Each wall ages by its material, and neighbours differ in age. Dark metal frames on all signs, lamp rows and glow on screens only.
> 4. **Vehicles and roofs.** Tapered cabins, raked windshields with cyan reflection, wheel arches, lamps, shadow below. Rails, air conditioners and tanks on the roofs.
> 5. **Air.** Same cloud type as the photo, visible brushwork in the sky, cyan haze on the skyline, two gentle bloom passes, light paper grain.
>
> Render the photo, the old version and the new version at the same size. Look at the new one at 100% zoom, go through the audit list, fix what fails, and render again. Then render a short film and check that nothing flickers. Report what changed, what was adjusted in these instructions and why, and what is still weak.
