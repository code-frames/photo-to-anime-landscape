# Far crowds

**Only for wide, high views, and always optional.** `"crowds": false` empties the scene. Anyone taller than about 5% of the frame is left out and the place behind them is built. See the people policy in [SKILL.md](../SKILL.md).

A crowd is drawn, not modelled. Each person is a flat drawing that turns to face the camera, stepped like limited animation while the body moves smoothly. Capsules, cylinders and boxes with swinging arms always read as game pieces. Do not bring them back.

## What the engine does

- `engine/photo/crowdSprites.ts` draws the sheet when the scene loads. No image files.
  - Eight wardrobes: suit and briefcase, student with backpack, trench coat, jacket and tote, skirt and cardigan, hoodie, long coat, shirt and cap. Two palettes each, plus a small random tint.
  - Five views (front, front quarter, side, back quarter, back). Flipped, they cover eight directions.
  - Twelve drawings for a full walk, six for each step. Four more for standing and phone use.
  - The figure is posed as a small skeleton first and seen from the height of the scene's own camera, so feet and hems sit correctly from above.
- `engine/photo/crowd.ts` places and moves them.
  - The drawing changes with distance walked: `phase = speed x time / stride`. The planted foot moves back exactly as far as the body moves on.
  - Walks are closed trails: across, a round turn on the far pavement, and back in another lane. Nobody pops in or out.
  - Speeds from .85 to 1.35 of normal. About half the people walk in pairs or threes. Each trail weaves .25 to .55 m.
  - People go around hedges and parked vehicles.
  - The same drawing, turned to the sun, casts the shadow, so legs and bags show on the ground. A soft oval, stretched away from the sun, holds the feet down in every light.
  - Colour comes from the scene's light and shadow map. A thin warm edge shows on the sun side, in the sun only.

## Scene fields

| Field | Use |
|---|---|
| `crowd.walk` | `path` in photo points, `width` in metres, `count`, `raise` if the whole path is on a pavement, `both: false` for one direction |
| `crowd.stand` | `area` outline, `count`, `face` for the point most people look at |
| `crowd.seed` | Another number gives another crowd |

Set `count` from the photo. End a crossing path at the kerb. The walkers go on past it by themselves.

## Choose people from the photo

The wardrobes are for a modern Japanese city in mild weather. For another place, season or time, change `WARDROBE` in `crowdSprites.ts`: colours, hem length, bag, hair. Keep eight, so the crowd stays varied. A quiet town needs 4 to 12 people, not a crowd.

## Check

Look at a 100% crop, and at every third frame of one crossing.

- [ ] Every figure reads as a person from outline alone: head, shoulders, two legs with a gap
- [ ] Bags, coats and skirts can be told apart
- [ ] No foot slides while it is on the ground
- [ ] Some people walk together, and gaps between people are uneven
- [ ] People face the way they walk, also toward and away from the camera
- [ ] Shadows start at the feet and point away from the sun
- [ ] People turn dark and blue inside the big shadow
- [ ] Nobody stands in a car, a hedge or a wall

## Insights

- **Left and right are not enough.** From above, half the crowd walks toward or away from the camera. With side views only, they slide sideways.
- **Six drawings for a whole walk are too few.** A real walk takes about one second for two steps, so six drawings give six changes a second. Six for each step gives about eleven, which is the drawn look, without skating.
- **Do not bob the card.** The hip already rises and falls in the drawings. Moving the card as well lifts planted feet off the road.
- **Draw for the camera height.** A figure drawn at eye level floats when seen from a tower.
- **Hold the view until the turn is clear.** Without that, a weaving walker flickers between two views.
- **Three.js swaps the cut-out during the shadow pass.** It copies `map`, `alphaTest` and `side` from the visible material. Set them there, or no shadow is drawn.
