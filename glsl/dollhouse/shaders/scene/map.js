const SCENE_MAP = `

vec3 place(vec3 p, vec3 pos, float turn, float bob) {
  p -= pos;
  p.y -= bob;
  p.xz *= rot2(turn);
  return p;
}

Surface map(vec3 p) {
  Surface res = room(p);
  res = opU(res, rug(p - RUG_POS));

  // 家具
  res = opU(res, sofa(place(p, vec3(-1.72, 0.0, -1.78), 0.0, 0.0)));
  res = opU(res, shelf(place(p, vec3(2.40, 0.0, 1.30), -1.57, 0.0)));
  res = opU(res, table(p - vec3(0.85, 0.0, 0.35)));
  res = opU(res, teaSet(p - vec3(0.85, 0.585, 0.35)));
  res = opU(res, chair(place(p, vec3(1.78, 0.0, 0.35), -1.57, 0.0)));
  res = opU(res, chair(place(p, vec3(0.91, 0.0, 1.30), 3.14, 0.0)));
  res = opU(res, floorLamp(p - LAMP_BASE));
  res = opU(res, plant(p - vec3(2.15, 0.0, -1.9)));

  // 主役
  res = opU(res, rabbit(place(p, vec3(-1.35, 0.0, 0.55), -0.46, 0.015 * sin(u_time * 1.9))));
  res = opU(res, squirrel(place(p, vec3(-0.52, 0.0, 0.88), 0.12, 0.015 * sin(u_time * 1.9 + 2.1))));
  return res;
}
`;
