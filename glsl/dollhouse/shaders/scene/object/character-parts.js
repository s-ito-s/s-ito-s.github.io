const SCENE_OBJECT_CHARACTER_PARTS = `
// ローカル座標は「足元が原点、正面が +z」。身長はだいたい 1.3。

/** 胴（服）と足。 */
float bodyD(vec3 p) {
  float body = sdEllipsoid(p - vec3(0.0, 0.46, 0.0), vec3(0.25, 0.26, 0.23));
  body = smin(body, sdEllipsoid(p - vec3(0.0, 0.22, 0.0), vec3(0.29, 0.19, 0.26)), 0.14);
  return body;
}

float feetD(vec3 p) {
  vec3 q = opMirrorX(p);
  return sdEllipsoid(q - vec3(0.13, 0.07, 0.05), vec3(0.10, 0.07, 0.15));
}

float armsD(vec3 p) {
  vec3 q = opMirrorX(p);
  return sdCapsule(q, vec3(0.21, 0.55, 0.02), vec3(0.31, 0.31, 0.10), 0.075);
}

/** 頭（マズルつき）。 */
float headD(vec3 p) {
  float head = sdEllipsoid(p - vec3(0.0, 0.95, 0.0), vec3(0.30, 0.28, 0.29));
  head = smin(head, sdEllipsoid(p - vec3(0.0, 0.88, 0.21), vec3(0.15, 0.11, 0.13)), 0.10);
  return head;
}

/** 顔まわりの色（マズルとほっぺ）を毛色に混ぜる。 */
vec3 faceColor(vec3 p, vec3 fur, vec3 muzzle) {
  float m = smoothstep(0.17, 0.09, length((p - vec3(0.0, 0.88, 0.21)) * vec3(1.0, 1.1, 0.65)));
  vec3 col = mix(fur, muzzle, m);
  vec3 q = opMirrorX(p);
  float cheek = smoothstep(0.13, 0.05, length((q - vec3(0.21, 0.90, 0.17)) * vec3(1.0, 1.2, 0.8)));
  return mix(col, CHEEK_COL, cheek * 0.75);
}

/** 目と鼻。頭の表面からほんの少しだけ出す。 */
Surface faceParts(vec3 p) {
  vec3 q = opMirrorX(p);
  Surface eyes = surface(sdSphere(q - vec3(0.135, 1.00, 0.215), 0.050), EYE_COL);
  eyes.roughness = 0.12;  // 目だけつやつやにする
  Surface nose = plastic(sdSphere(p - vec3(0.0, 0.905, 0.300), 0.045), NOSE_COL);
  return opU(eyes, nose);
}

/** 胴 + 足 + 腕 + 頭 をまとめた共通の体。 */
Surface critterBase(vec3 p, vec3 fur, vec3 cloth, vec3 muzzle) {
  Surface body = velvet(bodyD(p), cloth);
  Surface feet = velvet(feetD(p), fur * 0.92);
  Surface arms = velvet(armsD(p), fur);
  Surface head = velvet(headD(p), faceColor(p, fur, muzzle));

  Surface s = opSU(body, feet, 0.05);
  s = opSU(s, arms, 0.06);
  s = opSU(s, head, 0.05);
  return opU(s, faceParts(p));
}
`;