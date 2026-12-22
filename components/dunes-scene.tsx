"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/*
 * A night desert for the hero, with a little light left on the horizon and
 * a slow camera drift above the dunes.
 *
 * The scene is fully procedural. A single fragment shader raymarches the
 * height field, so there are no meshes or textures to load. To keep it light:
 *
 * - It renders at most 460k pixels, and never more than one for every
 *   0.75 CSS pixels, then the browser stretches the canvas. If a machine
 *   can't keep up, it renders fewer.
 * - It draws at no more than 30 fps.
 * - It pauses off screen and in hidden tabs.
 * - It draws a single still frame under reduced motion.
 *
 * With `sunrise`, morning comes to the same desert as it scrolls into view.
 */

/** Pixels rendered per frame, however large the hero is. */
const PIXEL_BUDGET = 460_000;
/** The floor when a slow GPU makes it step the budget down. */
const MIN_PIXEL_BUDGET = 120_000;
/** Canvas pixels per CSS pixel, along each axis, on small screens. */
const MAX_SCALE = 0.75;
const FRAME_MS = 1000 / 30;
/** Page load and hydration stall frames too, so judge the GPU after this. */
const WARM_UP_MS = 2500;
/** How long the light takes to come up over the dunes on load, in seconds. */
const DAWN_S = 2.8;

const VERTEX = `#version 300 es
out vec2 screenUV;
void main() {
  vec2 point = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  screenUV = point;
  gl_Position = vec4(point*2. - 1., 0., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

in vec2 screenUV;
uniform vec2 resolution;
uniform float time;
uniform float dawn;
uniform float sunrise;
out vec4 color;

float hash(vec2 p) {
  vec3 q = fract(p.xyx*vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}

// A long windward rise and a short slip face, with smooth crests and troughs.
float dune(float phase, float crest) {
  float f = fract(phase);
  float rise = f/crest;
  float fall = (1.-f)/(1.-crest);
  float slope = min(rise, fall);
  return slope*slope*(3.-2.*slope);
}

float terrain(vec2 p) {
  float bend = .42*sin(p.x*.12 + .65*sin(p.y*.055))
             + .17*sin(p.x*.24 - p.y*.075) + .30*noise(p*.065);
  float ridge = dune(p.y*.078 + p.x*.019 + bend, .71);
  float height = 2.5 + 1.05*sin(p.x*.075 - p.y*.036 + 1.2);
  float secondary = dune(p.y*.144 - p.x*.033 + bend*.50, .66);
  return height*ridge + .54*secondary + .48*sin(p.x*.047 + p.y*.039);
}

vec3 normalAt(vec2 p, float e) {
  return normalize(vec3(terrain(p-vec2(e,0.))-terrain(p+vec2(e,0.)), 2.*e,
                        terrain(p-vec2(0.,e))-terrain(p+vec2(0.,e))));
}

const float FAR = 132.;

// Skip the empty air above the terrain, then refine the first crossing.
float march(vec3 ro, vec3 rd) {
  if (rd.y >= 0.) return FAR;
  float t = max(0., (ro.y - 4.65)/-rd.y), prevT = t;
  for (int i = 0; i < 96; i++) {
    if (t >= FAR) break;
    vec3 p = ro+rd*t;
    float d = p.y-terrain(p.xz);
    if (d < 0.) {
      for (int j = 0; j < 4; j++) {
        float mid = .5*(prevT+t);
        vec3 q = ro+rd*mid;
        if (q.y > terrain(q.xz)) prevT = mid;
        else t = mid;
      }
      return .5*(prevT+t);
    }
    prevT = t;
    t += max(.54*d, .018+.0016*t);
  }
  return FAR;
}

// Soft shadows from the dunes in front of the sun.
float shadow(vec3 p, vec3 l) {
  float lit = 1., t = .25;
  for (int i = 0; i < 18; i++) {
    vec3 q = p+l*t;
    float d = q.y-terrain(q.xz);
    lit = min(lit, 2.8*d/t);
    if (lit < .01) break;
    t += clamp(d*.5, .2, 2.);
  }
  return smoothstep(0.,1.,lit);
}

vec3 atmosphere(vec3 rd, float light) {
  float h = max(rd.y,0.);
  float offset = rd.x+.39;
  float glow = exp(-7.*offset*offset - 15.*h);
  vec3 night = mix(vec3(.012,.008,.013), vec3(.0012,.0016,.0037), 1.-exp(-8.*h));
  // Morning: a blue sky, rose along the horizon, and orange where the sun is due.
  vec3 morning = vec3(.014,.017,.031)*exp(-1.2*h) + vec3(.070,.036,.041)*exp(-6.*h)
               + vec3(.300,.118,.055)*exp(-2.4*offset*offset - 12.*h);
  return night + light*glow*vec3(.105,.030,.012) + sunrise*morning;
}

float stars(vec3 rd) {
  // Give each sparse star a soft footprint that survives a resolution drop.
  vec2 grid = vec2(rd.x, rd.y)*98.;
  vec2 cell = floor(grid);
  float seed = hash(cell);
  vec2 offset = .25 + .5*vec2(hash(cell+3.7), hash(cell+9.1));
  float pixel = 130./resolution.y;
  float shape = 1.-smoothstep(.03, clamp(pixel,.08,.46), length(fract(grid)-offset));
  return step(.978,seed)*shape*smoothstep(.035,.23,rd.y)*hash(cell+7.1);
}

void main() {
  vec2 uv = (screenUV-.5)*vec2(resolution.x/resolution.y, 1.);
  float drift = time*.075;
  vec3 ro = vec3(6. + .85*sin(drift), 5.35, 17. + .90*sin(drift*.68));
  float pitch = .075;
  vec3 fw = vec3(0., sin(pitch), cos(pitch));
  vec3 rt = vec3(1.,0.,0.);
  vec3 up = cross(fw, rt);
  // Preserve more of the panorama on narrow viewports.
  float focalLength = mix(.96, 1.32, smoothstep(.55, 1.55, resolution.x/resolution.y));
  vec3 rd = normalize(fw*focalLength + uv.x*rt + uv.y*up);
  vec3 sun = normalize(vec3(-.82, .25, .51));
  float light = mix(.52, 1., dawn);
  vec3 air = atmosphere(rd, light);
  // By morning the far desert is darker than the sky, which draws the horizon.
  air *= 1. - .48*sunrise*smoothstep(0., -.035, rd.y);

  vec3 col;
  float t = march(ro, rd);
  if (t >= FAR) {
    col = air + vec3(.013,.018,.031)*stars(rd)*(1.-.85*sunrise);
  } else {
    vec3 p = ro+rd*t;
    vec3 n = normalAt(p.xz, .04 + .9*t/resolution.y);
    float lit = max(dot(n,sun),0.);
    if (lit > .01 && t < 68.) {
      float shade = shadow(p+n*.06,sun);
      lit *= mix(.32 + .68*shade, 1., smoothstep(30.,68.,t));
    }
    float moon = .35 + .65*max(dot(n,normalize(vec3(.38,.60,-.7))),0.);
    vec3 sand = vec3(.26,.091,.038)*lit*light*(1. + .9*sunrise)
              + mix(vec3(.020,.024,.036), vec3(.043,.031,.041), sunrise)*moon;

    // Keep fine sand texture on nearby slopes, where it won't shimmer.
    if (t < 24.) {
      float phase = dot(p.xz,vec2(.40,-1.))*7.8 + 2.5*noise(p.xz*.47);
      float filterWidth = 48.*t/resolution.y;
      float detail = (1.-smoothstep(.65,2.8,filterWidth))*smoothstep(.64,.95,n.y);
      sand *= 1. + .11*sin(phase)*detail*(1.-smoothstep(12.,24.,t));
    }
    float haze = 1.-exp(-t*mix(.027, .019, sunrise));
    haze = mix(haze,1.,smoothstep(62.,FAR,t));
    col = mix(sand, air, haze);
  }

  // Keep the headline area dark.
  float textY = uv.y-.015;
  float center = exp(-8.*uv.x*uv.x - 19.*textY*textY);
  col *= 1.-.36*center;
  col = pow(max(col,0.), vec3(1./2.2));
  col += (hash(gl_FragCoord.xy)-.5)/255.;
  color = vec4(col, 1.);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}

/** How far the canvas has come into view, from 0 at its first row to 1 when all of it has. */
function scrolledIn(canvas: HTMLCanvasElement) {
  const { top, height } = canvas.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (innerHeight - top) / height));
  return x * x * (3 - 2 * x);
}

function startScene(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, hasSunrise: boolean) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    return;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const resolution = gl.getUniformLocation(program, "resolution");
  const time = gl.getUniformLocation(program, "time");
  const dawn = gl.getUniformLocation(program, "dawn");
  const sunrise = gl.getUniformLocation(program, "sunrise");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = 0;
  let nextFrame = 0;
  // Seconds played so far, carried across pauses.
  let elapsed = reduced.matches ? DAWN_S : 0;
  let started = 0;
  let onScreen = false;
  // The sun follows the scroll a little behind, so it never jumps.
  let sun = 0;
  let budget = PIXEL_BUDGET;
  // Frames drawn, and how many of them came in late, since the last check.
  let drawn = 0;
  let late = 0;
  // Slow checks in a row. A single one is more likely a busy page than a slow GPU.
  let slowChecks = 0;

  const draw = (seconds: number) => {
    const x = Math.min(1, seconds / DAWN_S);
    gl.uniform1f(dawn, x * x * (3 - 2 * x));
    if (hasSunrise) sun = reduced.matches ? 1 : sun + (scrolledIn(canvas) - sun) * 0.07;
    gl.uniform1f(sunrise, sun);
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const scale = Math.min(MAX_SCALE, Math.sqrt(budget / (clientWidth * clientHeight)));
    const width = Math.max(1, Math.round(clientWidth * scale));
    const height = Math.max(1, Math.round(clientHeight * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    if (!frame) draw(elapsed);
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now < nextFrame - 0.5) return;
    const gap = now - last;
    nextFrame += FRAME_MS;
    if (nextFrame <= now) nextFrame = now + FRAME_MS;
    // Repeated gaps over 50 ms indicate the scene is missing its frame budget.
    if (last && gap < 250 && now - started > WARM_UP_MS) {
      drawn++;
      if (gap > 50) late++;
    }
    last = now;
    if (drawn === 30) {
      slowChecks = late > 10 ? slowChecks + 1 : 0;
      if (slowChecks === 2 && budget > MIN_PIXEL_BUDGET) {
        budget = Math.max(MIN_PIXEL_BUDGET, budget * 0.6);
        slowChecks = 0;
        resize();
      }
      drawn = late = 0;
    }
    draw(elapsed + (now - started) / 1000);
  };
  const play = () => {
    if (frame) return;
    started = performance.now();
    last = 0;
    nextFrame = started;
    frame = requestAnimationFrame(tick);
  };
  const pause = () => {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    elapsed += (performance.now() - started) / 1000;
  };
  const sync = () => {
    if (reduced.matches) {
      pause();
      elapsed = Math.max(elapsed, DAWN_S);
      if (onScreen && !document.hidden) draw(elapsed);
    } else if (onScreen && !document.hidden) play();
    else pause();
  };

  resize();
  canvas.dataset.ready = "true";
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", sync);
    delete canvas.dataset.ready;
    gl.useProgram(null);
    gl.deleteProgram(program);
  };
}

export function DunesScene({ sunrise = false, className }: { sunrise?: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return;

    let stop = startScene(canvas, gl, sunrise);
    const onLost = (event: Event) => {
      event.preventDefault();
      stop?.();
      stop = undefined;
    };
    const onRestored = () => {
      stop = startScene(canvas, gl, sunrise);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      stop?.();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [sunrise]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none size-full",
        sunrise
          ? "bg-[radial-gradient(ellipse_at_24%_60%,#a5603c,transparent_52%),linear-gradient(#14151f,#4a3438_60%,#2a1b18_64%,#100e10)]"
          : "bg-[radial-gradient(ellipse_at_24%_62%,#3c2421,transparent_46%),linear-gradient(#101118,#191620_62%,#100e10)]",
        className,
      )}
    >
      <canvas ref={canvasRef} className="block size-full opacity-0 data-[ready=true]:opacity-100" />
    </div>
  );
}
