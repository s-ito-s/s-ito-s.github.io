const SCENE_SHADE = `

////////////////////////////////////////////////////////////////////////////////
// Functions related to shading and lighting calculations
////////////////////////////////////////////////////////////////////////////////

/** 毛羽の細かい粒。2 オクターブだけ重ねる。 */
float grain(vec3 p) {
  return noise3(p) * 0.65 + noise3(p * 2.7 + 11.3) * 0.35;
}

/** 粒ノイズの勾配で法線を傾け、起毛のざらつきを出す。 */
vec3 flockNormal(vec3 p, vec3 n, float amount) {
  float e = 0.004;
  float f0 = grain(p * FLOCK_FREQ);
  vec3 g = vec3(grain((p + vec3(e, 0.0, 0.0)) * FLOCK_FREQ),
                grain((p + vec3(0.0, e, 0.0)) * FLOCK_FREQ),
                grain((p + vec3(0.0, 0.0, e)) * FLOCK_FREQ)) - f0;
  g -= n * dot(n, g);  // 接平面の成分だけ残す（面の向き自体は変えない）
  return normalize(n - g * (amount * FLOCK_BUMP / e));
}

/** 
 * 法線を歪ませないベースの反射率を得るためのフレネル項。
 * @param cosTheta 法線と視線の角度の余弦
 * @param f0 ベースの反射率
 */
float fresnelSchlick(float cosTheta, float f0) {
  return f0 + (1.0 - f0) * pow(1.0 - sat(cosTheta), 5.0);
}


////////////////////////////////////////////////////////////////////////////////
// shading functions
////////////////////////////////////////////////////////////////////////////////

vec3 shade(vec3 rd, Hit h) {
  vec3 p = h.pos;
  vec3 n = calcNormal(p);
  vec3 v = -rd;
  Surface s = h.surf;

  // 模様は当たった点でだけ計算する（map の中で毎回やると重い）
  if (s.id == ID_FLOOR) {
    // 板の継ぎ目と木目
    float u = p.x * 3.0;
    float seam = smoothstep(0.0, 0.05, fract(u)) * smoothstep(1.0, 0.95, fract(u));
    s.albedo *= 0.90 + 0.18 * hash11(floor(u));                       // 板ごとの色の違い
    s.albedo *= 0.92 + 0.16 * noise3(vec3(p.x * 26.0, 0.0, p.z * 3.0));  // 木目
    s.albedo *= mix(0.55, 1.0, seam);
  } else if (s.id == ID_WALL) {
    // 縦じまの壁紙（壁の向きに合わせて軸を選ぶ）
    float u = abs(n.x) > 0.5 ? p.z : p.x;
    float stripe = smoothstep(0.42, 0.58, fract(u * 3.0));
    s.albedo = mix(vec3(0.94, 0.90, 0.83), vec3(0.84, 0.78, 0.68), stripe);
  } else if (s.id == ID_WOOD) {
    s.albedo *= 0.90 + 0.20 * noise3(p * vec3(34.0, 7.0, 34.0));
  } else if (s.id == ID_RUG) {
    // 縁取りのある丸いラグ。模様を付けたあとは起毛として扱う
    float r = length(p.xz - RUG_POS.xz);
    float ring = smoothstep(0.76, 0.80, r) - smoothstep(0.86, 0.90, r);
    s.albedo = mix(s.albedo, vec3(0.74, 0.52, 0.46), ring + 0.5 * smoothstep(0.34, 0.28, r));
    s.id = ID_FLOCK;
  }

  float fuzz = 0.0;
  if (s.id == ID_FLOCK) {
    // 遠くでは粒がピクセルより細かくなってチラつくので弱めていく
    fuzz = 1.0 - smoothstep(2.5, 14.0, h.t);
    n = flockNormal(p, n, fuzz);
    // 毛の粒ごとの色ムラ
    s.albedo *= 1.0 + 0.30 * fuzz * (grain(p * FLOCK_FREQ * 2.6) - 0.5);
  }

  float ao = calcAO(p, n);

  // 窓から差し込む日ざし。起毛は毛の隙間に光が回り込むので、明暗の境目をなだらかにする
  float wrap = FLOCK_WRAP * fuzz;
  float ndl = sat((dot(n, SUN_DIR) + wrap) / (1.0 + wrap));
  float sha = ndl > 0.0 ? softShadow(p + n * 0.004, SUN_DIR, 0.03, 10.0, 8.0) : 0.0;

  vec3 col = s.albedo * SUN_COLOR * ndl * sha;
  vec3 hv = normalize(SUN_DIR + v);
  float spec = pow(sat(dot(n, hv)), mix(256.0, 8.0, s.roughness));
  col += SUN_COLOR * spec * sha * mix(0.05, 1.0, s.metallic) * (1.0 - s.roughness);

  // 開いている手前側から入る回り込みの光（影は落とさない）
  col += s.albedo * FILL_COLOR * sat(dot(n, FILL_DIR)) * (0.35 + 0.65 * ao);

  // ランプの点光源
  vec3 ld = LAMP_POS - p;
  float ldist = length(ld);
  col += s.albedo * LAMP_COLOR * sat(dot(n, ld / max(ldist, EPS))) * ao / (1.0 + 4.0 * ldist * ldist);

  // 環境光（窓からの空の色と、床からの照り返し）
  col += s.albedo * SKY_COLOR * (0.55 + 0.45 * n.y) * ao * 0.26;
  col += s.albedo * BOUNCE_COL * (0.5 - 0.5 * n.y) * ao * 0.30;

  // 縁の毛羽立ち。視線に対して寝た面ほど毛が立って見え、光を拾って白っぽくなる
  float rim = pow(sat(1.0 - dot(n, v)), 3.0);
  col += s.albedo * SKY_COLOR * rim * s.roughness * 0.22 * ao;
  col += s.albedo * SUN_COLOR * rim * fuzz * 0.30 * sha;

  // 日なたで毛先がちらちら光る
  float sparkle = smoothstep(0.62, 0.88, grain(p * FLOCK_FREQ * 1.7));
  col += SUN_COLOR * sparkle * fuzz * ndl * sha * 0.10;

  // 弱い反射
  float fres = fresnelSchlick(dot(n, v), mix(0.04, 0.9, s.metallic));
  col += background(reflect(rd, n)) * fres * ao * (1.0 - s.roughness) * 0.6;

  return col * 0.5;  
}
`