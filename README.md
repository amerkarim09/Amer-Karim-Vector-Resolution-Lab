# Amer Karim — Vector Resolution Lab

The mechanics work every Thanawiya student has to do and most get half right:
splitting a force into components, adding forces to a single resultant without
losing the quadrant, and finding the equilibrant.

Live page: <https://amerkarim09.github.io/Amer-Karim-Vector-Resolution-Lab/>

The page is Arabic throughout: heading, labels, card captions, the checks and every refusal message.
Only the quantity symbols, the equations and the units stay Latin, inside left-to-right spans.

## What it does

- **One force**: F cos θ along x and F sin θ along y, with a check that the two
  components square and add back to the force you started with.
- **Two forces**: the sums of the components, the resultant with its magnitude
  and its angle, and the equilibrant (the same size, 180° away). The drawing
  shows both forces and the resultant on a set of axes.
- **Along turned axes**: the same force resolved along a pair of perpendicular
  directions rotated by an angle, which is how a force on a slope is handled.

Angles are measured from the positive x-axis, anticlockwise, and the resultant
angle is reported from 0° to 360°, so a force pointing into the fourth quadrant
is never reported as if it were in the first.

## What it does not do

It works in a plane, with forces applied at a point. It does not handle moments,
three-dimensional forces, or friction; those belong to other tools.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the test suite. The
suite checks the components along the axes and at 30°, the 3-4-5 triangle giving
a resultant of 5 N at 53.13°, the quadrant case (1 N right and 1 N down gives
315°, not 45°), opposite forces cancelling to zero with no direction, the
equilibrant being 180° from the resultant, resolution along the force's own
direction giving the whole force and nothing across, the angle between a force
and a direction, and every refusal.

## Run it

```sh
git clone https://github.com/amerkarim09/Amer-Karim-Vector-Resolution-Lab.git
cd Amer-Karim-Vector-Resolution-Lab
node --test        # 10 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls.

## Files

- `lib.js` — components, resultant, equilibrant, turned axes (UMD: `require("./lib.js")` in Node, `VecLib` in the browser).
- `index.html` — the page and the drawing.
- `test/vectors.test.mjs` — maths tests and page wiring.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
