# Close scenes

For photos taken at eye level with things a few metres away: a crossing, a bus stop, a shop front, a station platform. Start from `scenes/seaside-crossing.json`.

## Find the camera

- A person gives the eye height. Eye height = person's height x (feet row - horizon row) / (feet row - head row).
- The horizon can sit below the middle of the frame. That means the camera looks up, and the engine handles it.
- Set `photo.near` to .5. The default cuts off anything closer than 4 m.
- Set `shadowArea.close` to true, with `size` 10 to 20. The city setting gives loose shadows up close.
- Set `ground.lift` near .1, so paint lies flat on the road.
- Give each ground area a `tile` of 1.5 to 3.5 m, or its grain looks blurred.
- `ground.wear.soil` near .35 keeps clean ground clean. `ground.paint` sets the colour of road paint.

## Build the hardware

List every part in `builds`. Positions are photo pixels, `depth` is metres from the camera. Work out the depth from where the thing touches the ground: depth = eye height x lens / (foot row - horizon), where lens = half the photo height / tan(half the fov).

| type | Use | Main fields |
|---|---|---|
| `post` | Pole, pipe, barrier | `from`, `to`, `width`, `bands` [from, to, colour], `cap`, `square`, `soft` for no ink |
| `panel` | Sign, box, board, plate | `quad` from top left clockwise, `thick`, `round`, `bg`, `edge`, `shapes`, `dirt`, `glow` |
| `lamp` | Signal light with a visor | `at`, `lens`, `board`, `blink` seconds, `phase` |
| `disc` | Round plate | `at`, `r`, `color` |
| `cable` | Wire, hose, brace | `points` with their own depth, `width`, `sway` |
| `block` | Concrete foot, sleeper | `points` on the ground, `height` |
| `rail` | Railway rail | `from`, `to`, `height` |
| `stones`, `grass`, `net` | Ballast, weeds, wire fence | `points` or `at`, `count`, `height`, `cell` |

`shapes` on a panel run from 0 to 1: `poly`, `rect`, `dot`, `text`, with `vertical` for signs that read downward. Write invented words.

`sea` adds a far strip of water: `top` is the horizon row, `bottom` the row where it ends.

The kinds for metres instead of pixels (`beams`, `sheet`, `sash`, `tiles`, `flags`, `track`) and for plants (`bank`, `meadow`, `mountain`) are in [RURAL.md](RURAL.md).

## Clouds

`torn` in `sky.clouds` is for broken, wind-pulled cloud. `puff` is for heaped cloud. `sculpt` is for one giant tower of cloud. Torn edges were too sharp and wormy at night, so their warp was cut by 30%. No name gives thin ice cloud. Look at the photo's clouds first, because the wrong type changes the whole weather.

## People in the photo

Leave them out. Use them only to measure the camera, then build what they were hiding. See the people policy in [SKILL.md](../SKILL.md). What was behind them is rarely a guess: a barrier, kerb or fence that goes in on one side of a person comes out on the other.

## Light spill

After dark a lamp must light what is around it, not only its own lens.

- `lamp` spills by itself. `reach` is the distance in metres (4.4), `spill` the strength (.4). It blinks with the lamp, and it is almost off by day.
- A `panel` with `lantern` (glow size in metres) turns warm after sunset and lights its pole. A `sash` window with `spill` [right, up, away in metres from its middle] warms the wall and path outside.
- Up to four spills in one scene. Spend them on the lamps nearest the camera.
- The first test at full strength turned the whole crossing red. Around .3 to .45 the pole, box and gravel catch the light and keep their own colours.

## Check

- [ ] Camera still, next to the photo: horizon, feet and pole tops on the same rows
- [ ] First and last frame of the move: nothing important cut off, no loose ends of poles, barriers or wires
- [ ] Wires do not draw shadow lines across signs
- [ ] Ground is as bright as in the photo
- [ ] White clouds and white clothes still show their shade
- [ ] No people, and no hole where one stood
- [ ] At night, the metal and ground near each lamp carry its colour

## Insights

- **Sizes made for a street spoil a close view.** Dirt, grain, line heights and shadow softness all need close values. The first try had almost black ground for this reason.
- **Keep the camera move tiny.** At 5 m, 16 cm of slide is already clear depth. A larger one cut the crossing sign.
- **Thin pale things turn black under ink.** Mark fences and rails far away as `soft`.
- **A brace that joins two poles needs both depths.** With one depth it comes loose when the camera moves.
