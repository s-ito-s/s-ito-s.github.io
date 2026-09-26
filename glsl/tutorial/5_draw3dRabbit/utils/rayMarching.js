
function calcRay({world, screen}) {
  const { eye, target, focalLength } = world;
  const { x, y, width, height } = screen;

  const direction = normalize(sub(target, eye));
  const screenXVector = normalize(cross(direction, { x: 0, y: 1, z: 0 }));
  const screenYVector = normalize(cross(screenXVector, direction));  

  const sx = (x / width - 0.5) * 2;
  const sy = -((y / height - 0.5) * 2);

  return normalize({
    x: focalLength * direction.x + sx * screenXVector.x + sy * screenYVector.x,
    y: focalLength * direction.y + sx * screenXVector.y + sy * screenYVector.y,
    z: focalLength * direction.z + sx * screenXVector.z + sy * screenYVector.z
  });
}

function rayMarching(origin, ray, map) {
  let pos = { x: origin.x, y: origin.y, z: origin.z };
  let distance = 0;
  let objName = "";
  
  for(let i = 0; i < 100; i++) {
    const obj = map(pos)
    distance = obj.distance;
    if(Math.abs(distance) < 0.001) {
      objName = obj.objName;
      break;
    }
    pos = add(pos, scale(ray, distance));
  }

  return { pos, objName };
}

function calcNormal(pos, map) {
  const eps = 0.001;
  const dx = { x: eps, y: 0, z: 0 };
  const dy = { x: 0, y: eps, z: 0 };
  const dz = { x: 0, y: 0, z: eps };
  return normalize({
    x: map(add(pos, dx)).distance - map(sub(pos, dx)).distance,
    y: map(add(pos, dy)).distance - map(sub(pos, dy)).distance,
    z: map(add(pos, dz)).distance - map(sub(pos, dz)).distance
  });
}
