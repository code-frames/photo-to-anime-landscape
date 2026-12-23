# The anime quality check

A short check before a scene is shown. It asks whether the picture is good anime. It does not ask whether it is a copy of the photo.

## Hard limits

1. **`max_iterations = 2`.** One baseline render and one fix pass. Then stop and deliver, whatever the result. Never start a third pass, unless the person asks for a change.
2. **Grade anime quality, not photo accuracy.** The photo gives the place, the view and the light. It is not the marking key.
3. **Five yes/no checks, nothing else.** No scores out of ten. If all five are yes, stop at once, also after the first render.

## The five checks

| Key | Yes means | Usual fix |
|---|---|---|
| `haze` | Foreground, midground and background are clearly apart, with air between them | `haze`, paler far tones |
| `shadows` | Shadows are cool-tinted and fall in one direction. They are not muddy grey | `sun`, `look.shade`, `look.contrast` |
| `surfaces` | Surfaces look weathered and painted, not like flat, untextured CG | `stain`, `erode`, `chip`, `age` |
| `sky_water` | Sky and water are clean, with no harsh seam | sky `stops`, water `stops`, `soft` on zones |
| `people` | Nobody is close to the camera | leave them out, build what is behind them |

At night, `shadows` means deep and coloured by the lamps, and `haze` means the far end sinks into the dark.

## The critic may not flag

- Missing small building parts: railings, bricks, mouldings, roof plant, window counts.
- Objects that differ from the photo in shape, number or exact place.
- Fewer buildings on a skyline, or invented words on signs.

These are choices, not faults.

## How to run it

1. Render the baseline. Look at it once, whole, then at full size.
2. Write a card and run `python scripts/critic.py card.json`.
3. `PASS, stop`: deliver. `FIX ONCE`: fix only the checks that said no, all in one go, render, add the second pass to the card. After that the tool says stop.
4. Tell the person the result out of five, and name any check that is still no.

```json
{"scene":"station","passes":[{"render":"station.png","checks":{"haze":true,"shadows":true,"surfaces":false,"sky_water":true,"people":true},"fix":["weather the platform edge"]}]}
```

If the person is still not happy, offer the [blind critic](BLIND_CRITIC.md).

## Choose photos that work

The best way to need no fix is the right photo. Good: big skies, clear perspective lines, water and foliage, repeating or geometric shapes, railways, boxy buildings, glowing windows, wet roads. Poor: ornate stone carving, dense clutter close to the camera, crowds nearby, and anything so busy that you can't tell the front, the middle and the back apart. If a photo is in the poor group, say so and suggest a simpler view before building.
