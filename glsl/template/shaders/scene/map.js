const SCENE_MAP = `
vec3 STAGE_SIZE = vec3(15.0, 0.10, 15.0);
vec3 STAGE_COLOR = vec3(0.95, 0.95, 0.95);

Surface stage(vec3 p) {
  Surface s = surface(sdBox(p, STAGE_SIZE), STAGE_COLOR);
  return s;
}

Surface metaball(vec3 p) {
  float time = u_time * 1.8;

  vec3 sphere1Pos = vec3(1.3 * sin(time + 3.2), 6.0 + 0.8 * cos(time), 1.3 * sin(time * 1.2));
  float d1 = sdSphere(p - sphere1Pos, 1.8 + 0.3 * sin(time * 0.7));
  vec3 metaballColor1 = vec3(0.6 + 0.4 * cos(time), 0.5 + 0.5 * sin(time), 0.6 + 0.4 * cos(time * 0.7));
  Surface s1 = surface(d1, metaballColor1);

  vec3 sphere2Pos = vec3(2.3 * cos(time * 2.2), 7.0 + 1.1 * sin(time * 1.3), -1.7 * cos(time));
  float d2 = sdEllipsoid(p - sphere2Pos, vec3(2.2, 1.8 + 0.3 * cos(time * 2.2), 2.2 + 0.6 * sin(time * 1.5)));
  vec3 metaballColor2 = vec3(0.6 + 0.4 * sin(1.2 *time + 0.4), 0.6 + 0.5 * sin(1.2 * time), 0.6 + 0.4 * sin(time));
  Surface s2 = surface(d2, metaballColor2);
  Surface s = opSU(s1, s2, 0.5);

  vec3 sphere3Pos = vec3(-2.2 * cos(time * 2.2 + 1.0), 6.3 + 1.3 * sin(time * 1.3 + 0.5), 2.3 * cos(time * 0.6));
  float d3 = sdSphere(p - sphere3Pos, 1.8 + 0.6 * cos(time * 2.2));
  vec3 metaballColor3 = vec3(0.6 + 0.4 * cos(-2.3 * time), 0.5 + 0.5 * cos(time), 0.6 - 0.4 * sin(time));
  Surface s3 = surface(d3, metaballColor3);
  s = opSU(s, s3, 0.5);

  s.metallic = 1.0;
  s.roughness = 0.2;
  return s;
}

Surface map(vec3 p) {
  Surface res = stage(p);
  res = opU(stage(p), metaball(p));
  return res;
}
`;
