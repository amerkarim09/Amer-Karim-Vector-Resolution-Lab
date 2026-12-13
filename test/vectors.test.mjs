import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const V = require("../lib.js");
const near = (g, w, t, m) => assert.ok(Math.abs(g - w) <= t, `${m || ""} got ${g}, wanted ${w} ± ${t}`);

test("a force splits into components", () => {
  const c = V.components(10, 0);
  near(c.fx, 10, 1e-12); near(c.fy, 0, 1e-12);
  const up = V.components(10, 90);
  near(up.fx, 0, 1e-12); near(up.fy, 10, 1e-12);
  const slant = V.components(10, 30);
  near(slant.fx, 8.6603, 1e-3); near(slant.fy, 5, 1e-12);
  const back = V.components(5, 180);
  near(back.fx, -5, 1e-12);
});

test("components refuse bad input", () => {
  assert.equal(V.components(NaN, 30).ok, false);
  assert.equal(V.components(10, "x").ok, false);
});

test("two forces add up to a resultant", () => {
  const r = V.resultant([{ F: 3, theta: 0 }, { F: 4, theta: 90 }]);
  near(r.magnitude, 5, 1e-12, "the 3-4-5 triangle");
  near(r.angle, 53.13, 1e-2);
  assert.equal(r.count, 2);
});

test("the resultant keeps the quadrant", () => {
  const r = V.resultant([{ F: 1, theta: 0 }, { F: 1, theta: 270 }]);
  near(r.fy, -1, 1e-12);
  near(r.angle, 315, 1e-9, "measured from the positive x-axis, not wrapped into the first quadrant");
});

test("opposite forces cancel", () => {
  const r = V.resultant([{ F: 5, theta: 0 }, { F: 5, theta: 180 }]);
  near(r.magnitude, 0, 1e-12);
  assert.equal(r.angle, null, "no direction when the sum is zero");
});

test("the equilibrant opposes the resultant", () => {
  const e = V.equilibrant([{ F: 3, theta: 0 }, { F: 4, theta: 90 }]);
  near(e.F, 5, 1e-12);
  near(e.theta, 233.13, 1e-2, "180 degrees from the resultant");
});

test("resolving along rotated axes", () => {
  const a = V.alongAxes(10, 30, 0);
  near(a.along, 8.6603, 1e-3);
  near(a.across, 5, 1e-12);
  const b = V.alongAxes(10, 30, 30);
  near(b.along, 10, 1e-12, "along the force's own direction it is the whole force");
  near(b.across, 0, 1e-12);
});

test("the angle between a force and a direction", () => {
  near(V.angleWith(1, 60, 30).angle, 30, 1e-9);
  near(V.angleWith(1, 0, 180).angle, 180, 1e-9);
  assert.equal(V.angleWith(0, 0, 90).ok, false, "a zero force has no direction");
});

test("the refusals in the sums", () => {
  assert.equal(V.resultant([]).ok, false);
  assert.equal(V.resultant([{ F: 1, theta: 0 }, { F: NaN, theta: 0 }]).ok, false);
  assert.match(V.resultant([{ F: 1, theta: 0 }, { F: NaN, theta: 0 }]).reason, /القوة 2/);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.VecLib = api/);
  for (const fn of ["components", "resultant", "equilibrant", "alongAxes"]) {
    assert.match(html, new RegExp("VecLib\\." + fn + "\\("), `page never calls VecLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
