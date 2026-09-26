const SCENE_BACKGROUND = `
vec3 background(vec3 rd) {
  float h = sat(rd.y * 0.5 + 0.5);
  vec3 col = mix(vec3(0.86, 0.91, 0.96), SKY_COLOR, h);

  // ゆっくり流れる雲
  float cloud = fbm(rd * vec3(2.4, 5.0, 2.4) + vec3(u_time * 0.02, 0.0, 0.0));
  cloud = smoothstep(0.48, 0.75, cloud) * smoothstep(0.02, 0.30, rd.y);
  col = mix(col, vec3(1.0, 0.99, 0.97), cloud * 0.85);

  col += SUN_COLOR * 0.05 * pow(sat(dot(rd, SUN_DIR)), 24.0);

  // 窓の外の庭
  col = mix(col, vec3(0.44, 0.58, 0.33), smoothstep(0.03, -0.04, rd.y));
  return col;
}
`;