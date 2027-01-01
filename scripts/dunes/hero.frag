#version 300 es
precision highp float;
// Render at time 2.8, dawn 1, and sunrise 0 for the hero still.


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
  float shape = 1.-smoothstep(.03, clamp(pixel,.108,.46), length(fract(grid)-offset));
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
  air *= 1. - .48*sunrise*(1. - smoothstep(-.035, 0., rd.y));

  vec3 col;
  float t = march(ro, rd);
  if (t >= FAR) {
    col = air + vec3(.018,.024,.039)*stars(rd)*(1.-.85*sunrise);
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
    if (t < 36.) {
      float phase = dot(p.xz,vec2(.40,-1.))*6.4 + 2.5*noise(p.xz*.47);
      float filterWidth = 48.*t/resolution.y;
      float detail = (1.-smoothstep(.65,2.8,filterWidth))*smoothstep(.64,.95,n.y);
      sand *= 1. + (.14*sin(phase) + .024*sin(phase*2. + .4))*detail*(1.-smoothstep(17.,36.,t));
    }
    float haze = 1.-exp(-t*mix(.021, .019, sunrise));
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
}