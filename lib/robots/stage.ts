import { bindRobotDepth, fragmentSource, robotContactMap } from "./lighting";
import type { RobotFinish, RobotPart } from "./mesh";
import { createRobotModel } from "./models";
import type { RobotShape } from "./shapes";

/*
 * Draws robots. The app gives each its own WebGL canvas; a page with dozens
 * would run out of contexts, so here one hidden canvas draws them all and each
 * robot's visible canvas gets a copy.
 */

const vertexSource = `
attribute vec3 aPosition;
attribute vec3 aNormal;

uniform vec3 uPosition;
uniform vec3 uOrbit;
uniform vec2 uPartRoll;
uniform vec2 uLook;
uniform vec2 uScale;

varying vec3 vNormal;
varying vec3 vSurface;
varying vec3 vLocal;

vec3 rotate(vec3 point, vec2 angles) {
  float s = sin(angles.x);
  float c = cos(angles.x);
  vec3 yaw = vec3(c * point.x + s * point.z, point.y, c * point.z - s * point.x);
  s = sin(angles.y);
  c = cos(angles.y);
  return vec3(yaw.x, c * yaw.y - s * yaw.z, s * yaw.y + c * yaw.z);
}

vec3 orient(vec3 point) {
  point = rotate(point, uOrbit.xy);
  float s = sin(uOrbit.z);
  float c = cos(uOrbit.z);
  return vec3(c * point.x - s * point.y, s * point.x + c * point.y, point.z);
}

void main() {
  vec3 point = aPosition;
  point.xy *= uScale;
  mat2 roll = mat2(uPartRoll.y, uPartRoll.x, -uPartRoll.x, uPartRoll.y);
  point.xy = roll * point.xy;
  point += uPosition + vec3(uLook, 0.0);
  vec3 view = orient(point);
  vNormal = orient(vec3(roll * aNormal.xy, aNormal.z));
  vSurface = point;
  vLocal = aPosition;
  gl_Position = vec4(view.xy * 0.99, -view.z * 0.30, 1.0 - view.z * 0.09);
}
`;

const finishes: Record<RobotFinish, number> = { matte: 0, metal: 1, glass: 2, light: 3, display: 4, iris: 5, pupil: 6 };
const materials = Object.entries(finishes)
  .map(([name, id]) => `#define ${name.toUpperCase()} ${id}.0`)
  .join("\n");

export type RobotPose = {
  yaw: number;
  pitch: number;
  roll?: number;
  lookX?: number;
  lookY?: number;
  blink?: number;
  focus?: number;
  accent?: number;
  secondaryAccent?: number;
  open?: number;
};

type LoadedPart = RobotPart & { buffer: WebGLBuffer; tint: [number, number, number] };
type LoadedModel = { parts: LoadedPart[]; depth: WebGLTexture };

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not allocate robot shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function createStage() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, `${materials}\n${fragmentSource}`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const positionAttr = gl.getAttribLocation(program, "aPosition");
  const normalAttr = gl.getAttribLocation(program, "aNormal");
  gl.enableVertexAttribArray(positionAttr);
  gl.enableVertexAttribArray(normalAttr);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SCISSOR_TEST);
  gl.clearColor(0, 0, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    position: uniform("uPosition"),
    orbit: uniform("uOrbit"),
    partRoll: uniform("uPartRoll"),
    look: uniform("uLook"),
    scale: uniform("uScale"),
    color: uniform("uColor"),
    finish: uniform("uFinish"),
    lidEdge: uniform("uLidEdge"),
    face: uniform("uFace"),
  };

  const models = new Map<RobotShape, LoadedModel>();
  function load(shape: RobotShape): LoadedModel {
    const loaded = models.get(shape);
    if (loaded) return loaded;
    const model = createRobotModel(shape);
    const depth = gl!.createTexture();
    bindRobotDepth(gl!, depth, robotContactMap(model));
    const parts = model.map((part): LoadedPart => {
      const buffer = gl!.createBuffer();
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
      gl!.bufferData(gl!.ARRAY_BUFFER, part.vertices, gl!.STATIC_DRAW);
      const rgb = Number.parseInt(part.color.slice(1), 16);
      return { ...part, buffer, tint: [(rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255] };
    });
    const entry = { parts, depth };
    models.set(shape, entry);
    return entry;
  }

  function drawPart(part: LoadedPart, pose: Required<RobotPose>) {
    const { lookX, lookY, blink, focus, open, accent, secondaryAccent } = pose;
    let [x, y, z] = part.position;
    let gazeX = 0, gazeY = 0, width = 1, height = 1, lowerEdge = -2;
    let sin = 0, cos = 1;
    if (part.gesture) {
      const { translate, roll: angle = 0, pivot, oneWay } = part.gesture;
      const value = part.gesture.secondary ? secondaryAccent : accent;
      const drive = oneWay ? Math.abs(value) : value;
      sin = Math.sin(angle * drive);
      cos = Math.cos(angle * drive);
      if (pivot) {
        const [px, py] = pivot;
        const dx = x - px, dy = y - py;
        x = px + dx * cos - dy * sin;
        y = py + dx * sin + dy * cos;
      }
      if (translate) {
        x += translate[0] * drive;
        y += translate[1] * drive;
        z += translate[2] * drive;
      }
    }
    switch (part.motion) {
      case "terminalEyes":
        gazeX = lookX * 0.045;
        gazeY = lookY * 0.038;
        height = Math.max(0.09, 1.07 + open * 0.18 - blink * 0.99 - focus * 0.37);
        break;
      case "iris":
        gazeX = lookX * 0.101;
        gazeY = lookY * 0.04;
        width = height = (part.finish === "iris" ? 1.04 : 0.98) - focus * 0.22;
        break;
      case "lid":
        // Reveal the upper lid down to its moving edge, keeping the rim fixed inside the lens.
        lowerEdge = y + 0.18 + open * 0.11 - blink * (0.53 + open * 0.11) - focus * 0.075;
        break;
      case "specialistEyes":
        gazeX = Math.max(-1, Math.min(1, lookX)) * 0.049;
        gazeY = Math.max(-1, Math.min(1, lookY)) * 0.044;
        width = 1.03;
        height = Math.max(0.08, 1.05 + open * 0.114 - blink * 0.97 - focus * 0.32);
        break;
    }
    gl!.uniform3f(at.position, x, y, z);
    gl!.uniform2f(at.look, gazeX, gazeY);
    gl!.uniform2f(at.partRoll, sin, cos);
    gl!.uniform2f(at.scale, width, height);
    gl!.uniform3fv(at.color, part.tint);
    gl!.uniform1f(at.finish, finishes[part.finish]);
    gl!.uniform1f(at.lidEdge, lowerEdge);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, part.buffer);
    gl!.vertexAttribPointer(positionAttr, 3, gl!.FLOAT, false, 24, 0);
    gl!.vertexAttribPointer(normalAttr, 3, gl!.FLOAT, false, 24, 12);
    gl!.drawArrays(gl!.TRIANGLES, 0, part.vertices.length / 6);
  }

  return {
    lost: () => gl.isContextLost(),
    draw(target: CanvasRenderingContext2D, shape: RobotShape, pose: RobotPose) {
      const size = target.canvas.width;
      // Growing is slow, so the hidden canvas only ever gets bigger.
      if (canvas.width < size) canvas.width = canvas.height = size;
      const { parts, depth } = load(shape);
      const { yaw, pitch, roll = 0, lookX = 0, lookY = 0, blink = 0, focus = 0, open = 0, accent = 0 } = pose;
      const full = { yaw, pitch, roll, lookX, lookY, blink, focus, open, accent, secondaryAccent: pose.secondaryAccent ?? accent };

      gl.viewport(0, 0, size, size);
      gl.scissor(0, 0, size, size);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.uniform2f(at.face, lookX * 0.045, lookY * 0.038);
      // Reflections use the viewing angle directly. A full turn must return
      // the glass and pupil highlights to exactly the same positions.
      const turn = 2 * Math.PI;
      gl.uniform3f(at.orbit, yaw - turn * Math.round(yaw / turn), pitch + focus * 0.036, roll);
      for (const part of parts) drawPart(part, full);

      target.clearRect(0, 0, size, size);
      target.drawImage(canvas, 0, canvas.height - size, size, size, 0, 0, size, size);
    },
  };
}

let stage: ReturnType<typeof createStage> | undefined;

/** Draws a robot filling `target`'s square canvas. Returns whether it could. */
export function drawRobot(target: CanvasRenderingContext2D, shape: RobotShape, pose: RobotPose): boolean {
  if (stage === undefined || stage?.lost()) stage = createStage();
  if (!stage) return false;
  stage.draw(target, shape, pose);
  return true;
}
