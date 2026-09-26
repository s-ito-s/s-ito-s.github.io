const UTILS_COMMON = `
// 共通の変数と汎用ユーティリティ。

////////////////////////////////////////////////////////////////////////////////
// constants
////////////////////////////////////////////////////////////////////////////////

const float PI     = 3.14159265359;
const float TAU    = 6.28318530718;
const float EPS    = 1e-4;
const float INF    = 1e9;


////////////////////////////////////////////////////////////////////////////////
// math
////////////////////////////////////////////////////////////////////////////////

float sat(float x) { return clamp(x, 0.0, 1.0); }
vec2  sat(vec2 x)  { return clamp(x, 0.0, 1.0); }
vec3  sat(vec3 x)  { return clamp(x, 0.0, 1.0); }

float remap(float x, float a, float b, float c, float d) {
  return c + (d - c) * (x - a) / (b - a);
}

/** 2D 回転行列。p *= rot2(a) の形で使う。 */
mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

/** 任意軸まわりの回転行列。 */
mat3 rot3(vec3 axis, float angle) {
  vec3 a = normalize(axis);
  float s = sin(angle), c = cos(angle), t = 1.0 - c;
  return mat3(
    t * a.x * a.x + c,       t * a.x * a.y - s * a.z, t * a.x * a.z + s * a.y,
    t * a.x * a.y + s * a.z, t * a.y * a.y + c,       t * a.y * a.z - s * a.x,
    t * a.x * a.z - s * a.y, t * a.y * a.z + s * a.x, t * a.z * a.z + c
  );
}


////////////////////////////////////////////////////////////////////////////////
// hash / noise
////////////////////////////////////////////////////////////////////////////////

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  return fract(p * (p + p));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

/** 3D value noise（-1..1 ではなく 0..1）。 */
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0, 0, 0)), hash13(i + vec3(1, 0, 0)), f.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

/** value noise を重ねた fbm。 */
float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    sum += amp * noise3(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return sum;
}


////////////////////////////////////////////////////////////////////////////////
// color
////////////////////////////////////////////////////////////////////////////////

/** iq のコサインパレット。 */
vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
  return a + b * cos(TAU * (c * t + d));
}

/** ACES 風のトーンマッピング。 */
vec3 tonemapACES(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return sat((x * (a * x + b)) / (x * (c * x + d) + e));
}

vec3 linearToSRGB(vec3 c) {
  return pow(max(c, 0.0), vec3(1.0 / 2.2));
}

/** バンディングを散らすための微小ディザ。 */
vec3 dither(vec3 color, vec2 fragCoord) {
  return color + (hash12(fragCoord + fract(u_time)) - 0.5) / 255.0;
}
`;
