const UTILS_RAYMARCH = `
// レイマーチングの中核。
// map() 関数はこのファイルを読み込む前に定義する必要がある。

/** 
 * uniform のカメラからピクセル座標のレイを作る。
 * @param fragCoord フラグメントの座標
 * @return レイ
 */
Ray cameraRay(vec2 fragCoord) {
  vec2 screenPos = (2.0 * fragCoord - u_resolution) / u_resolution.y;

  // Camera
  vec3 cameraPos    = u_cameraPos;
  vec3 cameraTarget = u_targetPos;
  vec3 cameraDir    = normalize(cameraTarget - cameraPos); 
  vec3 cameraSide   = normalize(cross(cameraDir, vec3(0.0, 1.0, 0.0)));
  vec3 cameraUp     = normalize(cross(cameraSide, cameraDir));

  // Calc Ray
  float focusLength = 2.0;
  vec3 rayDir = normalize(cameraSide*screenPos.x + cameraUp*screenPos.y + cameraDir*focusLength);
  return Ray(cameraPos, rayDir);
}

/**
 * レイマーチングのメイン関数。
 * ro: レイの原点
 * rd: レイの方向
 * tMin: レイの開始距離
 * tMax: レイの最大距離
 * @return ヒット情報
 */
Hit raymarch(vec3 ro, vec3 rd, float tMin, float tMax) {
  Hit h;
  h.hit = false;
  h.t = tMin;
  h.steps = 0;
  h.surf = surface(tMax, vec3(0.0));

  for (int i = 0; i < RM_MAX_STEPS; i++) {
    h.steps = i + 1;
    vec3 p = ro + rd * h.t;
    Surface s = map(p);
    // 遠くではしきい値を緩め、無駄なステップを減らす
    float eps = RM_SURF_DIST * max(1.0, h.t);
    if (s.d < eps) {
      h.hit = true;
      h.surf = s;
      h.pos = p;
      return h;
    }
    h.t += s.d;
    if (h.t > tMax) break;
  }
  h.pos = ro + rd * h.t;
  return h;
}

/**
 * tMin と tMax を省略した簡易版。
 * @param ro レイの原点
 * @param rd レイの方向
 * @return ヒット情報
 */
Hit raymarch(vec3 ro, vec3 rd) {
  return raymarch(ro, rd, 0.0, RM_MAX_DIST);
}

/**
 * map() の距離だけを返すラッパー。
 * @param p サンプル位置
 * @return 距離
 */
float mapDist(vec3 p) {
  return map(p).d;
}

/** 
 * 四面体サンプリングによる法線。
 * @param p サンプル位置
 * @return 法線ベクトル
 */
vec3 calcNormal(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 0.5773 * RM_NORMAL_EPS;
  return normalize(
    e.xyy * mapDist(p + e.xyy) +
    e.yyx * mapDist(p + e.yyx) +
    e.yxy * mapDist(p + e.yxy) +
    e.xxx * mapDist(p + e.xxx));
}

/** 
 * ソフトシャドウ。k が大きいほど影の縁が硬くなる。
 * @param ro レイの原点
 * @param rd レイの方向
 * @param tMin レイの開始距離
 * @param tMax レイの最大距離
 * @param k シャドウの硬さ
 */
float softShadow(vec3 ro, vec3 rd, float tMin, float tMax, float k) {
  float res = 1.0;
  float t = tMin;
  float ph = 1e20;
  for (int i = 0; i < 48; i++) {
    float d = mapDist(ro + rd * t);
    // 前ステップとの距離から遮蔽の近さを推定する
    float y = d * d / (2.0 * ph);
    float dist = sqrt(max(d * d - y * y, 0.0));
    res = min(res, k * dist / max(t - y, EPS));
    ph = d;
    t += clamp(d, 0.01, 0.5);
    if (res < 0.002 || t > tMax) break;
  }
  return sat(res);
}

/** 
 * 距離場から求めるアンビエントオクルージョン。
 * @param p サンプル位置
 * @param n 法線
 */
float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.01 + 0.12 * float(i) / 4.0;
    float d = mapDist(p + n * h);
    occ += (h - d) * sca;
    sca *= 0.85;
  }
  return sat(1.0 - 2.0 * occ);
}
`;