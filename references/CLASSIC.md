# Blame the Sunset • environment art guide

These are reduced copies of Code Frames production renders. The engine paints from code. None of these images are sampled by the renderer.

## Set the horizon first

![V7 town, west, north, east and south in reading order](compass-v7.jpg)

The upper left is the hero direction at 252°. The sun sits to the right at 270°, elevation 4.3°. The others face north, east and south at 0°, 90° and 180°. Keep the warmest high contrast near the sun and let the opposite sky cool down.

- **Flat horizon.** In engine/classic/paint360.ts separate the mountain silhouettes into three values. Push the distant ridges toward the sky colour. Keep near houses darker and sharper. A uniform haze over the whole image erases this spacing.
- **Clouds look like bubbles.** Start with unequal lobes, flatten the bases and vary their edges with seeded noise. Use the height field to shade the undersides in violet. Reserve the brightest peach for sun-facing edges. Leave a break around the solar disc.
- **Skyline swims.** The projection uses 32 pixels per degree horizontally and tangent of elevation vertically. In engine/classic/Backdrop360.ts keep sky, cloud, far ground and near ground at radii 900, 880, 600 and 150 metres. Carry the group with the camera. These radii order the artwork. The town is painted from a 17.2 m eye height. Trees and houses share the near band.
- **Seam on north turns.** Repeat crossing objects one panorama width away with identical random draws. Compare headings 359°, 0° and 1°. Inspect wires against bright sky.
- **Copied apartment blocks.** Project streets in metres, then change bay spacing, setbacks and rooftop clutter. Recess the windows. Use a separate seed for small props so a new antenna cannot shift the street layout.

## Trade shiny leaves for painted masses

![V4 above and approved V7 below](foliage-v4-v7.jpg)

Look at the large tree on the left. In V4 the bright streaks run down the crown. In V7 the eye sees one cool mass broken by warm groups of leaves along the upper left.

1. In engine/species.ts vary the fork, lean, branches and clumps. In engine/paintTree2.ts attach sprays to branches and sort leaves with the limbs. Leave sky holes.
2. In engine/classic/paint360.ts soften fine speckle before shading clumps. Use a dark cool base, muted olive body and sparse warm tips. Light class 0 gets the strongest rim and 2 the weakest.
3. In engine/foreground.ts keep the broad matte body under small directional sprays. If the crown looks metallic, reduce the area of gold first. If it looks fuzzy, restore a few broken edges instead of sharpening every leaf.
4. Clip tile channels, uneven washes and leaf shadows to pitched roof facets. Fade detail with distance. From across the room, the roof should read as a single plane.

## Give the roof a purpose

![Earlier roof study](roof-before.jpg)

![Approved V3 school roof at the same cameras](school-v3.jpg)

Compare each quadrant vertically between sheets. Work in metres, with Y up, north along negative Z and west along negative X. Keep the 24 × 12 m deck separate from the panorama.

| View | Check | Corrective pass |
| --- | --- | --- |
| West | Glass blocks the town or the sun overwhelms it | Keep posts solid and reflections restrained. Check fine edge light before adding glow. |
| Entrance | Blank box with an ambiguous scale | In engine/school.ts add a recessed door window, small canopy, handle, sign, service details and planted flowers. Leave a path to the door. |
| East | A mirror-like puddle steals attention | Break the reflection into the deck wash. Let tile joints and long railing shadows lead across the walking space. |
| South | Props float or resemble grey blocks | Place slatted crates, planters and seats around x = −7. Check contact shadows beneath the feet. Group details near the parapet. |

Use world-scale texture coordinates and selective dark outlines in engine/classic/Rooftop360.ts. Keep the parapet at 0.42 m and rail top at 1.32 m. Paint the warm band of sunlight across the deck with cooler shadows. Check that the projected sun and directional light agree. The stylized rim uses 6.5° elevation while the visible disc uses 4.3°. Update both if moving the sun.

## Finish after the values work

The roof uses 0.23 haze, a narrow bloom pass (strength 0.11, radius 0.15, threshold 0.92) and a faint wider one (0.012, 0.6, 0.6). Keep these for the approved base. If the shot looks milky, disable Film glow before changing materials.

Film glow in engine/classic/views.ts approximates the episode finish in browser canvas. Reduce the plate to one sixth, subtract RGB 72/81/87, combine soft radii 1.6 and 7 with weights 0.37 and 0.44, then screen the light over a 4% brighter base. Browser blur and colour rounding vary. Compare the rail against the sun and check the underside of the clouds for lost colour.

## Further reading from the production notes

- [Seiji Yoshida • painting streets and trees](https://tips.clip-studio.com/en-us/articles/1300)
- [J.C.STAFF • painting light into 3D textures](https://www.maxon.net/ja/article/j.c.staff-improving-the-efficiency-of-animation-backgrounds-and-working-on-new-expressions)
- [CGWORLD • softening CG edges](https://cgworld.jp/article/309hs1-kurayukaba.html)
- [80 Level • stylized foliage and normals](https://80.lv/articles/creating-stylized-3d-environment-of-edo-japan-featuring-mount-fuji)
