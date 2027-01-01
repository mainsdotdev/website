"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/*
 * The wave from the desktop app's first-launch intro
 * (`features/onboarding/lib/intro-wave.frag`), kept light enough for a hero:
 *
 * - The field is soft, so it renders into a fixed 480×300 canvas and the
 *   browser stretches it. That is the same budget the app uses, whatever the
 *   screen size.
 * - The intro rises once and stops before the app's lift and dissolve. It then
 *   drifts slowly back and forth around that frame at no more than 30 fps.
 * - It pauses when it is off screen or the tab is hidden.
 * - It draws one still frame under reduced motion.
 */

const WIDTH = 480;
const HEIGHT = 300;
/** Where the intro settles, in shader seconds. This is just before it lifts away at 1.52. */
const HOLD = 1.46;
/** How long the rise to `HOLD` takes on screen, in seconds. */
const RISE_S = 2.4;
/** How far back the drift reaches from `HOLD`, and how long one cycle takes. */
const DRIFT = 0.32;
const DRIFT_PERIOD_S = 16;
const FRAME_MS = 1000 / 30;

const VERTEX = `#version 300 es
out vec2 screenUV;
void main() {
  vec2 point = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  screenUV = point;
  gl_Position = vec4(point*2. - 1., 0., 1.);
}`;

// Copied from the app. The lift and dissolve are left out because the hero
// never plays them.
const FRAGMENT = `#version 300 es
precision highp float;

in vec2 screenUV;
uniform float time;
uniform bool dark;
uniform vec3 surface;
out vec4 color;

float bell(float x) { return exp(-x*x); }
float pool(vec2 p, vec2 center, vec2 radius) {
  vec2 d = (p-center)/radius;
  return exp(-dot(d,d));
}

float crest(float x, float t, float swell, float spread) {
  float a = x-.024*sin(t*3.37-3.6)-.041*(t-1.14);
  float middle = .139+.245*smoothstep(.453,.606,a)+.054*bell((a-.238)/.104);
  float first = mix(.461+.183*smoothstep(-.021,.278,a),middle,smoothstep(.289,.355,a))
              + .286*smoothstep(.697,1.041,a) - .004*bell((a-.731)/.096);
  float b = x-.044*sin(t*3.02-5.)+.028*(1.7-t);
  float second = .1+.235*smoothstep(.058,.264,b)-.115*smoothstep(.264,.423,b)
               + .312*smoothstep(.423,.706,b)-.361*smoothstep(.759,.850,b)
               + .179*smoothstep(.96,1.047,b);
  float start = 1.095+.091*(1.-smoothstep(0.,.287,t))+.034*cos(x*8.4-t*2.)+.028*sin(11.*x+t*3.7);
  return mix(start,mix(first,second,spread),swell)+.009*sin(15.*x+3.6*t)*sin(8.*x-2.7*t);
}

vec2 diffuseWave(vec2 p, float t, float swell, float spread) {
  vec2 energy = vec2(0.), weight = vec2(0.);
  for (int i = -12; i <= 12; ++i) {
    float offset = .016*float(i);
    float d = p.y-crest(p.x+offset,t,swell,spread);
    vec2 w = exp(-offset*offset*vec2(696.,91.));
    energy += w*vec2(smoothstep(-.109,.093,d),smoothstep(-.326,.632,d));
    weight += w;
  }
  return energy/weight;
}

vec3 pigment(float depth) {
  vec3 flame = dark ? vec3(.91,.208,.017) : vec3(.992,.393,.184);
  vec3 amber = dark ? vec3(.726,.322,.08) : vec3(1.,.636,.355);
  vec3 gold = dark ? vec3(.649,.498,.155) : vec3(.978,.792,.496);
  vec3 smoke = dark ? vec3(.504,.501,.427) : vec3(.875,.824,.719);
  vec3 slate = dark ? vec3(.339,.388,.452) : vec3(.674,.762,.845);
  vec3 blue = dark ? vec3(.091,.171,.36) : vec3(.348,.537,.84);
  vec3 deep = dark ? vec3(.015,.109,.289) : vec3(.22,.361,.696);
  vec3 ink = dark ? vec3(.008,.109,.193) : vec3(.149,.275,.607);
  vec3 c = mix(flame,amber,smoothstep(-.014,.157,depth));
  c = mix(c,gold,smoothstep(.09,.321,depth));
  c = mix(c,smoke,smoothstep(.307,.502,depth));
  c = mix(c,slate,smoothstep(.442,.64,depth));
  c = mix(c,blue,smoothstep(.59,.938,depth));
  c = mix(c,deep,smoothstep(.904,1.227,depth));
  return mix(c,ink,smoothstep(1.128,1.36,depth));
}

void main() {
  float t = time;
  vec2 uv = vec2(screenUV.x,1.-screenUV.y);
  float swell = smoothstep(-.19,1.18,t), spread = smoothstep(1.04,1.8,t);
  vec2 p = uv+vec2(.008*sin(8.*uv.y+3.2*t+.8)+.012*cos(5.*uv.x+2.*uv.y-3.2*t),
                   .008*cos(6.*uv.x-5.*uv.y+3.*t)+.005*sin(13.*uv.x+4.*uv.y+3.47*t));
  vec2 energy = diffuseWave(p,t,swell,spread);
  float skin = energy.x, body = energy.y;
  vec2 v = p-vec2(0.,.98*(1.-swell));
  v += .017*vec2(cos(8.*v.y+t*2.9-2.*v.x),sin(9.*v.x-3.*t+2.*v.y));
  float cool = (.714-.702*spread)*pool(v,vec2(.724+.021*sin(2.6*t),.582-.094*(t-1.18)),vec2(.162,.17))
             + .789*spread*pool(v,vec2(.009,.266),vec2(.126,.179))
             + .967*pool(v,vec2(.5+.05*sin(2.7*t+1.9),1.027-.532*(t-1.742)),vec2(.177,.219))
             + (.28+.665*spread)*pool(v,vec2(-.047,.849-.14*(t-1.28)),vec2(.162,.167))
             + (.324-.258*spread)*pool(v,vec2(.836,.986-.176*(t-1.22)),vec2(.21,.292));
  float valley = pool(v,vec2(.234,.62-.32*spread),vec2(.171,.244))
               + spread*pool(v,vec2(.692,.544),vec2(.183,.256));
  float depth = (body-.236)*.615+.032*sin(9.*v.x+3.8*v.y-2.1*t);
  depth += .18*(1.-spread)*pool(v,vec2(.456,.226),vec2(.105,.234))
         + .206*spread*pool(v,vec2(.943,.245),vec2(.103,.27))
         - .055*spread*pool(v,vec2(.68,.82),vec2(.079,.26))
         + .045*(1.-spread)*pool(v,vec2(0.,.93),vec2(.168,.228))
         + .114*pool(v,vec2(.226,.991),vec2(.264,.191))
         + .031*pool(v,vec2(.299,.647),vec2(.216,.197))
         - .046*pool(v,vec2(.349,.361),vec2(.061,.388))
         - .157*(1.-spread)*pool(v,vec2(.922,.711),vec2(.092,.222))
         + .075*pool(v,vec2(-.039,.706),vec2(.076,.278))
         + .069*spread*pool(v,vec2(.43,.66),vec2(.1,.39))
         + .125*spread*pool(v,vec2(.984,.868),vec2(.16,.756))
         + cool*smoothstep(.34,.733,skin)-.053*valley;
  depth *= smoothstep(.486,.729,skin);
  float rim = pow(min(1.,skin/.567),1.45);
  float haze = pow(min(1.,(skin+.26*smoothstep(.05,.38,body))/.958),1.1);
  float opacity = mix(rim,haze,.86*valley)*(1.-.281*valley*bell((skin-.439)/.245));
  color = vec4(mix(surface,pigment(depth),opacity),1.);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** Reads the page surface from the theme, so the wave's dark areas match it. */
function readTheme() {
  const root = document.documentElement;
  const dark = root.dataset.theme !== "light";
  const hex = getComputedStyle(root).getPropertyValue("--color-primary-950").trim();
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  const value = match ? parseInt(match[1], 16) : dark ? 0x0c0c0c : 0xfffcf0;
  const rgb = [value >> 16, (value >> 8) & 255, value & 255].map((c) => c / 255) as [
    number,
    number,
    number,
  ];
  return { dark, rgb };
}

export function IntroWave({ className }: { className?: string }) {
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
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.viewport(0, 0, WIDTH, HEIGHT);
    const time = gl.getUniformLocation(program, "time");
    const dark = gl.getUniformLocation(program, "dark");
    const surface = gl.getUniformLocation(program, "surface");

    const applyTheme = () => {
      const theme = readTheme();
      gl.uniform1i(dark, Number(theme.dark));
      gl.uniform3f(surface, ...theme.rgb);
    };
    const draw = (seconds: number) => {
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    applyTheme();

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    // Shader time where the current run picks up. It starts at 0 for the rise,
    // and later resumes the drift where it paused.
    let elapsed = 0;
    let started = 0;
    let onScreen = false;

    // Ease the rise into the hold, so the drift picks up from rest instead of
    // stopping the wave mid-swell.
    const shaderTime = (s: number) => {
      if (s < RISE_S) {
        const x = s / RISE_S;
        return HOLD * (1 - (1 - x) * (1 - x));
      }
      const phase = ((s - RISE_S) / DRIFT_PERIOD_S) * Math.PI * 2;
      return HOLD - (DRIFT * (1 - Math.cos(phase))) / 2;
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(shaderTime(elapsed + (now - started) / 1000));
    };
    const play = () => {
      if (frame || reduced.matches || !onScreen || document.hidden) return;
      started = performance.now();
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
        draw(HOLD);
      } else if (onScreen && !document.hidden) play();
      else pause();
    };

    draw(reduced.matches ? HOLD : 0);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      applyTheme();
      if (!frame) draw(shaderTime(elapsed));
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden
      className={cn("pointer-events-none size-full", className)}
    />
  );
}
