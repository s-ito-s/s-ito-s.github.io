const SCENE_OBJECT_MATERIALS = `
/** 起毛（フロッキー加工）の質感。ざらつきは shade() 側で付ける。 */
Surface velvet(float d, vec3 albedo) {
  Surface s = surface(d, albedo);
  s.roughness = 0.95;
  s.id = ID_FLOCK;
  return s;
}

/** 小物の、つるっとしたプラスチックの質感。 */
Surface plastic(float d, vec3 albedo) {
  Surface s = surface(d, albedo);
  s.roughness = 0.40;
  return s;
}

/** 木の家具。木目は shade() 側で付ける。 */
Surface wood(float d, vec3 albedo) {
  Surface s = surface(d, albedo);
  s.roughness = 0.55;
  s.id = ID_WOOD;
  return s;
}
`;