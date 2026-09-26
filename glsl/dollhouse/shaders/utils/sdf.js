const UTILS_SDF = `
// 符号付き距離関数（SDF）のプリミティブと演算子。
// 参考: https://iquilezles.org/articles/distfunctions/

////////////////////////////////////////////////////////////////////////////////
// primitives
////////////////////////////////////////////////////////////////////////////////

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

/** 楕円体。厳密ではないが安全側（距離を過小評価する）の近似。 */
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  return sdBox(p, b - r) - r;
}

float sdBoxFrame(vec3 p, vec3 b, float e) {
  p = abs(p) - b;
  vec3 q = abs(p + e) - e;
  return min(min(
    length(max(vec3(p.x, q.y, q.z), 0.0)) + min(max(p.x, max(q.y, q.z)), 0.0),
    length(max(vec3(q.x, p.y, q.z), 0.0)) + min(max(q.x, max(p.y, q.z)), 0.0)),
    length(max(vec3(q.x, q.y, p.z), 0.0)) + min(max(q.x, max(q.y, p.z)), 0.0));
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdCylinder(vec3 p, float h, float r) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

float sdCone(vec3 p, float angle, float h) {
  vec2 c = vec2(sin(angle), cos(angle));
  vec2 q = h * vec2(c.x / c.y, -1.0);
  vec2 w = vec2(length(p.xz), p.y);
  vec2 a = w - q * clamp(dot(w, q) / dot(q, q), 0.0, 1.0);
  vec2 b = w - q * vec2(clamp(w.x / q.x, 0.0, 1.0), 1.0);
  float k = sign(q.y);
  float d = min(dot(a, a), dot(b, b));
  float s = max(k * (w.x * q.y - w.y * q.x), k * (w.y - q.y));
  return sqrt(d) * sign(s);
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

float sdHexPrism(vec3 p, vec2 h) {
  const vec3 k = vec3(-0.8660254, 0.5, 0.57735);
  p = abs(p);
  p.xy -= 2.0 * min(dot(k.xy, p.xy), 0.0) * k.xy;
  vec2 d = vec2(
    length(p.xy - vec2(clamp(p.x, -k.z * h.x, k.z * h.x), h.x)) * sign(p.y - h.x),
    p.z - h.y);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

/** 法線 n、原点からの距離 h の平面。 */
float sdPlane(vec3 p, vec3 n, float h) {
  return dot(p, normalize(n)) + h;
}


////////////////////////////////////////////////////////////////////////////////
// Boolean ops
////////////////////////////////////////////////////////////////////////////////

float opUnion(float a, float b)        { return min(a, b); }
float opSubtraction(float a, float b)  { return max(-a, b); }  // a を b から削る
float opIntersection(float a, float b) { return max(a, b); }

/** 多項式スムーズ min。k は滑らかさ。 */
float smin(float a, float b, float k) {
  float h = sat(0.5 + 0.5 * (b - a) / k);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

/** 表面に厚み t のシェルを作る。 */
float opOnion(float d, float t) {
  return abs(d) - t;
}


////////////////////////////////////////////////////////////////////////////////
// Domain ops
////////////////////////////////////////////////////////////////////////////////

/** 間隔 c で無限に繰り返す。 */
vec3 opRep(vec3 p, vec3 c) {
  return p - c * round(p / c);
}

/** 間隔 c で繰り返しつつ、-l..l の範囲に限定する。 */
vec3 opRepLim(vec3 p, float c, vec3 l) {
  return p - c * clamp(round(p / c), -l, l);
}

/** 原点付近を長さ h だけ引き伸ばす（距離は正確なまま）。 */
vec3 opElongate(vec3 p, vec3 h) {
  return p - clamp(p, -h, h);
}

/** Y 軸まわりにねじる。 */
vec3 opTwist(vec3 p, float k) {
  p.xz *= rot2(k * p.y);
  return p;
}

/** Y 軸方向に曲げる。 */
vec3 opBend(vec3 p, float k) {
  p.xy *= rot2(k * p.x);
  return p;
}

/** X についての鏡像（p.x = abs(p.x)）。 */
vec3 opMirrorX(vec3 p) {
  p.x = abs(p.x);
  return p;
}
`