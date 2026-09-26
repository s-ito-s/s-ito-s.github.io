let canvas = null;
let program = null
let screenBuffer = null

// Fragment shader source code assembled from various components
const FRAGMENT_SHADER_SOURCE = [
  UTILS_DEFINE,
  UTILS_VARIABLES,
  UTILS_COMMON,
  UTILS_SDF,
  UTILS_TYPE_DEFINITION,
  SCENE_CONST,
  SCENE_OBJECT_MATERIALS,
  SCENE_OBJECT_CHARACTER_PARTS,
  SCENE_OBJECT_RABBIT,
  SCENE_OBJECT_SQUIRREL,
  SCENE_OBJECT_ROOM,
  SCENE_OBJECT_FURNITURE,
  SCENE_BACKGROUND,
  SCENE_MAP,
  UTILS_RAYMARCH,
  SCENE_SHADE,
  FRAGMENT_SHADER_MAIN,
].join('\n');

function initWebGL(glCanvas) {
  canvas = glCanvas;

  const gl = canvas.getContext('webgl2');
  if (!gl) {
    console.error('WebGL not supported');
    throw new Error('WebGL not supported');
  }

  program = createShaderProgram(gl);
  if (!program) {
    console.error('Failed to create shader program');
    throw new Error('Failed to create shader program');
  }

  screenBuffer = createScreenBuffer(gl);
}

function createShaderProgram(gl) {
  const vertexShader = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vertexShader, VERTEX_SHADER_SOURCE);
  gl.compileShader(vertexShader);
  if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
    const errorMessage = "Error compiling shader => " + gl.getShaderInfoLog(vertexShader)
    alert(errorMessage);
    console.log(errorMessage)
    gl.deleteShader(vertexShader);
    return null
  }

  console.log(FRAGMENT_SHADER_SOURCE.split('\n').map((line, index) => `${index + 1}: ${line}`).join('\n'));
  const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fragmentShader, FRAGMENT_SHADER_SOURCE);
  gl.compileShader(fragmentShader);
  if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
    const errorMessage = "Error compiling shader => " + gl.getShaderInfoLog(fragmentShader)
    alert(errorMessage);
    console.log(errorMessage)
    gl.deleteShader(fragmentShader);
    return null
  }

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    alert("Failed to setup shaders");
    console.log("Error linking program => " + gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function createScreenBuffer(gl) {
  const vertexPos = [
    -1.0, -1.0, 0.0,
    -1.0,  1.0, 0.0,
     1.0, -1.0, 0.0,
    -1.0,  1.0, 0.0,
     1.0,  1.0, 0.0,
     1.0, -1.0, 0.0,
  ];

  const buffer = {
    vbo: gl.createBuffer(),
    size: 3,
    count: vertexPos.length / 3,
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer.vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertexPos), gl.STATIC_DRAW);

  return buffer;
}

function render({time, camera}) {
  if (canvas === null) {
    return;
  }

  if (program === null || screenBuffer === null) {
    return;
  }

  const gl = canvas.getContext('webgl2')
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  const w = canvas.width
  const h = canvas.height
  const {position, target} = camera;

  gl.useProgram(program);
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.viewport(0, 0, w, h);

  const uTime = gl.getUniformLocation(program, "u_time");
  gl.uniform1f(uTime, time / 1000);

  const uResolution = gl.getUniformLocation(program, "u_resolution");
  gl.uniform2fv(uResolution, [w, h]);

  const uCameraPos = gl.getUniformLocation(program, "u_cameraPos");
  gl.uniform3fv(uCameraPos, position);

  const uTargetPos = gl.getUniformLocation(program, "u_targetPos");
  gl.uniform3fv(uTargetPos, target);

  const aPos = gl.getAttribLocation(program, "a_vertexPosition");
  gl.enableVertexAttribArray(aPos);
  gl.bindBuffer(gl.ARRAY_BUFFER, screenBuffer.vbo);
  gl.vertexAttribPointer(aPos, screenBuffer.size, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, screenBuffer.count);
  gl.disableVertexAttribArray(aPos);
}