const SCENE_OBJECT_RABBIT = `

/** 長い耳。根元でわずかに揺れる。*/
Surface rabbitEars(vec3 p, float wiggle) {
  vec3 q = opMirrorX(p) - vec3(0.10, 1.12, -0.03);
  q.xy *= rot2(0.19);            // 外側へ少し倒す
  q.yz *= rot2(0.10 + wiggle);   // 前後にぴくぴく

  // x と z を縮めた空間で評価し、縮小率の最小値を掛けて距離を安全側に保つ
  vec3 e = vec3(q.x / 0.60, q.y, q.z / 0.72);
  float outer = sdCapsule(e, vec3(0.0), vec3(0.0, 0.44, 0.0), 0.145) * 0.60;
  float inner = sdCapsule(e - vec3(0.0, 0.0, 0.075), vec3(0.0, 0.06, 0.0), vec3(0.0, 0.40, 0.0), 0.085) * 0.60;

  return opU(velvet(outer, RABBIT_FUR), velvet(inner, RABBIT_INNER));
}

Surface rabbit(vec3 p) {
  // バウンディング球。遠くにいる間は中身を評価しない（安全側の下限距離を返す）
  float bound = sdSphere(p - vec3(0.0, 0.80, 0.0), 1.00);
  if (bound > 0.5) return surface(bound, vec3(0.0));

  Surface s = critterBase(p, RABBIT_FUR, RABBIT_CLOTH, RABBIT_MUZZ);
  s = opU(s, rabbitEars(p, 0.07 * sin(u_time * 1.7)));

  // まるいしっぽ
  s = opSU(s, velvet(sdSphere(p - vec3(0.0, 0.28, -0.27), 0.105), RABBIT_MUZZ), 0.04);
  // 首もとのリボン
  vec3 c = p - vec3(0.0, 0.70, 0.17);
  vec3 q = opMirrorX(c);
  float loops = sdEllipsoid(q - vec3(0.085, 0.0, 0.0), vec3(0.080, 0.058, 0.048));
  float ribbon = smin(loops, sdSphere(c, 0.042), 0.03);
  s = opU(s, velvet(ribbon, RABBIT_INNER));
  return s;
}
`;