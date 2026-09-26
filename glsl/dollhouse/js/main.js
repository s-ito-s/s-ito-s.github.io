let camera = null;

function init() {
  try {
    const canvas = document.getElementById('canvas');
    initWebGL(canvas);
    camera = new Camera({ 
      element: canvas,
      options: {
        target: [0.5, 0.3, -0.4],
        distance: 4.5,
        yaw: -0.5,
        pitch: 0.3,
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