# Photo scenes

Use this for any photo with buildings, streets, signs, vehicles or crowds. Start from `scenes/shibuya.json` (high view, big city) or `scenes/town.json` (low view, small street). Copy the structure and replace every value.

For things a few metres away, also read [CLOSEUP.md](CLOSEUP.md).

## 1. Read the photo and write the plan

Fill `profile` ([PROFILES.md](PROFILES.md)) and `plan` before any numbers.

- `foreground`, `midground`, `background`: what belongs to each.
- `moving`: what would really move in this place.
- `camera`: move or no move, with the reason.

**Does it need parallax?**

| The photo has | Camera |
|---|---|
| Objects at clearly different distances that overlap | Small slide or crane |
| A long street or path into the distance | Slow push forward |
| One flat wall, a far view with nothing near, or a view straight down | `"move": "none"` |
| A quiet place where wind, water or people already carry the shot | `"move": "none"`, or a very small slide |

With no camera move, at least two other things must move, such as leaves, cloud, people, traffic, a screen.

## 2. Recover the camera

- `width`, `height`: size of the photo you measure on. A grid over a copy helps you read positions.
- `horizon`: the row where far ground meets sky. In a city, where lines running away from you would meet.
- `fov`: vertical lens angle. Phone photo upright 65 to 75, normal 40 to 50, zoom 20 to 30.
- `eye`: camera height in metres. Check it with people. If they look too big, raise it. If too small, lower it. When you change `eye`, change `shadowArea`, `skyline.scale`, line widths and walk widths by the same factor.

## 3. Place everything in photo pixels

| Item | Fields |
|---|---|
| `sun` | `az` degrees from straight ahead, minus is left. `el` height. Read it from the shadows |
| `sky` | `stops` from the top of the frame to the horizon. `clouds`: x, y, half length, thickness, angle, strength, `puff` for heaped cloud and `torn` for broken cloud |
| `ground.areas` | Outline points, `color`, `raise` for a pavement, `kind` asphalt or pavers |
| `ground.lines` | Points, `width` in metres, `dash`, `color` yellow |
| `ground.wear`, `fences` | Road wear and street rails. See [URBAN.md](URBAN.md) |
| `ground.crossings` | `quad`: start and end of one edge, then end and start of the other edge. `bars` join the two edges |
| `buildings` | `front`: base line, left to right. `top`: photo row of the roof. `depth` in metres. `into`: a photo point the building extends toward, needed when two streets show. `wall.type`: windows, bands, curtain, glass, tiles, shops, house. `gable`: roof rise in metres |
| `cylinders` | `at`, `radius`, `top`, `wall`, `signs`, `rings` |
| `signs` | `on` a building and `face`, or `plane` with two ground points. `rect` left, top, right, bottom. `style`: plain, vertical, split, stack, badge, script, poster, screen, flow. `frameTo` adds a rooftop frame |
| `skyline` | `towers`: x0, x1, top, distance, type, colour, glass. `fill` for low blocks. `masts`, `groves` |
| `vehicles` | `at`, `toward`, `type` car, taxi, van, bus. `speed` in metres a second |
| `crowd` | See [CROWD.md](CROWD.md). `walk` paths with `width` and `count`, `stand` areas with `count` |
| `poles` | `at`, `top`, `arm`, `signal` |
| `shade` | Outline of a big shadow whose source is out of frame |
| `trees` | See below |

Write invented names on signs. Keep the colour, size and position from the photo.

## 4. Trees

Never use a stock tree. Describe the one in the photo.

- `base`: foot of the trunk. `trunk`: x, y, width from the ground up.
- `crown`: one entry for each separate mass of leaves: x, y, half width, half height. Five to ten masses, uneven, with gaps where the photo has gaps.
- `leaf.shape`: broad, round, needle, willow, fan, blossom, palm, twig. `size` is half a leaf in the same units. `tones`: five colours, dark to light.
- `wind`: heavy (old broad tree), light (slim tree), stiff (conifer), cloth (bush).

In landscape scenes the same description goes in `layers.trees`. There the units are free, because `height` in metres sets the size.

## 5. Compare and fix

1. `node render.mjs v1.png "width=736&off=camera" my.json` gives the photo's own view. Put it next to the photo.
2. Fix in this order: horizon and people size, building outlines, light and shadow side, colours, then details.
3. Look at it at double width for lines, signs and edges.
4. `node film.mjs draft.mp4 "width=540" my.json 6 15`, then look at the first, middle and last frame for gaps at the frame edge.
5. Final: `node film.mjs final.mp4 "width=1080" my.json`.

6. Pass the audit in the 3D Anime Urban Rules in [SKILL.md](../SKILL.md). Settings are in [URBAN.md](URBAN.md).

Switches for `off=`: camera, wind, bloom, blur, haze, ink, brush, weather, optics. `light=` tries another hour on the same set.

## A wide frame from a tall photo

Add `view` to the scene file when the film must have another shape than the photo, or when the frame should travel or zoom.

```json
"view": {"from": [450,330,760], "to": [450,262,900], "out": [1920,1080], "ease": "linear"}
```

`from` and `to` are centre x, centre y and width, in photo pixels. `out` gives the shape of the film. The picture is painted at full detail for that frame, so it stays sharp. The frame stops at the edge of the photo. `free: true` lets it go past the edge, where nothing has been designed. Leave `ease` out for a soft start and stop. `view` does not work with rooftop scenes. Example: `scenes/shibuya_sunny.json`.

`"lampsOff": true` renders the same night with every window and lamp dark. Use it for a "lights go on" cut.
