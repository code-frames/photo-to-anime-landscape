# Sea, cliffs, mountains, falls, snow, lanterns and canals

Read this for any photo with open water, cliffs, bare mountains, a waterfall, snow, lanterns, flags, windmills or old plaster walls. Everything is placed in photo pixels plus a distance in metres. Working examples are the makers in `scenes/make/`. No pixel of a photo is ever used: outlines, colours and light are read by eye and typed in.

## Build kinds

| Kind | What it is | Main fields |
|---|---|---|
| `relief` | Painted cliff, hill, mountain or cloth shape | `outline`, `depth`, `m` (rock, basalt, stone, grass, jungle, reed, snow, alp, dirt, plain), `v` light 0 to 1, `facets` [{`p`,`v`,`m`,`soft`}], `tones`, `far`, `order`, `model` 0.8 to 1 for carved flutes |
| `water` | Sea, river, pool or canal | `stops` [[photo y, colour]], `zones`, `foam`, `wave`, `amp`, `reflect` 0 to 1, `bend`, `lace`, `run` |
| `falls` | Falling water between two edges | `left`, `right`, `depth`, `density`, `froth`, `streaks`, `shade` |
| `mist` | Drifting spray | `at` [[x, y, r]], `a` (keep near .13), `rise`, `time` |
| `snowfall` | Falling flakes; with `colors`, falling leaves | see `scenes/make/snow_inn.py`, `scenes/make/autumn_bridge.py` |
| `wall` | A house wall in perspective | `foot` [[x, y, distance], ...], `poly`, `style` (plaster, brick, stone, boards, ashlar), `items`: `win`, `door`, `line`, `stain`, `area`, `vine`, `sign`, `shade`, `glow`; `cast` |
| `slab` | Flat piece: step, roof, floor, kerb | `quad` [[x, y, distance] x 4], `style`, `snow`, `glow`, `under`, `cast` |
| `lantern` | Round paper lantern with writing | `at`, `r`, `depth`, `text`, `hang`, `reach` |
| `rain` | Falling rain | `n`, `near`, `far`, `len`, `slant`, `a`, `color` |
| `motes` | Small floating lights | `n`, `near`, `far`, `box` [x0, y0, x1, y1], `size`, `rise`, `a`, `color` |
| `rays` | Light shafts | `at` [[xTop, yTop, xBottom, yBottom, half width]], `depth`, `a` (.1 to .16), `color` |
| `flagline` | Cord of cloth flags | `cord`, `flags` |
| `sails` | Windmill sails | `at`, `r`, `depth`, `squeeze`, `speed` |
| `baretree` | Leafless tree, snow optional | `at`, `h`, `w`, `depth`, `lean`, `snow`, `air` |
| `cedar` | Snowy conifer | `at`, `h`, `w`, `depth`, `snow` |

A normal tree can stand on a slope: give it `depth`. `panel` takes `mat`, `tall`, `age`; `post` takes `grain`, `glow`, `cast`.

## Options that make a surface believable

| Where | Option | What it does |
|---|---|---|
| `relief` | `erode` (about 1), `gully` (40 to 80), `erodeWide`, `erodeBig`, `erodeSize` | Rain cuts the mountain, so ridges and gullies branch. Use it for every mountain, bare hill and high cliff. A small `gully` looks like fingers |
| `relief` | `strata` | Dark rock lines through snow |
| `relief` | `chip`, `joint`, `long` | Broken stone faces and the cracks between them. `chip: 0` gives the older painter |
| `relief` | `rib`, `beds` + `bedSize`, `pits` | Flutes, layers and holes in stone |
| `relief` | `tiles`, `calm` | Roof tile rows on `plain`; quieter grass and forest |
| `water` | `ripple` 0 to 1, `rippleSize` in metres | Fine wind ripples (.05 to .12 m) |
| `water` | `wet: 1` with `bend` and `reflect` | A wet road: sharp puddles, long soft streaks between them, rings where drops land |
| `flags` | `fine` (1 is off, 2 to 3) | Finer stone grain for slabs near the camera |
| `panel` shape text | `serif: 1`, `wide` | Bookish sign letters; `wide` keeps the word inside the board |
| `wall` | `lampPower` | Strength of lit windows. Use about .2 in daylight |
| `wall` item `stain` | `a`, `n`, `w`, `h` | Soaked weathering with runs. Keep `a` under .25 when there are many |
| `slab` style | `asphalt` | Speckled paving, also good for worn granite |
| `panel` shape | `pane`: [u, v, u2, v2], `trim`, `curtain` | A real small window with frame and glass |
| `panel` shape | `rust`: [u, v, u2, v2], `n` | Rust that spreads and runs |
| `lantern` | `shell: 1` | Red paper with a white-hot centre |
| `bank` | `tips`: {`color`, `share`}, `clump` | Sunlit leaf tips; smaller leaf groups |
| `sky` | `exact: 1` | Clouds stay on their photo row when the camera looks up or down |
| `look` | `greenAir` 0 to 1 | How far greens drift to blue-green with distance and shade. Use .1 to .4 when the photo's trees stay olive |
| `look` | `contrast` (1 is off, 1.1 to 1.3) | Deeper darks, colour kept |

## Rough stone, bark, soil and wet road

All of these are off unless the scene asks for them, so older scenes do not change.

| Kind | What it draws | Main fields |
|---|---|---|
| `blocks` | A ruin made of cut, chipped stones | `outline`, `row`, `facets` (`p`, `v`, `flat`), `holes`, `recess`, `mortar`, `moss`, `cracks`, `dapple`, `tones`, `depth` |
| `soffit` | The thickness inside an arch | `path`, `deep`, `depth`, `color`, `rim` |
| `bark` | Bent trunks with bark, knots and moss | `list` of `p` and `w`, `air`, `haze`, `dapple`, `moss` |
| `canopy` | Unseen leaves that break sunlight into patches | `cover`, `leaf`, `up` |
| `grime` | Dust, scuffs or damp on the ground | `quad`, `color`, `a`, `grain`, `marks` |
| `splash` | Small rain rings on a road | `box`, `n`, `size`, `a` |
| `keicar` | A small Japanese car at night, seen from its front corner, with its reflection | `at` (near front corner on the ground), `scale` (photo pixels per metre), `depth`, `color`, `plate`, `light` |

- `wall`, `slab`, `panel`, `area` with `style` `brick` or `stone`: `band` (how far one block may differ), `unit` (course height), `mortar`, `cracks`, `moss`. `wash` clouds plain plaster. `style: "soil"` paints forest earth.
- `wall` item `vinyl`: a clear plastic curtain with folds, sky reflection and a railing behind.
- `panel` shapes: `shop` is a timber shop window with a warm room behind sky reflections (give it width divided by height). `fade` is a soft gradient.
- `win` with `room: 1`: a deep warm interior with shelves and a counter.
- `beams`: `fresh: 1` keeps new paint bright instead of weathering it.
- `flags`: `wash: 1` lays one worn skin over all slabs; `gap` and `bevel` shape the joints.
- `water`: `wet: 2` is rough asphalt; `dry` and `lanes` mark dark patches and tyre tracks. A zone with `hard: 1` keeps straight corners.
- `rain`: `vary` changes angle and strength per drop. `rays`: `dapple: 1` breaks up straight shafts.
- `look`: `lineFar` and `lineAt` turn distant outlines soft and warm. `spills`: up to 8 lamps that light their surroundings (default 4).

## Finding distances

- A point on flat ground: turn the photo row into metres with the eye height, field of view and horizon. `dist()` in `scenes/make/station.py` does this, also for a raised platform.
- Two walls meeting at a corner: along each wall, 1 / distance changes evenly with photo x. See `scenes/make/snow_inn.py`.
- A curved railway: draw both rails as curves in the photo, turn every point into a distance, and join short bars. Overlap each bar by about 6% or gaps show at the joints.

## Mistakes made, and the fix

- Mountains looked scribbled. Cause: hatch marks. Fix: shade modelled ridges, no hatching on snow or bare earth.
- Mist covered the picture in white. Fix: `a` near .13.
- The snowy forest read as pink twigs. Fix: `baretree` and `cedar` with snow only on the upper side.
- A balcony threw a huge triangle on its own wall. Fix: `cast` false on parts next to the camera.
- The canal had no window lights at night. Cause: the mirror picture was dimmed twice. Fix: only the water's own colour is dimmed.
- Thin bars turned dark. Cause: ink on both edges. Fix: `soft: 1` for bars under about 10 pixels.
- A corner tower hid its neighbour. Fix: aim `into` along the street and keep the neighbour shallow.
- A gap showed sea through a headland. Fix: overlap the outline of the far piece behind the near one.
- Sacks made with `relief` looked like clouds. Fix: flat slabs in cloth colours.
- Lamp light washed out wall stains. Fix: light is multiplied by the wall painting.
- Signs lost letters at the edge. Fix: smaller text; check every sign at full size.

- Hills looked like crumpled leather, whatever the settings. Cause: noise is the same size everywhere. Fix: `erode`, and light the big forms more strongly than the small gullies.
- One big hill piece looked like a curtain. Fix: several `relief` spurs in front of each other, each with its own skyline.
- Grooves on wet rock next to a waterfall read as more water. Fix: grooves close in tone to the rock, and thinner than the water streaks.
- Windows as cream rectangles looked unfinished from close up. Fix: `pane`.
- Many strong stains on one wall became camouflage. Fix: fewer, wider, weaker.
- Leaves in the near bush were large and pale. Fix: small leaves, dark green, yellow `tips` on a few.
- A tree crown made of a few big masses became an umbrella. Fix: about twenty small masses with holes, some of them low.
- Roof equipment stood in the air. Cause: it was placed outside the roof outline. Fix: check each piece against the roof corners.

- Café windows turned solid white in evening light. Fix: `lampPower` near .2, then lamps and cups placed in front of the glass.
- A wet road looked like a rough sea. Fix: `wet: 1`.
- Light shafts and mist washed out the ruins. Fix: `rays` `a` near .1 and low bloom.
- Sign words were cut at the edge. Fix: `wide`.
- Pavers and arch stones read as a checkerboard. Fix: `band` or `wash`, with nearly equal colours.
- A pale arch killed the depth. Fix: dark indigo stone with a `soffit`.
- A ruin looked like clay. Fix: `blocks`. Watch the outline: whole stones replace small steps, so a thin shape can turn into a plain wall or a T. Do not use it for one small stone.
- A board drawn at night came out nearly black, because the night light tints it twice. Fix: set its own `light`.
- A window panel sank into its wall above the horizon. Fix: a larger `out`, about .16.
- Joint lines drawn by hand round an arch looked like loose wires (3.10 town, not corrected yet). Leave the joints to `soffit` and `band`.
- Holes painted flat black look cut out. Fix: `holes` now draws a soft recess in cool indigo with stones and moss inside. Never use pure black.
- `wet: 2` can swallow the sign colours when the road is very dark (3.10 store, not corrected yet).

## Faster scene writing

`scenes/make/kit.py` holds the shared helpers. `Kit(width, height, horizon, fov, eye)` turns photo rows into metres. `Plane(kit, x0, d0, vx, x1)` is a wall running to the vanishing column `vx`; it places windows, beams and signs in correct perspective. Working examples: `cafe.py`, `dusk_street.py`, `rain_store.py`, `isekai_town.py`, `isekai_ruins.py`.

## Before calling it done

Put photo and render side by side once, correct the big things, then run [the quality check](CRITIC.md). Two passes at most. Invent every brand and word on signs. Leave out people who are recognisable or taller than about 5% of the frame.

## Choosing nature photos
The engine is strongest with old wood, layered leaves, grass, water with a mirror, soft hazy hills and one big cloud. It is weakest with bare cliffs, big rocks and stone walls. Prefer photos built from the first list. Start from `scenes/make/lake_pier.py`, `valley_farm.py`, `forest_steps.py` or `autumn_bridge.py`: they share the `Land` helper and the approved look in `kit.py`.

## Wild nature pieces (3.12)
- `ferns`: arching fronds with stems and tapered leaflets. `list` holds [x, y of the foot, half width in pixels, depth, tone set]; `tones` holds sets of four colours, dark to lit. They sway.
- `banner`: a hanging cloth that ripples. `quad` is its four corners in photo pixels (top left first), `text` runs downward, `bg`, `ink`, `crest: 1`, `dim`. Invent the words.
- `shadow`: shade thrown on the ground by something outside the frame. `poly` holds [X, D] in metres, plus `Y`, `rough`, `step`, `up`.
- `post` with `rough` (0 to 1): a crooked log with cracks and knots.
- `beams` with `soft: 1`: no ink line and no hard shadow, for thousands of straw strokes. `meadow` with `dry: 0`: no straw blades; `keep: 1`: colours are not greyed by distance.
- In `kit.py`: `wood` closes a slope with tree crowns row by row (`lit` puts sun on ribs and shade in gullies), `crag` draws a broken boulder, `spray` hangs leaves on drawn limbs with gaps of sky.
- Put trees mirrored in moving water in as many short broken strokes. One soft blob looks like a lamp under water.

## Fine leaves (3.12.1)
Set `K.fine=1` in every new scene. `bank` then paints small slim leaves that follow a direction, one light over the whole crown, feathered edges and gaps. Without it, leaves are wide chips on closed balls and look blocky up close.
- `fine`: 1, or a number that scales the leaf (1 means .62). `also`: more tone sets, mixed in leaf by leaf. `gap`: how much sky shows when `open: 1`. `twig`: a colour for thin twigs.
- `wood(..., blend=0)` keeps sunny ribs and dark gullies apart on a far hillside. Leave blending on for mixed autumn colours.
- Conifers: `leaf='willow'`, `open=1`, flat uneven boughs. Never `round`.
- Far hills need small crowns (`hw` about 8 to 14) and `aperture: 0`. Lens blur turns fine leaves back into lumps.

## Wind for drawn trees (3.13)
The wind of the tree skill now also moves drawn foliage (`engine/photo/air.ts`). It uses the same gusts and tree classes: `whippy` (thin, fast), `heavy` (thick trunk, late and slow), `conifer` (only the top third bends), `shrub` (one heavy cloth).
- Give a tree one `wind=dict(cls, base=[x,y], top, cr, cx)` in photo pixels and pass the same dict to its `bark` and its leaves. Then wood and leaves bend together.
- `spray(..., wind=T, piece=80)` cuts the leaves into clusters. Each swings from its joint on the limb, with a cloth wave through it and a curl at the free end.
- `wood` and plain `bank` without `wind`: every crown gets its own phase while a gust front passes over them. Moss (`sway` under .08) stays almost still.
- `gusts=[[start, strength, rise, fall], ...]` in the scene sets the gusts. Ferns and banners follow the same gusts.
- `grow` makes the stems of a shrub. Build a bank from separate shrubs, back to front, each with its own stems, colour, light top (`dim` darkens the foot) and size. One field of mixed leaves reads as a clump.
- `tufts`: tall grass. `list` holds [x, y of the foot, height, depth, tone set]; `n` blades, `plume` share of feathery heads. Put dark ground under it, or it stands in the air.
- Keep the camera from drifting away from the framing tree.

## Standing on the ground (3.13.1)
- Every post, pole and trunk needs a foot in the ground. A post at depth d must end where the ground is at depth d. If it ends higher in the picture it floats, and it slides against the slope when the camera moves.
- Carry the post down along its own lean, then put soil, a footing stone and leaves over the foot at the post's own depth. `forest_steps.py` keeps a `FEET` list and does this for all of them.
- Work out the top of a gate post from its beam, never by eye, so the two always meet. Let both beams overhang about the same on each side.
- No leaf mass without wood. Leaves seen above a roof or beside a house are a tree: use `tree` from `kit.py` (trunk in the grass, fork, limbs, leaves on the limbs, one wind).
- Dark earth goes behind near plants, so no pale air shows between leaves.
- Autumn stays quiet. Pass leaf colours through `dull` from `kit.py` (about .66 saturation, .76 contrast); one strong red object is enough.
