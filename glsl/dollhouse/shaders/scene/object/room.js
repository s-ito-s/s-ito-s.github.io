const SCENE_OBJECT_ROOM = `

// 床は x∈[-ROOM_X, ROOM_X] / z∈[-ROOM_Z, ROOM_Z]。奥（-z）と左（-x）に壁があり、
// 手前と右は開いている（ドールハウスの断面）。窓は奥の壁にあけてある。

Surface room(vec3 p) {
  // 床（板状にして外にはみ出させない。窓の外に床が見えてしまうため）
  Surface res = surface(sdBox(p - vec3(0.0, -0.08, 0.0), vec3(ROOM_X, 0.08, ROOM_Z)),
                        vec3(0.60, 0.42, 0.27));
  res.roughness = 0.45;
  res.id = ID_FLOOR;

  // 奥の壁（窓の穴をくり抜く）と左の壁
  float back = sdBox(p - vec3(0.0, ROOM_H * 0.5, -ROOM_Z - 0.08), vec3(ROOM_X + 0.08, ROOM_H * 0.5, 0.08));
  back = max(back, -sdBox(p - WIN_C, vec3(WIN_R, 0.4)));
  float left = sdBox(p - vec3(ROOM_X + 0.08, ROOM_H * 0.5, 0.0), vec3(0.08, ROOM_H * 0.5, ROOM_Z + 0.08));
  Surface walls = surface(min(back, left), vec3(0.93, 0.90, 0.84));
  walls.roughness = 0.85;
  walls.id = ID_WALL;
  res = opU(res, walls);

  // 幅木
  float skirt = min(sdBox(p - vec3(0.0, 0.07, -ROOM_Z + 0.025), vec3(ROOM_X, 0.07, 0.025)),
                    sdBox(p - vec3(ROOM_X - 0.025, 0.07, 0.0), vec3(0.025, 0.07, ROOM_Z)));
  res = opU(res, plastic(skirt, TRIM_COL));

  // 窓枠・桟・窓台
  float frame = sdBoxFrame(p - WIN_C, vec3(WIN_R + 0.055, 0.075), 0.035);
  float bars = min(sdBox(p - WIN_C, vec3(0.022, WIN_R.y, 0.045)),
                   sdBox(p - WIN_C, vec3(WIN_R.x, 0.022, 0.045)));
  float sill = sdBox(p - vec3(WIN_C.x, WIN_C.y - WIN_R.y - 0.08, WIN_C.z + 0.05),
                     vec3(WIN_R.x + 0.14, 0.03, 0.10));
  res = opU(res, plastic(min(min(frame, bars), sill), TRIM_COL));

  // カーテン（縦のひだを並べて布らしく）
  vec3 c = p;
  c.x = WIN_C.x + abs(p.x - WIN_C.x);  // 左右対称に
  float curtain = 1e9;
  for (int i = 0; i < 4; i++) {
    float x = WIN_C.x + WIN_R.x + 0.02 + float(i) * 0.072;
    curtain = smin(curtain, sdCapsule(c, vec3(x, WIN_C.y - WIN_R.y - 0.20, WIN_C.z + 0.12),
                                         vec3(x, WIN_C.y + WIN_R.y + 0.10, WIN_C.z + 0.12), 0.045), 0.05);
  }
  res = opU(res, velvet(curtain, CURTAIN_COL));

  // 壁の絵
  vec3 q = p - PICTURE_POS;
  float pf = sdBoxFrame(q, vec3(0.30, 0.23, 0.025), 0.028);
  float canvas = sdBox(q - vec3(0.0, 0.0, -0.01), vec3(0.28, 0.21, 0.018));
  res = opU(res, wood(pf, WOOD_DARK));
  res = opU(res, plastic(canvas, vec3(0.82, 0.87, 0.80)));
  return res;
}
`;
