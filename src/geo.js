// Geometry helpers: tapered limbs, turned shapes, heads and hair made from a sphere and a radius function.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { smooth } from './mat.js';
export { mergeGeometries, mergeVertices };

export function limb(r1, r2, L, seg = 14) {
  // from y=0 to y=L with round ends
  const p = [];
  for (let i = 0; i <= 5; i++) {
    const a = -Math.PI / 2 + ((i / 5) * Math.PI) / 2;
    p.push(new T.Vector2(Math.max(0.0001, Math.cos(a) * r1), Math.sin(a) * r1));
  }
  for (let i = 0; i <= 5; i++) {
    const a = ((i / 5) * Math.PI) / 2;
    p.push(new T.Vector2(Math.max(0.0001, Math.cos(a) * r2), L + Math.sin(a) * r2));
  }
  return new T.LatheGeometry(p, seg);
}
export function turned(pts, { seg = 28, sx = 1, sz = 1, smoothN = 24 } = {}) {
  const c = new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(Math.max(0.0005, r), y)));
  const g = new T.LatheGeometry(
    c.getPoints(smoothN).map((v) => new T.Vector2(Math.max(0.0005, v.x), v.y)),
    seg,
  );
  g.scale(sx, 1, sz);
  g.computeVertexNormals();
  return g;
}
export function rbox(w, h, d, r = 0.04, s = 3) {
  // rounded box
  const g = new T.BoxGeometry(w, h, d, s * 2, s * 2, s * 2),
    p = g.attributes.position,
    v = new T.Vector3(),
    q = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    q.set(
      Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)),
      Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)),
      Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)),
    );
    v.sub(q);
    if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r);
    v.add(q);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
export function paint(g, color) {
  // give every vertex one color (for merging)
  const c = new T.Color(color),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(a, 3));
  return g;
}
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => {
  const m = new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s),
  );
  g.applyMatrix4(m);
  return g;
};

// Head surface: direction -> point. o: {w,h,d,jaw,cheek,chin}
export function headPoint(d, o, out = new T.Vector3()) {
  if (o.can) {
    // SWEET: a rounded can, a little wider at the top
    const { r, h, t } = o.can,
      n = 7,
      k = 1 / ((Math.hypot(d.x, d.z) / r) ** n + (Math.abs(d.y) / h) ** n) ** (1 / n),
      y = d.y * k,
      w = 1 + t * (y / h);
    return out.set(d.x * k * w, y, d.z * k * w);
  }
  const az = Math.atan2(d.x, d.z),
    el = Math.asin(Math.max(-1, Math.min(1, d.y))),
    low = smooth(0.05, 1, -d.y);
  let k = 1 + o.cheek * Math.exp(-((Math.abs(az) - 0.6) ** 2) / 0.16 - (el + 0.34) ** 2 / 0.1);
  k += (o.chin ?? 0) * Math.exp(-(az * az) / 0.1 - (el + 0.86) ** 2 / 0.05);
  const j = 1 - o.jaw * low;
  return out.set(d.x * o.w * j * k, d.y * o.h * k, d.z * o.d * (1 - o.jaw * 0.35 * low) * k);
}
function ballDirs(ws, hs) {
  const g = new T.SphereGeometry(1, ws, hs);
  return g;
}
export function headGeo(R, o) {
  const g = ballDirs(64, 48),
    p = g.attributes.position,
    n = p.count,
    dir = new Float32Array(n * 3),
    v = new T.Vector3(),
    q = new T.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i).normalize();
    dir.set([v.x, v.y, v.z], i * 3);
    headPoint(v, o, q);
    p.setXYZ(i, q.x * R, q.y * R, q.z * R);
  }
  g.setAttribute('aDir', new T.BufferAttribute(dir, 3));
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-5);
  m.computeVertexNormals();
  return m;
}
export function hairGeo(R, o, rf, ws = 112, hs = 72) {
  // rf(az, el, d) -> radius multiplier
  const g = ballDirs(ws, hs),
    p = g.attributes.position,
    v = new T.Vector3(),
    q = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    headPoint(v, o, q);
    const az = Math.atan2(v.x, v.z),
      el = Math.asin(Math.max(-1, Math.min(1, v.y)));
    const r = rf(az, el, v);
    q.multiplyScalar(R * (Array.isArray(r) ? r[0] : r));
    if (Array.isArray(r)) q.y += r[1] * R;
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-5);
  m.computeVertexNormals();
  return m;
}
