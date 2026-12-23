# Old wood, railway lines and overgrown places

For photos with one strong vanishing point and a lot of nature: a country station, a farm lane, a shrine path, a mountain village. Start from `scenes/rural-station.json`. The script that wrote it, `scenes/rural-station.make.py`, shows every step from photo pixel to metre.

## Measure first

1. Find the vanishing point of the rails, path or eaves. Put it in `axis` as [x, y]. Its row is the horizon.
2. Get the eye height from a known size. Rails are 1.067 m apart in Japan and 1.435 m in most other countries. A door is about 2 m.
3. From then on, work in metres: `[X, Y, D]` = right of the vanishing line, up, away. A wall that runs with the track keeps one X from end to end, and that makes the perspective right by itself.
4. Draw a cut through the land in `terrain.profile`: field, platform, kerb, track bed, bank. Steps go in `terrain.drop`. Land that climbs with distance goes in `terrain.rise`: [[D, height], ...]. A stream or path that swings sideways goes in `terrain.bend`: [[D, metres], ...]. A `null` in `terrain.colors` leaves a strip open for water.

## Building parts

| type | Use | Main fields |
|---|---|---|
| `beams` | Posts, rafters, rails, table legs, many in one entry | `list` of [X,Y,D, X,Y,D, width, height], `color` |
| `sheet` | Boarded wall, gable, soffit, floor | `poly` in metres, `board` width, `upright`, `along` |
| `sash` | Old window with bars | `poly`, `cols`, `rows`, `frame`, `sky`/`mid`/`deep`, `spill` for night |
| `tiles` | A line of round roof tiles | `a`, `b`, `n`, `r`, `colors` |
| `flags` | Stone slabs, kerb stones, steps | `from`, `to` as [left, right, D], `length`, `across`, `thick`, `colors` |
| `track` | Rails on worn sleepers | `X`, `gauge`, `to` |

An old roof needs all of its parts: tiles on the edge, two or three stacked pale barge boards, a dark underside, rafters, a beam, and braces down to the posts. Close the far end of the hall too, or sky shows through under the eave.

## Plants

| type | Use | Main fields |
|---|---|---|
| `bank` | Shrubs, vines, hedges, far trees, moss on a roof | `mass` of [x, y, half width, half height], `leaf`, `size`, `tones`, `hang` for vines, `stems`, `flowers`, `shade` |
| `meadow` | Real blades on the land | `points` outline, `count`, `height`, `arch`, `dry`, `flowers` |
| `mountain` | Wooded slope made of thousands of crowns | `ridge`, `lights`, `tones`, `mist`, `foot`, `crown` |

- Leaf `spray` (in `trees` and `bank`) is bamboo: six thin blades from one point.
- `sculpt` in `sky.clouds` builds one giant cumulus from `lobes` [x, y, radius, forward], read from the photo.

### By day

`plantsDay.ts` paints these three types under `clear-day`, `golden-hour` and `overcast`. `plants.ts` paints them at dusk and night. Extra fields:

| Field | On | Meaning |
|---|---|---|
| `pocket` | `bank`, `trees` | Depth of the dark holes. Default .46 for `bank`, .32 for trees |
| `veils` | `mountain` | Mist bands, as shares of the height from the ridge down |
| `air` | `mountain` | How much haze lies over all of it |
| `soft` | `mountain` | Softness of the outline in pixels |
| `dry` | `meadow` | Share of straw. Held between .15 and .20 |
| `when: "day"` | any build | Leaves the part out at dusk and night |

Add new `when: "day"` parts at the end of `builds`. Each part's random seed comes from its place in the list, so an insertion in the middle redraws every later plant at night too.

`nature.ts` holds the colour rules: `natural` turns neon green to olive, `aerial` fades a colour with metres, `weathered` turns wood and stone to taupe.

## What went wrong, and the fix

- **The day looked like a video game.** Every green had the same hue at full strength, and everything was equally sharp. Fix the colour in the painter and the softness in the last pass. Lowering saturation for the whole picture only makes it grey.
- **Olive turned minty.** Mixing blue haze into a nearby leaf makes it mint. Haze is for distance. Near leaves move toward yellow-olive.
- **The crown turned black.** Pockets were cut from a tone that was already dark. Lift the middle first, then cut.
- **The mountain vanished.** Haze, mist and blur together left a flat blue shape. Keep two or three clear planes of sun on the slope.
- **Straw took over.** A share of 17% of blades read as half the field, because seed heads stand on top. Put heads on one stalk in six and give straw a darker foot.
- **Bushes floated.** A shadow only behind the bush is hidden by the bush. Push it toward the camera so it shows on the stone.
- **Red flowers turned pale.** The rule for white flowers was used on all of them. Only pale flowers get cool shade.
- **Golden hour burnt out the station.** Windows had a brightness made for night. By day a lit window is a warm pane, not a lamp.

- **The tree looked like fur.** One narrow leaf drawn at one angle gives fur. Leaves grow in sprays, and dark gaps between the clumps matter as much as the lit tips.
- **The mountain looked like a curtain.** Shading from noise, or from ridge lines running down, makes vertical folds. Read ten to twenty patches of sun and shade from the photo and list them in `lights`. The big shapes then match, and noise only frays their edges.
- **The cloud burnt out.** Light the blurred big form first, then the medium, then the small billows. Keep pure white for the last fifth, and let the middle blue carry most of the mass.
- **The meadow was flat yellow.** Blades need dark feet, patches of deeper green and only a few dry ones. Four darker tones beat one bright one.
- **Flowers looked like dots on cloth.** Use a tenth of what seems right.
- **Low plants vanished into the ground.** Leave out `depth` and place a plant by its foot on the land. Do this only when the foot is clearly below the horizon. Near the horizon a pixel is many metres, so write the depth yourself.
- **The front wall went blue-black.** Shade on old wood should be a warm grey-violet, not the cobalt used for city roads. Set `sun.shade` for the material that fills the picture.
- **The sun could not get under the eave.** In the photo the side wall and post were lit from the waist down. That gives the sun height: here 33 degrees. Match where light stops on a wall before touching any colour.
- **Bare strips beside rails and between slabs** give a model railway look. Every seam between two materials gets its own low grass or moss.
- **Night kept a daytime cloud.** Every sky colour a scene sets must be dropped when another light is chosen. The middle tone was forgotten.

## Check

- [ ] Rails, eave, kerb, path and pole tops all run to the same point
- [ ] The light stops at the same height on walls and posts as in the photo
- [ ] Every sign can be read, with no vine or brace over a letter
- [ ] No sky through walls, and no plant standing in the air
- [ ] Grass, vines, tree, wires and cloud all move, each at its own speed
- [ ] Day: `python scripts/leaf_check.py out.png tree=x,y,w,h` says 35 to 45% dark and almost no neon green
- [ ] Night: windows and lantern lit, and the wood near them warm
