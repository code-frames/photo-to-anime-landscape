# The painted finish

This is the step that makes a scene look like an anime background instead of a 3D picture with a filter. It is on by default and follows the `light` in the profile. `off=painted` shows the scene without it.

## Why it exists

The rooftop backgrounds were compared with every new scene, by numbers and by a blind critic. The new scenes had cast shadows, but four things were missing:

| Rooftop | New scenes before the finish |
|---|---|
| Small detail gathers into a few big masses | The same amount of detail everywhere, near and far |
| Shade is violet or blue | Shade was almost black |
| Light is cream, shade is cool | Light and shade had the same temperature |
| Bright shapes glow a little, far layers sink into coloured air | Hard edges, no glow, clear air |

Missing coloured shading mattered most. Missing glow came second.

## The rooftop check: seven differences, and the rule for each

Go through this list on every new scene, next to `rooftop_west`.

| Check | Rule |
|---|---|
| Detail | Few big masses. Far hills and far leaves are calmer than the leaves close to the camera. |
| Shade | A colour, never black and never plain grey. |
| Temperature | Lit parts are warmer than shaded parts. |
| Depth | Each far layer is paler and closer to the haze colour. The near layer keeps its contrast. |
| Glow | Only round bright things. See the limits below. |
| Lines | A darker version of the local colour, weak on lit edges. |
| Big plain surfaces | A road, a deck or a wall needs one large soft shadow or a patch of light. |

## Colour comes from the photo

Measure the average colour of the photo and of the render, at the same crop, before you call it finished.

- **Hue first.** The order of red, green and blue must match, and each should be within about 15 of 255. The red bridge looked too strong because the leaves had turned pink and the shade violet. The reds were not the problem.
- **Strength second.** The render should be a little less saturated than the photo, about 75 to 95 percent of it. It should never be more saturated.
- **Shade colour follows the scene.** Violet suits blue skies and sunsets. A golden or overcast scene takes olive, umber or slate.
- **Green pictures take a green shade.** The clear-day shade is violet, which suits streets and roofs. A big tree against a bright sky turns navy with it. When green fills more than about a third of the picture, or one dark tree stands against the sky, set `painted.dark` to a deep blue-green such as `#2b4f52`.
- **A tree needs a lit side.** If every leaf cluster has the same colours, the crown becomes one speckled ball. Give the clusters toward the sun lighter tones and the lower, far side darker tones, use `clump` near .6, and set `group` to .8 with `reach` 17. See `scenes/flower_field.json`.
- **Do not invent a sky.** A plain cream sky stays plain cream.

## Glow limits

Too much glow washes the picture out. Stay under these:

| Light | `glow` | `air` | `lift` |
|---|---|---|---|
| Clear day | .24 | .30 | .07 |
| Golden hour | .28 | .30 | .08 |
| Overcast | .15 | .32 | .08 |
| Dusk | .40 | .20 | .08 |
| Night | .45 | .10 | .03 |

One exception: a dark forest or hill close behind the subject turns into a black wall. There `lift` may go to .12 and `air` to .40, with a blue-green shade colour.

Daylight shade is not night. When a large part of a sunny scene is in shade, white paint in that shade must still look white and every person must be readable. If it looks navy, raise `ambient.power`, use a greyer `look.shade`, and lower `group` so small people are not blended into the ground.

Washed out means the darkest tones are pale and white shapes lose their edges. Lower `lift` first, then `air`, then `glow`. A white wall in the sun must keep its edge.

## What it does, in order

1. **Gather.** Speckle becomes masses. Only neighbours at the same distance and of a close colour are mixed, so outlines stay.
2. **Dab.** Eight soft sectors round each point; the calmest one wins. It looks like brush marks.
3. **Air.** Far layers move toward the haze colour.
4. **Coloured shade and cream light.** Nothing is black.
5. **Glow and sun side.** Bright shapes bleed, and light comes in from the sun's side.
6. **Weak outlines.** A darker version of the local colour, never a black line.

## Settings

Write `painted` in the scene file only for what should differ from the profile.

| Key | What it changes | Usual |
|---|---|---|
| `group`, `reach` | How strongly and how widely detail gathers | .6, 13 |
| `size` | Size of the brush dabs | 2.6 |
| `far`, `crisp` | Extra gathering far away, less of it close by | 1.4, .4 |
| `dark`, `shade`, `lift` | Shade colour, how much of it, and the darkest tone | violet, .32, .065 |
| `light`, `warm` | Colour of the light and how much of it | cream, .3 |
| `glow`, `wash` | Glow round bright shapes, light from the sun's side | .18, .09 |
| `air`, `haze` | Air between the layers and its colour | .27, pale blue |
| `spill` | How far lit windows and lamps light the ground after dark | .45 to .6 |
| `leaf` | Pulls neon green toward olive | .6 |
| `curve`, `sat` | Contrast and colour strength at the end | .3, 1 |
| `over` | Sky and haze colours used only with the finish | none |

Leaves still look like noise: raise `group` to .8 and `reach` to 19. The picture looks milky: lower `air`, then `lift`. Night looks foggy: keep `size` under 1.6 and `air` under .1.

## Rooftop and town backgrounds that move

Eight finished backgrounds are included. They are painted panoramas with a built rooftop in front, not made from a photo. Clouds drift, birds pass and the camera moves.

| File | What you see |
|---|---|
| `scenes/rooftop_west.json` | Sunset over the town, glass rail in front |
| `scenes/rooftop_entrance.json` | The stair house and its door |
| `scenes/rooftop_east.json` | Planters and crates, pink sky |
| `scenes/rooftop_south.json` | The open deck with washing lines and a puddle |
| `scenes/town_west.json`, `town_north.json`, `town_east.json`, `town_south.json` | The town alone, in four directions |

```sh
node render.mjs roof.png "width=1280" scenes/rooftop_west.json
node film.mjs roof.mp4 "width=1920" scenes/rooftop_west.json 8 30
```

The first frame takes about a minute, because the whole town is painted first. `camera.move` holds two rows, start and end: sideways, up, forward in metres, then turn, tilt in degrees and lens in millimetres. `drift` is the cloud speed and `glow` the film glow. Stay on the deck: `forward` over about one metre can pass through the rail.
