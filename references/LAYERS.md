# Living layers

For nature photos. First decide if a camera move helps. A flat far view needs none: set the `camera` offsets to 0 and let wind and cloud do the work.

Add a `layers` object to any blueprint and the painting becomes a moving multiplane shot. Without it the three original presets render exactly as before.

## Split the photo first

Write down three lists before any numbers.

1. Foreground, nearer than 4.5 m: one or two plants that enter from a side or bottom edge. They frame the view and carry most of the parallax.
2. Midground, 4.5 to 45 m: the subject tree, its bushes, and one group on the other side.
3. Background: hills, mountains, clouds and sky. They come from the normal blueprint fields.

Leave a clear gap in the middle for the eye. Do not line plants up at one distance.

## Fields

| Field | Meaning |
|---|---|
| `seconds` | Length of the camera move |
| `camera.x`, `y`, `forward` | Start and end offset in metres. Good shots use 1 to 2 m sideways and up to 1 m forward |
| `camera.az`, `el` | Start and end turn in degrees. Keep under 6 |
| `hillDistance` | Metres to the farthest and nearest hill. Every hill between them gets its own distance |
| `focus` | Focus distance in metres at the start and end. Two different values make a rack focus |
| `aperture` | Blur strength. 0 keeps everything sharp, 34 is a soft anime background |
| `cloudDrift` | Degrees per second, about 0.12 |
| `wind.strength` | 0.4 calm, 1 breezy, 1.6 strong |
| `trees` | Named tree outlines read from the photo: `base`, `trunk`, `crown`, `leaf`, `bark`, `wind`. See [PHOTO.md](PHOTO.md), part 4. Leave out `leaf.tones` to use the two greens of the palette |
| `plants[]` | `tree` (a name from `trees`), `x` metres right, `d` metres away, `height` metres, optional `seed`, `tones`, `flip`, `y` |

`forests[].species` also takes names from `trees`, so distant woods match the near ones. Describe at least two different outlines. `flip` and `seed` make a second copy look different.

A lake with grassy banks is a `meadow` plus `water` with a `shore`. Raise `meadow.rise` to about 0.055 and start the water beyond the first dry strip, near 9 m.

## How things move

- One wind field drives everything. It enters from the left and crosses the frame in 0.8 s.
- Broadleaf trees keep a rigid lower trunk, lean late and recover late. Birch and poplar whip. Conifers bend only in the top third.
- Leaf clusters pivot where they join a branch. Never sway a whole tree image.
- Bushes have no branches, so they are never cut into pieces. They move as one heavy cloth with a planted base.
- Grass sets the pace. A bush never moves faster than the grass around it.

## Review switches

Add these to the render query.

- `only=bg`, `only=mid`, `only=fg` shows one layer.
- `off=wind,parallax,bloom,blur,haze,shade,plants,grade` removes any of the effects. Use one at a time to see what it adds.

## Check a moving shot

Render a short low resolution film before the final one. Look at the first, middle and last frame for a visible meadow edge, a trunk above the grass, a plant that covers the subject, and any wood that steps apart in the strongest gust.
