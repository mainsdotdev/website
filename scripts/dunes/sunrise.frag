#version 300 es
precision highp float;

in vec2 screenUV;
uniform vec2 resolution;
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
  float bend = .42*sin(p.x*.091 + .74*sin(p.y*.064))
             + .17*sin(p.x*.24 - p.y*.075) + .30*noise(p*.065);
  float ridge = dune(p.y*.063 + p.x*.014 + bend, .76);
  float height = 2.5 + 1.05*sin(p.x*.075 - p.y*.036 + 1.2);
  float secondary = dune(p.y*.112 - p.x*.039 + bend*.60, .69);
  return height*ridge + .44*secondary + .48*sin(p.x*.047 + p.y*.039);
}

vec3 normalAt(vec2 p, float e) {
  return normalize(vec3(terrain(p-vec2(e,0.))-terrain(p+vec2(e,0.)), 2.*e,
                        terrain(p-vec2(0.,e))-terrain(p+vec2(0.,e))));
}

const float FAR = 156.;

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

// Camera looks across the dunes, with the first light on the far right.
void main() {
  float aspect = resolution.x / resolution.y;
  vec2 uv = (screenUV - .5) * vec2(aspect, 1.);
  float pitch = .118;
  float yaw = -.38;
  vec3 heading = vec3(sin(yaw), 0., cos(yaw));
  vec3 right = vec3(cos(yaw), 0., -sin(yaw));
  vec3 upAxis = vec3(0., 1., 0.);
  vec3 forward = heading * cos(pitch) + upAxis * sin(pitch);
  vec3 up = cross(forward, right);
  float wide = smoothstep(.62, 1.55, aspect);
  float focalLength = mix(.92, 1.28, wide);
  vec3 ray = normalize(forward * focalLength + uv.x * right + uv.y * up);
  vec3 camera = vec3(-11.8, 4.9, 3.6);

  float east = mix(.24, .47, wide);
  vec3 sun = normalize(heading + east * right + .02 * upAxis);
  vec3 light = normalize(heading + east * right + .24 * upAxis);
  float elevation = max(ray.y, 0.);
  float eastOffset = dot(ray, right) - dot(sun, right);
  float angle = 1. - dot(ray, sun);
  float horizon = exp(-10. * elevation);
  float glow = exp(-5.2 * eastOffset * eastOffset - 18. * elevation);
  vec3 air = vec3(.006, .007, .017) + vec3(.035, .020, .031) * horizon
           + vec3(.255, .089, .032) * glow
           + vec3(.050, .014, .004) * exp(-95. * angle);
  vec3 col = air;

  float distanceToSand = march(camera, ray);
  if (distanceToSand < FAR) {
    vec3 p = camera + ray * distanceToSand;
    vec3 n = normalAt(p.xz, .028 + .7 * distanceToSand / resolution.y);
    float lit = max(dot(n, light), 0.);
    if (lit > .01 && distanceToSand < 72.) {
      float shade = shadow(p + n * .065, light);
      lit *= mix(.30 + .70 * shade, 1., smoothstep(35.,72.,distanceToSand));
    }

    float skyLight = .32 + .68 * max(dot(n, normalize(vec3(-.45,.65,-.30))), 0.);
    vec3 sand = vec3(.38,.153,.066) * lit + vec3(.036,.030,.055) * skyLight;
    float distanceFade = 1. - smoothstep(15., 47., distanceToSand);
    if (distanceFade > 0.) {
      float phase = dot(p.xz,vec2(.48,-1.)) * 9.4 + 3.8 * noise(p.xz * .38);
      float ripples = .095*sin(phase) + .028*sin(phase * 2. + .4);
      sand *= 1. + ripples * distanceFade * smoothstep(.48,.92,n.y);
    }

    // The silhouettes stay cooler and darker than the sky through the haze.
    float horizonFade = smoothstep(57.,126.,distanceToSand);
    vec3 haze = mix(air * vec3(.71,.71,.79), air, horizonFade);
    float depth = mix(1. - exp(-distanceToSand * .018), 1., horizonFade);
    col = mix(sand, haze, depth);
  } else if (ray.y > 0.) {
    float sunDisk = 1. - smoothstep(.000037,.000049,angle);
    col += vec3(.79,.40,.16) * sunDisk;
  }

  // Leave a low-contrast area behind the title and the links.
  float title = exp(-4. * uv.x * uv.x - 21. * (uv.y-.19) * (uv.y-.19));
  col *= 1. - .3 * title;
  col = pow(max(col, 0.), vec3(1./2.2));
  col += (hash(gl_FragCoord.xy) - .5) / 255.;
  color = vec4(col, 1.);
}
