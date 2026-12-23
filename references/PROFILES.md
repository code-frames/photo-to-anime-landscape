# Choosing the look from the photo

A scene file starts with three readings. Everything else has a default that follows from them. Any value you write in the scene file wins over a default.

```json
"profile": {"place": "old-street", "light": "overcast", "why": "wooden shops, wet sky, no hard shadows"}
```

`why` is one line about what you saw. If you cannot fill it from the photo, look again.

## 1. Place: how it is built and kept

| `place` | Signs in the photo | Wall age | Roofs | Road paint | Lines |
|---|---|---|---|---|---|
| `dense-city` | Mixed blocks, many signs, crowds | .55 | Full clutter | Worn | Strong, fade far away |
| `business-district` | Glass towers, clean plazas, few signs | .18 | Few units | Nearly new | Lighter |
| `quiet-town` | Houses, low roofs, little traffic | .4 | None | Some wear | Fade by 320 m |
| `old-street` | Wood, brick or stone, narrow lanes | .85 | None | Worn | Strong, soft brush |
| `industrial` | Sheds, tanks, sheet metal, cranes | 1 | Full clutter | Very worn | Strong |
| `seaside-crossing` | Railway crossing, small station, coast road, seen from close by | .35 | None | Worn | Fade by 60 m |
| `rural-station` | Old wooden halt, farm building, overgrown stone, single track | .9 | None | None | Fine, fade by 70 m |
| `landmark` | Castle, temple, museum, station front | .3 | None | Little wear | Fine |

A photo can mix places. Choose the one that fills most of the frame, then set `age` or `roofs` on the buildings that differ. A new tower beside old blocks gets `"age": 0.15` on its `wall`.

## 2. Light: what the hour and the sky do

| `light` | Signs in the photo | Shadows | Shade colour | Bloom | Lamps |
|---|---|---|---|---|---|
| `clear-day` | Crisp shadow edges, blue sky | Hard and dark | Cobalt | Small, on real highlights | Off |
| `golden-hour` | Long shadows, orange sun side | Hard, violet | Violet | Wide and warm | A few |
| `overcast` | No clear shadow edge, grey sky | Very weak | Light grey-blue | Almost none | A few |
| `dusk` | Glow at the horizon, lamps on | Weak | Indigo | Around lamps | Most |
| `night` | Dark sky, windows and signs carry the picture | Hardly any | Deep navy | Around lamps and signs | Most |

Still read the exact sky colours, sun direction and haze from the photo, and write them in the scene. The table is a starting point, not an answer.

To test a set under another light without editing it: `"width=600&light=dusk"` in `render.mjs`. It keeps the sun's direction and replaces its colours, the sky, haze, bloom and lamps. For the final picture put the light in `profile`.

### Softness by day

The three daylight profiles carry `day: 1` and `optics`. The other two carry neither.

| `light` | `halation` | `diffuse` | Feeling |
|---|---|---|---|
| `clear-day` | .26, peach | .16 | Sunlit air |
| `golden-hour` | .26, orange | .14 | Warm edges |
| `overcast` | .07, near white | .12 | Damp and quiet |

Each place also has `soft: [near, far]` in metres. Before `near` everything is crisp, and at `far` contrast is lowest. A city keeps its signs crisp much further out than a country station does. The landscape engine uses the same glow and the same green rule for `"time": "daylight"`. `off=optics` shows a photo scene without this pass.

## 3. Material: what each wall is made of

Set `wall.material` for every building near the camera. `wall.type` is the window pattern. `material` is the surface. They are separate, so a brick office is `"type": "windows", "material": "brick"`.

| `material` | What ages it | Use for |
|---|---|---|
| `concrete` | Cloudy patches, pour lines, long rain runs, a little rust | Offices and flats, 1950s to 1990s |
| `panel` | Dirt in the joints, each panel its own tone | Big blank walls, round towers |
| `tile` | Grout, a few replaced tiles, faint runs | Tiled Japanese and European blocks |
| `plaster` | Faded warm patches, hairline cracks, damp foot | Houses, old town centres |
| `brick` | Uneven bricks, soot under sills, pale salt low down | Warehouses, terraces, schools |
| `wood` | Boards, grain, dark wet foot | Old shops, cabins, temples |
| `stone` | Block joints, crust under ledges, moss | Castles, churches, banks |
| `metal` | Ribs, rust that starts at the seams | Sheds, containers, factories |
| `painted` | Fading, very little grime so colour survives | Shop fronts, kiosks |
| `glass` | A film of dust on frames only. Reflection and glare do the work | Towers, kiosks |

If you leave it out: windows and bands become concrete, tiles become panel, shops become painted, house becomes plaster, curtain and glass become glass. [scenes/materials.json](../scenes/materials.json) shows all ten side by side.

`wall.age` runs from 0 (new) to 1 (neglected). Vary it between neighbours by .2 to .4. A street where every wall is equally dirty looks as false as one with no dirt.

## 4. Building type: where the attention goes

| Building | Give it | Avoid |
|---|---|---|
| Glass tower | One sky reflection over the whole face, mullions, `flare` .3 to .7 on the sunlit side | Rain streaks, full `flare` everywhere |
| Concrete office | Rain runs, recessed windows, air conditioners, roof kit | A bright clean face |
| Round tower | `cylinders` with `rings` at the photo's joints | A hard two-tone split |
| Shop building | Signs, warm rooms, `material` painted | Heavy grime over the colours |
| House | `gable`, wood window frames, plaster or wood | Roof machines, city signs |
| Castle, temple, church | `stone` or `wood`, low `age`, fine lines, a quiet sky | Clutter, strong bloom |
| Shed or factory | `metal`, high `age`, few windows | Glare and clean edges |

## 5. What stays the same in every photo

Camera solved from the photo, contact shade where things meet the ground, no plain fills, indigo lines instead of black, clean window panes, cloud type from the photo, invented names on signs.

## Nature photos

They use the landscape engine and its own light settings ([LAYERS.md](LAYERS.md)). These profiles do not apply there, but the habit does: read place, light and material first (rock, bark, grass, water), then choose numbers.

## Insights from the lighting pass

- **Two shade colours beat one.** Walls in shade catch sky light and stay paler. Ground in shade goes deeper. One shared colour made either the road weak or the walls muddy.
- **Small steps in shade colour.** The crossing went from grey (`#7593b4`) to fake royal blue (`#4a66b6`) in one move. The answer was `#5776b1`.
- **Highlights belong to a few faces.** `flare` lifts only the lit side of chosen buildings. Raising bloom or sun for the whole picture burnt every white sign.
- **Clamp before the contrast curve.** Values above white came out as bright blue patches on the tower.
- **Weather below the glass, not over it.** Streaks across window panes make a building look abandoned.
- **Soft edges on stains.** Hard ovals and triangles read as stamps. Build a stain from several faint runs of different length.
- **When the hour changes, everything changes.** Trees, clouds, signs and glare each needed their own answer. Check all four after any change of light.
- **At night, white signs burn out first.** Set sign glow by the whitest sign, not the darkest one.
- **Test a rule on a different scene.** The night test found four faults that the daytime picture never showed.
