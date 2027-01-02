// A small 3D engine for the canvas: points [x, y, z] with z up, a camera that walks around, and faces painted from the far ones to the near ones.
import { mix, shade, tint, clamp } from "../kit.js";

export const camera = (turn, tilt, { size = 60, x = 300, y = 270, far = 11 } = {}) => ([a, b, c]) => {
  const u = a * Math.cos(turn) - b * Math.sin(turn), d = a * Math.sin(turn) + b * Math.cos(turn), depth = -d * Math.cos(tilt) + c * Math.sin(tilt), k = far / (far - depth);
  return [x + size * u * k, y - size * (c * Math.cos(tilt) + d * Math.sin(tilt)) * k, depth, k];
};
const LAMP = [0.5, -0.6, 0.62];
export function paint(p, see, faces) { // faces: { at: [[x, y, z], ...], fill, alpha, edge }
  const seen = faces.map(f => { const q = f.at.map(see); return { ...f, q, depth: q.reduce((s, v) => s + v[2], 0) / q.length }; }).sort((a, b) => a.depth - b.depth);
  for (const { at, q, fill, alpha = 1, edge } of seen) {
    const [a, b, c] = at, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const light = Math.abs(n.reduce((s, v, i) => s + v * LAMP[i], 0)) / (Math.hypot(...n) || 1);
    p.at(0, 0, { alpha }, o => o.path(q.map(v => v.slice(0, 2)), { fill: mix(shade(fill, 0.35), tint(fill, 0.15), clamp(light)), color: edge, width: 1.5 }));
  }
}
export const ring = (r, z, n = 32) => Array.from({ length: n }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n), z]);
export const band = (low, high, o) => low.map((a, i) => { const j = (i + 1) % low.length; return { at: [a, low[j], high[j], high[i]], ...o }; }); // the wall between two rings
