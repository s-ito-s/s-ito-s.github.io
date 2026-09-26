
function map(pos) {
  let distance = 10000
  let objName = "";
  
  const earsDist = ears(pos);
  if (earsDist < distance) {
    objName = "ears";
  }
  distance = union(distance, earsDist);
  
  const faceDist = face(pos);
  if (faceDist < distance) {
    objName = "face";
  }
  distance = union(distance, faceDist);
  
  const eyesDist = eyes(pos);
  if (eyesDist < distance) {
    objName = "eyes";
  }
  distance = union(distance, eyesDist);

  const noseDist = nose(pos);
  if (noseDist < distance) {
    objName = "nose";
  }
  distance = union(distance, noseDist);

  const bodyDist = body(pos);
  if (bodyDist < distance) {
    objName = "body";
  }
  distance = union(distance, bodyDist);

  const armsDist = arms(pos);
  if (armsDist < distance) {
    objName = "arms";
  }
  distance = union(distance, armsDist);

  const feetDist = feet(pos);
  if (feetDist < distance) {
    objName = "feet";
  }
  distance = union(distance, feetDist);

  return { distance, objName };
}

function ears(pos) {
  const earsPos = { x: 0.18, y: 0.5, z: 0.0 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = mirrorX(p);
  p = sub(p, earsPos);
  const pXY = rot2({x: p.x, y: p.y}, Math.PI * 1.1 / 2);
  p = {x: pXY.x, y: pXY.y, z: p.z};
  p = {x: p.x / 1.6, y: p.y / 0.6, z: p.z / 0.6};
  return capsule(
    p,
    { x: 0.2, y: 0.0, z: 0 },
    { x: -0.2, y: 0.0, z: 0 }, 
    0.2
  );
}

function face(pos) {
  const facePos = { x: 0.0, y: 0.3, z: 0.0 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = sub(p, facePos);
  const d1 = ellipsoid(sub(p, {x: 0.0, y: -0.1, z: 0.0} ), { x: 0.4, y: 0.38, z: 0.39 });
  const d2 = ellipsoid(sub(p, {x: 0.0, y: -0.18, z: 0.24} ), { x: 0.25, y: 0.2, z: 0.23 });
  return smoothUnion(d1, d2, 0.15);
}

function eyes(pos) {
  const eyesPos = { x: 0.18, y: 0.2, z: 0.38 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = mirrorX(p);  
  p = sub(p, eyesPos);
  return sphere(p, 0.05);
}

function nose(pos) {
  const nosePos = { x: 0.0, y: 0.10, z: 0.45 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = sub(p, nosePos);
  return sphere(p, 0.04);
}

function body(pos) {
  const bodyPos = { x: 0.0, y: -0.6, z: 0.0 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = sub(p, bodyPos);
  const d1 = ellipsoid(sub(p, {x: 0.0, y: 0.1, z: 0.0} ), { x: 0.42, y: 0.42, z: 0.34 });
  const d2 = ellipsoid(sub(p, {x: 0.0, y: -0.18, z: 0.0} ), { x: 0.40, y: 0.2, z: 0.36 });
  return smoothUnion(d1, d2, 0.3);
}

function arms(pos) {
  const armsPos = { x: 0.4, y: -0.43, z: 0.0 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = mirrorX(p);
  p = sub(p, armsPos);
  const pXY = rot2({x: p.x, y: p.y}, -Math.PI * 1.2 / 2);
  p = {x: pXY.x, y: pXY.y, z: p.z};
  p = {x: p.x, y: p.y / 0.6, z: p.z / 0.6};
  return capsule(
    p,
    { x: 0.1, y: 0.0, z: 0 },
    { x: -0.1, y: 0.0, z: 0 }, 
    0.2
  );
}

function feet(pos) {
  const feetPos = { x: 0.2, y: -1.0, z: 0.0 };
  let p = {x: pos.x, y: pos.y, z: pos.z};
  p = mirrorX(p);
  p = sub(p, feetPos);
  return ellipsoid(p, { x: 0.15, y: 0.2, z: 0.15 });
}
