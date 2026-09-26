async function main() {
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d');
  const imageData = await createImageData(canvas.width, canvas.height);
  context.putImageData(imageData, 0, 0);
}

async function createImageData(width, height) {
  const imageData = new ImageData(width, height);
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d');

  const target = { x: 0, y: 0, z: 0 };
  const eye = { x: 5, y: 0, z: 0 };
  const focalLength = 5;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // calc ray vector for the current pixel
      const direction = normalize(sub(target, eye));
      const screenXVector = normalize(cross(direction, { x: 0, y: 1, z: 0 }));
      const screenYVector = normalize(cross(screenXVector, direction));  
      const sx = (x / width - 0.5) * 2;
      const sy = -((y / height - 0.5) * 2);
      const ray = normalize({
        x: focalLength * direction.x + sx * screenXVector.x + sy * screenYVector.x,
        y: focalLength * direction.y + sx * screenXVector.y + sy * screenYVector.y,
        z: focalLength * direction.z + sx * screenXVector.z + sy * screenYVector.z
      });      

      // ray marching loop to find the intersection with the scene
      let pos = { x: eye.x, y: eye.y, z: eye.z };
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

      if (objName !== "") {
        // shading calculation
        const baseColor = getObjColor(objName);
        const lightPos = { x: 5, y: 5, z: 5 };
        const normal = calcNormal(pos);
        const lightDir = normalize(sub(lightPos, pos));
        const diffuse = Math.max(0, dot(normal, lightDir)) * 0.8;
        const ambient = 0.2;
        const color = {
          r: baseColor.r * (diffuse + ambient),
          g: baseColor.g * (diffuse + ambient),
          b: baseColor.b * (diffuse + ambient),
          a: 255
        };
        setColor(imageData, { x, y }, color);
      } else {
        // not hitting any object
        setColor(imageData, { x, y }, { r: 128, g: 128, b: 128, a: 255 });
      }
    }

    // update the canvas with the current image data
    context.putImageData(imageData, 0, 0)
    await nextTick();
  }

  return imageData;
}

function map(pos) {
  let distance = 10000
  let objName = "";
  
  const spherePos = { x: 0.0, y: 0.4, z: 0.4 };
  const shpereDist = sphere(sub(pos, spherePos), 0.25);
  if (shpereDist < distance) {
    objName = "sphere";
  }
  distance = Math.min(distance, shpereDist);

  const boxPos = { x: 0.0, y: -0.4, z: 0.4 };
  const boxDist = box(sub(pos, boxPos), { x: 0.2, y: 0.2, z: 0.2 });
  if (boxDist < distance) {
    objName = "box";
  }
  distance = Math.min(distance, boxDist);

  const ellipsoidPos = { x: 0.0, y: 0.4, z: -0.4 };
  const ellipsoidDist = ellipsoid(sub(pos, ellipsoidPos), { x: 0.2, y: 0.2, z: 0.3 });
  if (ellipsoidDist < distance) {
    objName = "ellipsoid";
  }
  distance = Math.min(distance, ellipsoidDist);

  const capsulePos = { x: 0, y: -0.4, z:-0.4 };
  const capsuleDist = capsule(
    sub(pos, capsulePos), 
    { x: 0, y: 0, z: 0.2 },
    { x: 0, y: 0, z: -0.2 }, 
    0.15
  );
  if (capsuleDist < distance) {
    objName = "capsule";
  }
  distance = Math.min(distance, capsuleDist);

  return { distance, objName };
}

function calcNormal(pos) {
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

function getObjColor(objName) {
  let color = { r: 255, g: 255, b: 255 };
  if (objName === "sphere") {
    color = { r: 255, g: 0, b: 0 };
  } else if (objName === "box") {
    color = { r: 0, g: 255, b: 0 };
  } else if (objName === "ellipsoid") {
    color = { r: 0, g: 0, b: 255 };
  } else if (objName === "capsule") {
    color = { r: 255, g: 255, b: 0 };
  }
  return color;
}

function setColor(imageData, pos, color) {
  const index = (pos.y * imageData.width + pos.x) * 4;
  imageData.data[index + 0] = color.r;  // Red
  imageData.data[index + 1] = color.g;  // Green
  imageData.data[index + 2] = color.b;  // Blue
  imageData.data[index + 3] = color.a;  // Alpha
}    

function nextTick() {
  return new Promise(resolve => setTimeout(resolve, 0));
}