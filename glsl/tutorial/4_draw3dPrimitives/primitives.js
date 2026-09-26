/**
 * sphere distance function
 * @param {{x: number, y: number, z: number}} pos - The position of the point.
 * @param {number} radius - The radius of the sphere.
 * @returns {number} The signed distance from the point to the sphere.
 */
function sphere(pos, radius) {
  return length(pos) - radius;
}

/**
 * box distance function
 * @param {{x: number, y: number, z: number}} pos - The position of the point.
 * @param {{x: number, y: number, z: number}} size - The half-size of the box.
 * @returns {number} The signed distance from the point to the box.
 */
function box(pos, size) {
  const q = { x: Math.abs(pos.x) - size.x, y: Math.abs(pos.y) - size.y, z: Math.abs(pos.z) - size.z };
  return length({
    x: Math.max(q.x, 0),
    y: Math.max(q.y, 0),
    z: Math.max(q.z, 0)
  }) + Math.min(Math.max(q.x, Math.max(q.y, q.z)), 0);
}

/**
 * ellipsoid distance function
 * @param {{x: number, y: number, z: number}} pos - The position of the point.
 * @param {{x: number, y: number, z: number}} r - The radii of the ellipsoid.
 * @returns {number} The signed distance from the point to the ellipsoid.
 */
function ellipsoid(pos, r) {
  const k0 = length({ x: pos.x / r.x, y: pos.y / r.y, z: pos.z / r.z });
  const k1 = length({ x: pos.x / r.x / r.x, y: pos.y / r.y / r.y, z: pos.z / r.z / r.z });
  return k0 * (k0 - 1.0) / k1;
}

/**
 * capsule distance function
 * @param {{x: number, y: number, z: number}} pos - The position of the point.
 * @param {{x: number, y: number, z: number}} a - The first endpoint of the capsule segment.
 * @param {{x: number, y: number, z: number}} b - The second endpoint of the capsule segment.
 * @param {number} radius - The radius of the capsule.
 * @returns {number} The signed distance from the point to the capsule.
 */
function capsule(pos, a, b, radius) {
  const pa = sub(pos, a);
  const ba = sub(b, a);
  const h = Math.max(0, Math.min(1, dot(pa, ba) / dot(ba, ba)));
  return length(sub(pa, scale(ba, h))) - radius;
}