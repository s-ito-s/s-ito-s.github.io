function shade(pos, objName) {
  const color = getObjColor(objName);
  const lightPos = { x: -5, y: 5, z: 5 };
  const normal = calcNormal(pos, map);
  const lightDir = normalize(sub(lightPos, pos));
  const diffuse = Math.max(0, dot(normal, lightDir)) * 0.6;
  const ambient = 0.4;

  return {
    r: color.r * (diffuse + ambient),
    g: color.g * (diffuse + ambient),
    b: color.b * (diffuse + ambient),
    a: 255
  };
}

function getObjColor(objName) {
  let color = { r: 249, g: 240, b: 240 };
  if (objName === "eyes") {
    color = { r: 60, g: 60, b: 80 };
  } else if (objName === "nose") {
    color = { r: 252, g: 222, b: 225 }; 
  } else if (objName === "body") {
    color = { r: 202, g: 222, b: 255 }; 
  }
  return color;
}