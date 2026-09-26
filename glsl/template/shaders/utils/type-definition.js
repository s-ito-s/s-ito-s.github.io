const UTILS_TYPE_DEFINITION = `

////////////////////////////////////////////////////////////////////////////////
// type definitions
////////////////////////////////////////////////////////////////////////////////

/** 
 * レイの情報を保持する構造体
 * origin: レイの始点
 * dir: レイの方向（正規化されていることが前提）
 */
struct Ray { 
  vec3 origin;
  vec3 dir;
};

/** 
 * シーン上の 1 点の情報。
 * d = SDF の距離
 * それ以外はマテリアル。 
 **/
struct Surface {
  float d;
  vec3  albedo;
  float roughness;
  float metallic;
  float id; // マテリアル ID。シェーディング側で分岐したいときに使う
};

/** 
 * レイの当たり結果。
 */
struct Hit {
  bool    hit;
  float   t; // ro からの距離
  vec3    pos;
  Surface surf;
  int     steps;
};


////////////////////////////////////////////////////////////////////////////////
// type helpers
////////////////////////////////////////////////////////////////////////////////

/**
 * Surface 構造体を簡単に生成するための関数。
 **/
Surface surface(float d, vec3 albedo) {
  return Surface(d, albedo, 0.5, 0.0, 0.0);
}

/** 
 * 距離の小さい方（= 手前）のマテリアルを採用する union。 
 **/
Surface opU(Surface a, Surface b) {
  // 構造体の三項演算子は WebGL では使えないので if で分岐する
  if (a.d < b.d) return a;
  return b;
}

/** 
 * スムーズ union。マテリアルも距離差に応じて補間する。 
 **/
Surface opSU(Surface a, Surface b, float k) {
  float h = sat(0.5 + 0.5 * (b.d - a.d) / k);
  Surface s;
  s.d         = mix(b.d, a.d, h) - k * h * (1.0 - h);
  s.albedo    = mix(b.albedo, a.albedo, h);
  s.roughness = mix(b.roughness, a.roughness, h);
  s.metallic  = mix(b.metallic, a.metallic, h);
  s.id        = a.d < b.d ? a.id : b.id;  // ID は近い方をそのまま引き継ぐ
  return s;
}
`;

