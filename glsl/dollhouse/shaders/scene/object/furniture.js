const SCENE_OBJECT_FURNITURE = `

/** 丸いラグ。 */
Surface rug(vec3 p) {
  Surface s = velvet(sdCylinder(p - vec3(0.0, 0.010, 0.0), 0.010, 0.95), RUG_COL);
  s.id = ID_RUG;
  return s;
}

/** 丸テーブル（天板 + 幕板 + 4 本脚）。 */
Surface table(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.30, 0.0), vec3(0.56, 0.32, 0.56));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float top = sdCylinder(p - vec3(0.0, 0.55, 0.0), 0.035, 0.52);
  float apron = sdCylinder(p - vec3(0.0, 0.47, 0.0), 0.035, 0.44);
  vec3 q = p;
  q.xz = abs(q.xz) - vec2(0.36);  // 4 本脚をまとめて 1 本ぶんの計算にする
  float legs = sdCylinder(q - vec3(0.0, 0.24, 0.0), 0.24, 0.045);
  return wood(min(min(top, apron), legs), WOOD_MID);
}

/** 椅子（座面 + 背もたれ + 4 本脚 + クッション）。 */
Surface chair(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.38, -0.05), vec3(0.26, 0.44, 0.28));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float seat = sdRoundBox(p - vec3(0.0, 0.34, 0.0), vec3(0.20, 0.026, 0.20), 0.022);
  float back = sdRoundBox(p - vec3(0.0, 0.58, -0.18), vec3(0.19, 0.20, 0.026), 0.025);
  vec3 q = p;
  q.xz = abs(q.xz) - vec2(0.16);
  float legs = sdCylinder(q - vec3(0.0, 0.17, 0.0), 0.17, 0.028);

  Surface s = wood(min(min(seat, back), legs), WOOD_MID);
  Surface cushion = velvet(sdRoundBox(p - vec3(0.0, 0.375, 0.0), vec3(0.17, 0.018, 0.17), 0.03), CUSHION_COL);
  return opU(s, cushion);
}

/** 布張りのソファ。 */
Surface sofa(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.40, -0.02), vec3(0.72, 0.46, 0.40));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float base = sdRoundBox(p - vec3(0.0, 0.24, 0.0), vec3(0.60, 0.11, 0.29), 0.07);
  float back = sdRoundBox(p - vec3(0.0, 0.50, -0.24), vec3(0.60, 0.24, 0.06), 0.07);
  vec3 a = p;
  a.x = abs(a.x) - 0.54;
  float arms = sdRoundBox(a - vec3(0.0, 0.37, -0.02), vec3(0.06, 0.13, 0.27), 0.06);

  Surface s = velvet(smin(smin(base, back, 0.04), arms, 0.04), SOFA_COL);

  // 座面クッション 2 つ
  vec3 c = p;
  c.x = abs(c.x) - 0.26;
  s = opSU(s, velvet(sdRoundBox(c - vec3(0.0, 0.36, 0.01), vec3(0.22, 0.045, 0.24), 0.05), SOFA_COL * 1.12), 0.03);

  // 脚
  vec3 l = p;
  l.xz = abs(l.xz) - vec2(0.52, 0.21);
  return opU(s, wood(sdCylinder(l - vec3(0.0, 0.06, 0.0), 0.06, 0.034), WOOD_DARK));
}

/** 飾り棚。中をくり抜いて、中段の板と小物を入れる。 */
Surface shelf(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.52, 0.0), vec3(0.42, 0.56, 0.20));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float body = sdBox(p - vec3(0.0, 0.52, 0.0), vec3(0.38, 0.52, 0.16));
  body = max(body, -sdBox(p - vec3(0.0, 0.54, 0.06), vec3(0.33, 0.44, 0.16)));  // 前を開ける
  float board = sdBox(p - vec3(0.0, 0.54, 0.0), vec3(0.36, 0.02, 0.15));
  Surface s = wood(min(body, board), WOOD_MID);

  // 上段の本（色違いの薄い箱を並べる）
  vec3 b = p - vec3(-0.18, 0.75, 0.0);
  float slot = floor(b.x / 0.055 + 3.0);
  b.x = mod(b.x, 0.055) - 0.0275;
  float books = sdBox(b - vec3(0.0, 0.0, 0.0), vec3(0.021, 0.20, 0.09));
  books = max(books, sdBox(p - vec3(-0.12, 0.70, 0.0), vec3(0.14, 0.12, 0.10)));  // 並べる範囲を限定
  vec3 bookCol = palette(slot * 0.21, vec3(0.55), vec3(0.35), vec3(1.0), vec3(0.0, 0.33, 0.67));
  s = opU(s, plastic(books, bookCol));

  // 下段のかご
  s = opU(s, velvet(sdRoundBox(p - vec3(0.16, 0.20, 0.0), vec3(0.10, 0.08, 0.09), 0.03), vec3(0.80, 0.66, 0.44)));
  return s;
}

/** フロアランプ。シェードの中に点光源を置いている（LAMP_POS）。 */
Surface floorLamp(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.55, 0.0), vec3(0.22, 0.58, 0.22));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float foot = sdCylinder(p - vec3(0.0, 0.025, 0.0), 0.025, 0.15);
  float pole = sdCapsule(p, vec3(0.0, 0.02, 0.0), vec3(0.0, 1.00, 0.0), 0.020);
  Surface s = wood(min(foot, pole), WOOD_DARK);

  // シェード：円錐を上下で切って円錐台にする
  vec3 c = p - vec3(0.0, 1.32, 0.0);
  float shade = sdCone(c, 0.38, 0.55);
  shade = max(shade, -(c.y + 0.50));  // 下端
  shade = max(shade, c.y + 0.28);     // 上端
  Surface sh = surface(shade, LAMP_SHADE_COL);
  sh.roughness = 0.80;
  return opU(s, sh);
}

/** 観葉植物。 */
Surface plant(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.28, 0.0), vec3(0.26, 0.32, 0.26));
  if (bound > 0.3) return surface(bound, vec3(0.0));

  float pot = sdCylinder(p - vec3(0.0, 0.11, 0.0), 0.11, 0.14);
  pot = smin(pot, sdCylinder(p - vec3(0.0, 0.22, 0.0), 0.02, 0.15), 0.03);  // 鉢の縁
  Surface s = plastic(pot, vec3(0.80, 0.52, 0.40));

  float leaves = 1e9;
  for (int i = 0; i < 5; i++) {
    float a = float(i) * TAU / 5.0;
    vec3 c = vec3(cos(a) * 0.12, 0.36 + 0.05 * sin(float(i) * 2.1), sin(a) * 0.12);
    leaves = smin(leaves, sdEllipsoid(p - c, vec3(0.12, 0.085, 0.12)), 0.07);
  }
  leaves = smin(leaves, sdEllipsoid(p - vec3(0.0, 0.44, 0.0), vec3(0.11, 0.08, 0.11)), 0.07);
  return opU(s, velvet(leaves, vec3(0.34, 0.52, 0.30)));
}

/** テーブルの上のティーセット。 */
Surface teaSet(vec3 p) {
  float bound = sdBox(p - vec3(0.0, 0.06, 0.0), vec3(0.28, 0.10, 0.12));
  if (bound > 0.25) return surface(bound, vec3(0.0));

  // ポット（胴 + 注ぎ口 + 取っ手 + つまみ）
  vec3 q = p - vec3(0.0, 0.070, 0.0);
  float pot = sdEllipsoid(q, vec3(0.072, 0.066, 0.072));
  pot = smin(pot, sdCapsule(q, vec3(0.055, 0.005, 0.0), vec3(0.100, 0.050, 0.0), 0.013), 0.02);
  pot = min(pot, sdTorus((q - vec3(-0.082, 0.010, 0.0)).xzy, vec2(0.034, 0.010)));
  pot = min(pot, sdSphere(q - vec3(0.0, 0.070, 0.0), 0.017));
  Surface s = plastic(pot, vec3(0.97, 0.95, 0.91));

  // カップと受け皿（左右に 1 組ずつ）
  vec3 c = p;
  c.x = abs(c.x) - 0.175;
  float cup = opOnion(sdCylinder(c - vec3(0.0, 0.035, 0.0), 0.035, 0.042), 0.008);
  cup = max(cup, -sdCylinder(c - vec3(0.0, 0.078, 0.0), 0.020, 0.05));  // 上を開ける
  float saucer = sdCylinder(c - vec3(0.0, 0.006, 0.0), 0.006, 0.066);
  return opU(s, plastic(min(cup, saucer), vec3(0.98, 0.92, 0.90)));
}

`;