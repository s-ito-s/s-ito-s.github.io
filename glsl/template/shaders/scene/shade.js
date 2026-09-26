const SCENE_SHADE = `
vec3 LIGHT_DIR = normalize(vec3(0.3, 1.0, 0.5));
vec3 LIGHT_COLOR = vec3(1.0, 1.0, 1.0);

vec3 shade(vec3 rd, Hit h) {
  vec3 p = h.pos;
  vec3 n = calcNormal(p);
  vec3 v = -rd;
  Surface s = h.surf;

  float ao = calcAO(p, n);
  float ndl = sat(dot(n, LIGHT_DIR));
  float shadow = softShadow(p + n * 0.004, LIGHT_DIR, 0.03, 10.0, 8.0);
  vec3 col = s.albedo * LIGHT_COLOR * ao * ndl * shadow * 0.9 + 0.1;

  vec3 hv = normalize(LIGHT_DIR + v);
  float spec = pow(sat(dot(n, hv)), mix(100.0, 8.0, s.roughness));
  col += LIGHT_COLOR * spec * mix(0.05, 1.0, s.metallic) * (1.0 - s.roughness);

  return col;  
}
`