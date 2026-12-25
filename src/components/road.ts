// The road seen from the driver's seat, drawn in one fragment shader.
// Distances are in metres. Lane dashes follow US highway spacing: 10 ft of paint, 30 ft of gap.

export type RoadState = {
  distance: number;
  time: number;
  /** 0 is dusk, 1 is early morning. */
  day: number;
  /** Metres to the car in front. */
  carAhead: number;
  /** 0 to 1, how hard the car in front is braking. */
  brake: number;
};

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 R;
uniform float D, T, day, carZ, brake, hz;

const float F = 1.15;
const float H = 1.28;

float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h1(i), h1(i+1.), f); }
float n2(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1.,0.)), f.x), mix(h2(i+vec2(0.,1.)), h2(i+vec2(1.,1.)), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n2(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float ridge(float x, float s){ return n1(x*1.7+s)*.55 + n1(x*4.1+s*2.)*.28 + n1(x*9.7+s*3.)*.12 + n1(x*31.+s)*.05; }
// Coverage of the interval [a,b] by a pixel of half width w centred on x.
float band(float x, float a, float b, float w){ return clamp((min(x+w, b) - max(x-w, a)) / (2.*w), 0., 1.); }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

vec3 ramp(float y, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e){
  vec3 k = mix(a, b, smoothstep(0., .10, y));
  k = mix(k, c, smoothstep(.07, .27, y));
  k = mix(k, d, smoothstep(.22, .52, y));
  return mix(k, e, smoothstep(.48, .95, y));
}

vec3 horizon(){ return mix(vec3(1.,.62,.36), vec3(1.,.87,.70), day); }

vec3 sky(vec2 p){
  float y = max(p.y, 0.);
  vec3 dusk = ramp(y, vec3(1.,.63,.36), vec3(.93,.45,.44), vec3(.55,.33,.60), vec3(.20,.22,.47), vec3(.07,.11,.27));
  vec3 morn = ramp(y, vec3(1.,.88,.72), vec3(.99,.80,.72), vec3(.76,.80,.93), vec3(.47,.66,.92), vec3(.28,.50,.84));
  vec3 c = mix(dusk, morn, day);
  float sun = exp(-length((p - vec2(-.16, .0)) * vec2(.75, 1.9)) * 4.2);
  c += mix(vec3(.62,.30,.10), vec3(.40,.30,.18), day) * sun;
  vec2 q = vec2(p.x*1.15 + T*.004, p.y*6.5 - p.x*.35);
  float f = fbm(q + fbm(q*1.7)*.55);
  float m = smoothstep(.47, .80, f) * smoothstep(.015, .11, y) * (1. - smoothstep(.34, .70, y));
  vec3 lit = mix(mix(vec3(1.,.66,.46), vec3(.62,.36,.56), smoothstep(.05,.36,y)), mix(vec3(1.,.95,.88), vec3(.95,.95,1.), smoothstep(.05,.36,y)), day);
  return mix(c, lit, m*.62);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5*R) / R.y;
  vec2 p = vec2(uv.x, uv.y - hz);
  float px = 1. / R.y;
  vec3 hor = horizon();
  vec3 col;

  if(p.y > 0.){
    col = sky(p);
    // Three ranges of hills, each closer and darker.
    float a = .030 + .050*ridge(p.x*1.1, 3.1);
    float b = .014 + .046*ridge(p.x*1.9, 9.7);
    float c = .004 + .030*ridge(p.x*3.6, 21.3) + .010*n1(p.x*90.) + .006*n1(p.x*210.);
    vec3 far = mix(vec3(.60,.36,.50), vec3(.72,.76,.90), day);
    vec3 mid = mix(vec3(.33,.22,.41), vec3(.48,.58,.74), day);
    vec3 near = mix(vec3(.10,.09,.20), vec3(.20,.31,.38), day);
    col = mix(col, mix(far, hor, .28), smoothstep(px, -px, p.y - a));
    col = mix(col, mix(mid, hor, .10), smoothstep(px, -px, p.y - b));
    col = mix(col, near, smoothstep(px, -px, p.y - c));
  } else {
    float d = max(-p.y, .0008);
    float z = H*F/d;
    float x = p.x*z/F;
    float wx = max(z*px/F*.75, .004);
    float wz = max(z*z*px/(H*F)*.6, .02) + .32;
    float zw = z + D;
    float haze = 1. - exp(-z*.0062);

    vec3 field = mix(vec3(.085,.075,.155), vec3(.30,.40,.33), day);
    field *= .75 + .5*fbm(vec2(x*.35, zw*.09))*exp(-z*.012) + .12;
    vec3 tar = mix(vec3(.115,.11,.185), vec3(.40,.42,.48), day);
    float grain = (h2(floor(vec2(x*46., zw*16.))) - .5) * exp(-z*.11);
    tar *= 1. + grain*.22 + (n2(vec2(x*1.1, zw*.05))-.5)*.16;
    // Worn wheel tracks.
    tar *= 1. - .10*exp(-pow((abs(x)-.85)/.34, 2.)) ;

    float onRoad = band(x, -6.6, 3.4, wx);
    vec3 g = mix(field, tar, onRoad);

    // Low light skimming the surface.
    float sheen = exp(-abs(p.x + .16 + d*.12)*5.5) * exp(-d*3.2);
    g += mix(vec3(.86,.42,.26), vec3(.50,.42,.32), day) * sheen * (.30 + .5*haze) * mix(.25, 1., onRoad);

    // Headlights.
    float beam = exp(-pow(x/3.3, 2.)) * smoothstep(3.2, 7.5, z) * exp(-z*.048) * (1.-day);
    g += vec3(.42,.37,.31)*beam;

    // Paint.
    float dash = 12.192, on = 3.048;
    float m = mod(zw, dash);
    float along = band(m, 0., on, wz) + band(m - dash, 0., on, wz) + band(m + dash, 0., on, wz);
    along = mix(along, on/dash, smoothstep(dash*.35, dash*1.1, wz));
    float paint = band(x, -1.92, -1.78, wx) * clamp(along, 0., 1.);
    paint += band(x, 1.74, 1.88, wx);
    vec3 white = mix(vec3(.72,.68,.74), vec3(.96,.96,.97), day) + vec3(.45,.40,.32)*beam*1.4;
    g = mix(g, white, clamp(paint, 0., 1.)*.92);
    float yel = band(x, -5.62, -5.48, wx);
    g = mix(g, mix(vec3(.78,.50,.22), vec3(.96,.72,.26), day) + vec3(.3,.2,.05)*beam, yel*.92);

    col = mix(g, mix(hor*vec3(.78,.62,.72), hor, day), haze*.80);
  }

  // Roadside marker posts.
  for(int i=0;i<9;i++){
    float z = mod(float(i)*30. - D, 270.);
    if(z < 3.) continue;
    float s = F/z;
    vec2 base = vec2(4.35*s, -H*s);
    vec2 q = p - base;
    float w = max(.05*s, px*.6);
    float vis = min(1., .05*s/(px*.6)) * exp(-z*.008);
    float post = smoothstep(px, -px, max(abs(q.x) - w, abs(q.y - .5*s) - .5*s));
    col = mix(col, mix(vec3(.16,.13,.24), vec3(.86,.87,.9), day), post*vis);
    float ref = smoothstep(px, -px, max(abs(q.x) - w, abs(q.y - .86*s) - .08*s));
    col += vec3(1.,.62,.24)*ref*vis*(1.-day)*1.1;
  }

  // Oncoming headlights across the median.
  for(int i=0;i<4;i++){
    float fi = float(i);
    float z = mod(fi*117. + h1(fi)*60. - D*1.9, 460.) + 14.;
    float s = F/z;
    vec2 c = vec2((-15.5 - 3.4*step(.5, h1(fi+4.)))*s, (.68-H)*s);
    float dd = min(length(p - c - vec2(.68*s, 0.)), length(p - c + vec2(.68*s, 0.)));
    float r = .10*s;
    col += vec3(1.,.93,.82) * (smoothstep(r+px, r-px, dd) + .0024/(dd*dd*260. + .010)*.05*min(1., 60./z)) * (1.-day*.85) * exp(-z*.004);
  }

  // The car in front.
  {
    float s = F/carZ;
    vec2 q = p - vec2(.0, -H*s);
    float body = box(q - vec2(0., .62*s), vec2(.90, .40)*s, .14*s);
    float cabin = box(q - vec2(0., 1.12*s), vec2(.66, .34)*s, .20*s);
    float shade = exp(-pow(length((q - vec2(0., .05*s))/vec2(1.15*s, .16*s)), 2.));
    col *= 1. - .6*shade;
    vec3 paintC = mix(vec3(.055,.05,.10), vec3(.23,.29,.42), day) + mix(vec3(.10,.05,.05), vec3(.1), day)*smoothstep(.2*s, 1.4*s, q.y);
    col = mix(col, paintC, smoothstep(px, -px, min(body, cabin)));
    float win = box(q - vec2(0., 1.15*s), vec2(.55, .20)*s, .12*s);
    col = mix(col, mix(vec3(.42,.25,.30), vec3(.62,.72,.84), day), smoothstep(px, -px, win)*.8);
    vec2 lp = vec2(abs(q.x) - .70*s, q.y - .74*s);
    float lamp = box(lp, vec2(.15, .065)*s, .03*s);
    float bar = box(q - vec2(0., 1.34*s), vec2(.16, .018)*s, .01*s);
    float power = mix(.55, 1.6, brake);
    col = mix(col, vec3(1.,.13,.10)*power + vec3(.35,.10,.05)*brake, smoothstep(px, -px, lamp));
    col = mix(col, vec3(1.,.25,.18), smoothstep(px, -px, bar)*brake);
    float g = max(lamp, 0.)/s;
    col += vec3(1.,.10,.08) * exp(-g*mix(5.5, 2.1, brake)) * mix(.16, .62, brake) * (1. - day*.8);
  }

  float v = length(uv*vec2(.62, .95));
  col *= 1. - .30*smoothstep(.32, 1.05, v)*(1.-day*.6);
  col += (h2(gl_FragCoord.xy + fract(T)*61.) - .5) / 128.;
  gl_FragColor = vec4(pow(clamp(col, 0., 1.), vec3(.96)), 1.);
}`;

export type RoadRenderer = {
  draw: (s: RoadState) => void;
  resize: () => void;
  dispose: () => void;
};

/** Returns null when WebGL is unavailable, so the CSS sky behind the canvas shows instead. */
export function createRoad(canvas: HTMLCanvasElement, horizon: () => number): RoadRenderer | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { R: u("R"), D: u("D"), T: u("T"), day: u("day"), carZ: u("carZ"), brake: u("brake"), hz: u("hz") };

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * scale);
    const h = Math.round(canvas.clientHeight * scale);
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  resize();

  return {
    resize,
    draw(s) {
      gl.uniform2f(U.R, canvas.width, canvas.height);
      // Every moving pattern repeats over this length, which keeps float precision on phones.
      gl.uniform1f(U.D, s.distance % 109728);
      gl.uniform1f(U.T, s.time % 1000);
      gl.uniform1f(U.day, s.day);
      gl.uniform1f(U.carZ, s.carAhead);
      gl.uniform1f(U.brake, s.brake);
      gl.uniform1f(U.hz, horizon());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
