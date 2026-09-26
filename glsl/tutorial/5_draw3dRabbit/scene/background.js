function getBackground(ray) {
  const sky = { r: 128, g: 168, b: 238, a: 255 };
  const grassland = { r: 112, g: 168, b: 112, a: 255 };
  return ray.y > 0 ? sky : grassland;
}