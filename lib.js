(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.VecLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var D2R = Math.PI / 180;
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function clean(v) { return Math.abs(v) < 1e-12 ? 0 : v; }

  // A force of magnitude F at angle theta from the positive x-axis, in degrees.
  function components(F, theta) {
    if (!fin(F)) return { ok: false, reason: 'The magnitude must be a number.' };
    if (!fin(theta)) return { ok: false, reason: 'The angle must be a number of degrees.' };
    var t = theta * D2R;
    return { ok: true, F: F, theta: theta, fx: clean(F * Math.cos(t)), fy: clean(F * Math.sin(t)) };
  }

  // Add up a list of forces given as {F, theta}.
  function resultant(list) {
    if (!list || !list.length) return { ok: false, reason: 'Give at least one force.' };
    var fx = 0, fy = 0, i;
    for (i = 0; i < list.length; i++) {
      var c = components(list[i].F, list[i].theta);
      if (!c.ok) return { ok: false, reason: 'Force ' + (i + 1) + ': ' + c.reason };
      fx += c.fx; fy += c.fy;
    }
    var mag = Math.sqrt(fx * fx + fy * fy);
    // the angle is measured from the positive x-axis, 0 to 360, so the quadrant is never lost
    var angle = mag === 0 ? null : (Math.atan2(fy, fx) / D2R + 360) % 360;
    return { ok: true, fx: clean(fx), fy: clean(fy), magnitude: mag, angle: angle, count: list.length };
  }

  // The single force that would hold the given ones in equilibrium.
  function equilibrant(list) {
    var r = resultant(list);
    if (!r.ok) return r;
    return { ok: true, F: r.magnitude, theta: r.angle === null ? null : (r.angle + 180) % 360, of: r };
  }

  // Resolve a force along two perpendicular directions rotated by phi degrees.
  function alongAxes(F, theta, phi) {
    var c = components(F, theta);
    if (!c.ok) return c;
    if (!fin(phi)) return { ok: false, reason: 'The rotation must be a number of degrees.' };
    var p = phi * D2R;
    var along = c.fx * Math.cos(p) + c.fy * Math.sin(p);
    var across = -c.fx * Math.sin(p) + c.fy * Math.cos(p);
    return { ok: true, along: clean(along), across: clean(across), F: F };
  }

  // The angle between a force and a direction, 0 to 180 degrees.
  function angleWith(F, theta, dir) {
    var c = components(F, theta);
    if (!c.ok) return c;
    if (!fin(dir)) return { ok: false, reason: 'The direction must be a number of degrees.' };
    var d = dir * D2R, dot = c.fx * Math.cos(d) + c.fy * Math.sin(d);
    var mag = Math.sqrt(c.fx * c.fx + c.fy * c.fy);
    if (mag === 0) return { ok: false, reason: 'A force of zero has no direction.' };
    var cosang = Math.max(-1, Math.min(1, dot / mag));
    return { ok: true, angle: Math.acos(cosang) / D2R };
  }

  function fmt(n, dp) {
    if (!fin(n)) return '—';
    var p = Math.pow(10, dp === undefined ? 2 : dp);
    var r = Math.round(n * p) / p;
    return String(Object.is(r, -0) ? 0 : r);
  }

  return { components: components, resultant: resultant, equilibrant: equilibrant, alongAxes: alongAxes, angleWith: angleWith, fmt: fmt };
});
