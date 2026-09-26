const FRAGMENT_SHADER_MAIN = `
void main(){
  Ray ray = cameraRay(gl_FragCoord.xy);
  Hit h = raymarch(ray.origin, ray.dir);  
  
  vec3 color = vec3(0.0);
  if (h.hit) {
    color = shade(ray.dir, h);
  } else {
    color = background(ray.dir);
  }

  // outColor = vec4(color, 1.0);
  color = linearToSRGB(tonemapACES(color * 0.7));
  outColor = vec4(dither(color, gl_FragCoord.xy), 1.0);
}
`