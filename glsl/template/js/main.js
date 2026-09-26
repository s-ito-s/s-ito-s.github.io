let camera = null;

function init() {
  try {
    const canvas = document.getElementById('canvas');
    initWebGL(canvas);
    camera = new Camera({ 
      element: canvas,
      options: {
        target: [0, 5, 0],
        distance: 20,
        yaw: 0.0,
        pitch: 0.1,
      }
    });
    mainLoop();
  } catch (e) {
    console.log(e);
  }
}

function mainLoop() {
  render({
    time: performance.now(),
    camera: {
      position: camera.position,
      target: camera.target,
    }
  });
  requestAnimationFrame(mainLoop);
}