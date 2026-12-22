#version 300 es
out vec2 screenUV;
void main() {
  vec2 point = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  screenUV = point;
  gl_Position = vec4(point*2. - 1., 0., 1.);
}
