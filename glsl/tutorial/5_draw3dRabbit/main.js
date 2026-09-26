async function main() {
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d');
  const imageData = await createImageData(canvas.width, canvas.height);
  context.putImageData(imageData, 0, 0);
}

async function createImageData(width, height) {  
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d');
  const imageData = new ImageData(width, height);

  const target = { x: 0, y: 0, z: 0 };
  const eye = { x: -2, y: 0, z: 4 };
  const focalLength = 3.5;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ray = calcRay({
        world:{ eye, target, focalLength }, 
        screen:{ x, y, width, height }
      });
      
      const {pos, objName} = rayMarching(eye, ray, map);

      let color = { r: 0, g: 0, b: 0, a: 255 };
      if (objName !== "") {
        color = shade(pos, objName);
      } else {
        color = getBackground(ray); 
      }

      setColor(imageData, {x, y}, color);
    }

    // update the canvas with the current image data
    context.putImageData(imageData, 0, 0);
    await nextTick();
  }

  return imageData;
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