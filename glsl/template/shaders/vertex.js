const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;
in vec3 a_vertexPosition;

void main(){
  gl_Position = vec4(a_vertexPosition, 1.0);
}
`