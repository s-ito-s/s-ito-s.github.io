const SCENE_OBJECT_SQUIRREL = `

/** 小さくて丸みのある耳。 */
Surface squirrelEars(vec3 p) {
  vec3 q = opMirrorX(p) - vec3(0.15, 1.13, -0.02);
  q.xy *= rot2(0.30);
  vec3 e = vec3(q.x / 0.70, q.y, q.z / 0.55);
  float outer = sdCapsule(e, vec3(0.0), vec3(0.0, 0.13, 0.0), 0.135) * 0.55;
  float inner = sdCapsule(e - vec3(0.0, 0.0, 0.10), vec3(0.0, 0.02, 0.0), vec3(0.0, 0.10, 0.0), 0.080) * 0.55;
  return opU(velvet(outer, SQ_FUR), velvet(inner, SQ_INNER));
}

/** しっぽの芯の曲線（2 次ベジエ）。腰の後ろ -> 背中の後ろ -> 先は頭の高さまで。 */
vec3 tailSpine(float t) {
  vec3 a = vec3(0.0, 0.20, -0.20);
  vec3 b = vec3(0.0, 0.50, -0.58);
  vec3 c = vec3(0.0, 0.94, -0.44);
  return mix(mix(a, b, t), mix(b, c, t), t);
}

/** 球を連ねたふさふさのしっぽ。横方向は少しつぶす。 */
float squirrelTailD(vec3 p, float sway) {
  const float squash = 0.66;
  vec3 q = vec3(p.x / squash, p.y, p.z);
  float d = 1e9;
  for (int i = 0; i < 12; i++) {
    float t = float(i) / 11.0;
    vec3 c = tailSpine(t);
    c.x += sway * t * t;                 // 先ほど大きく揺れる
    c.z += 0.05 * sway * t;
    float r = 0.085 + 0.085 * sin(PI * (0.25 + 0.62 * t));
    d = smin(d, sdSphere(q - c, r), 0.13);
  }
  return d * squash;
}

Surface squirrel(vec3 p) {
  float bound = sdSphere(p - vec3(0.0, 0.75, -0.12), 1.05);
  if (bound > 0.5) return surface(bound, vec3(0.0));

  Surface s = critterBase(p, SQ_FUR, SQ_CLOTH, SQ_MUZZ);
  s = opU(s, squirrelEars(p));

  // ふさふさのしっぽ
  Surface tail = velvet(squirrelTailD(p, 0.05 * sin(u_time * 1.3)), SQ_FUR * 1.15);
  s = opSU(s, tail, 0.06);

  // サロペットの肩ひも
  vec3 q = opMirrorX(p);
  float strap = sdCapsule(q, vec3(0.10, 0.50, 0.20), vec3(0.13, 0.66, 0.06), 0.030);
  s = opU(s, velvet(strap, SQ_CLOTH));
  return s;
}
`;