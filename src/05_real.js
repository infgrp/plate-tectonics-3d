
// ═════════════════════════ 사실적으로 보기: 암석 사진 재질, 달궈진 맨틀, 물 ═════════════════════════
let LOOK = QS.get("look") === "flat" ? "flat" : "real";
const REAL = () => LOOK === "real";
SHOW.arrow = false;
// [파일, 목표 밝기, 곱할 색] — 단면 캔버스에 무늬로 쓴다 (Poly Haven, CC0)
const TXN = { basalt: ["ph_dark_rock", 0.25, "#d5dbe8"], granite: ["ph_rock_face", 0.6, "#f2e8de"], perid: ["ph_rock_face_03", 0.34, "#c2dca2"], sand: ["ph_aerial_sand", 0.64, "#fff0cf"], soil: ["ph_dirt", 0.3, "#e6b88c"], grass: ["ph_aerial_grass_rock", 0.4, "#d6f0a8"] };
const TIMG = {}, TPAT = {}, onTex = [], PCTX = document.createElement("canvas").getContext("2d");
for (const [k, [f, lum, tint]] of Object.entries(TXN)) { const im = new Image(); im.onload = () => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 512, 512);
  const d = g.getImageData(0, 0, 512, 512).data; let s = 0; for (let i = 0; i < d.length; i += 64) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; const avg = s / (d.length / 64) / 255, tc = rgbOf(tint), tl = 0.3 * tc[0] + 0.59 * tc[1] + 0.11 * tc[2];
  g.filter = `brightness(${(lum / avg / tl).toFixed(3)}) contrast(1.15)`; g.drawImage(im, 0, 0, 512, 512); g.filter = "none"; g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(0, 0, 512, 512);
  TIMG[k] = c; onTex.forEach((fn) => fn()); }; im.src = `textures/${f}.jpg`; }
function mat(k, flat, dx = 0, sc = 0.5) { if (!REAL() || !TIMG[k]) return flat; const p = TPAT[k] || (TPAT[k] = PCTX.createPattern(TIMG[k], "repeat")); p.setTransform(new DOMMatrix().translate(dx, 0).scale(sc)); return p; }
const MT = { lm: () => mat("perid", COL.lm), oc: () => mat("basalt", COL.oc, 0, 0.36), cc: () => mat("granite", COL.cc), sed: () => mat("sand", COL.sed, 0, 0.3),
  water: (g) => { if (!REAL() || !BLK) return COL.water; const gr = g.createLinearGradient(0, BLK.Y(0), 0, BLK.Y(-2.6)); gr.addColorStop(0, "rgba(86,160,205,.34)"); gr.addColorStop(1, "rgba(6,44,88,.8)"); return gr; } };
function fillAsth(g, X, Y, yTop, yb) { if (REAL()) { const mt = BLK.o.mtop ?? -2, gr = g.createLinearGradient(0, Y(mt + 1.2), 0, Y(mt)); gr.addColorStop(0, "#6b1a0a"); gr.addColorStop(1, "#4a0d06"); g.fillStyle = gr; g.fillRect(0, 0, BLK.TW, Y(mt) + 1); return; } g.fillStyle = asthBg(g, X, Y, yTop, yb); g.fillRect(0, 0, BLK.TW, BLK.TH); }
function hotGlow(g) { if (REAL()) { g.shadowColor = "#ff7a1a"; g.shadowBlur = 26; } }
const matLg = (extra = []) => (REAL() ? lg([["#3b3e46", "현무암 (해양 지각)"], ["#cbb9a6", "화강암 (대륙 지각)"], ["#55614a", "감람암 (암석권의 맨틀)"], ["#d9571c", "달궈진 맨틀 (연약권, 밝을수록 뜨겁다)"], ["#ffc23a", "마그마"]].concat(extra))
  : lg([[COL.oc, "해양 지각"], [COL.cc, "대륙 지각"], [COL.lm, "암석권의 맨틀"], [COL.as1, "연약권"], [COL.mag, "마그마"]].concat(extra)));
// ───────── 셰이더 ─────────
const VS = `precision highp float; attribute vec3 position; attribute vec3 normal; attribute vec4 color; uniform mat4 world; uniform mat4 worldViewProjection; varying vec3 vP; varying vec3 vN; varying vec4 vC;
void main(){ vec4 w = world * vec4(position, 1.0); vP = w.xyz; vN = normal; vC = color; gl_Position = worldViewProjection * vec4(position, 1.0); }`;
B.Effect.ShadersStore.terrVertexShader = VS; B.Effect.ShadersStore.seaVertexShader = VS; B.Effect.ShadersStore.mantleVertexShader = VS;
B.Effect.ShadersStore.terrFragmentShader = `precision highp float; varying vec3 vP; varying vec3 vN; varying vec4 vC;
uniform sampler2D tGrass; uniform sampler2D tSoil; uniform sampler2D tRock; uniform sampler2D tSand; uniform sampler2D tBasalt; uniform vec3 sun; uniform float sea; uniform float tile;
void main(){ vec2 st = vP.xz * tile; vec3 N = normalize(vN); if (N.y < 0.0) N = -N; float h = vP.y, sl = 1.0 - N.y;
  vec3 g = texture2D(tGrass, st).rgb * vec3(0.8, 1.0, 0.62), s = texture2D(tSoil, st).rgb * 1.1, r = texture2D(tRock, st * 0.7).rgb * 1.1, sd = texture2D(tSand, st).rgb, b = texture2D(tBasalt, st * 1.3).rgb * 0.75;
  vec3 c = mix(g, s, clamp(smoothstep(0.3, 0.75, h) + vC.b, 0.0, 1.0));
  c = mix(c, r, clamp(smoothstep(0.65, 1.15, h) + smoothstep(0.2, 0.48, sl), 0.0, 1.0));
  c = mix(c, vec3(0.95, 0.96, 1.0), smoothstep(1.5, 1.8, h) * (1.0 - smoothstep(0.5, 0.85, sl)));
  c = mix(sd * vec3(0.8, 0.82, 0.8), c, smoothstep(0.0, 0.08, h));
  c = mix(c, b, vC.r);
  float d = max(dot(N, -sun), 0.0); vec3 lit = c * (0.42 + 0.2 * N.y + 0.9 * d) * (1.0 - 0.35 * smoothstep(0.3, 0.8, sl));
  if (sea > 0.5) lit *= mix(vec3(1.0), vec3(0.3, 0.55, 0.74), smoothstep(0.0, -1.3, h));
  lit += vec3(1.0, 0.33, 0.05) * vC.g; gl_FragColor = vec4(lit, 1.0); }`;
B.Effect.ShadersStore.seaFragmentShader = `precision highp float; varying vec3 vP; uniform vec3 cam; uniform vec3 sun; uniform float t;
float w(vec2 p){ return sin(p.x * 2.1 + t * 1.3) + sin(p.y * 2.7 - t * 1.1) + 0.6 * sin((p.x + p.y) * 4.3 + t * 1.9) + 0.4 * sin((p.x * 1.3 - p.y * 2.2) * 5.1 - t * 2.3) + 0.25 * sin(p.x * 11.0 + p.y * 9.0 + t * 3.1) + 0.15 * sin(p.x * 23.0 - p.y * 19.0 - t * 4.0); }
void main(){ float e = 0.03; float hx = w(vP.xz + vec2(e, 0.0)) - w(vP.xz - vec2(e, 0.0)), hz = w(vP.xz + vec2(0.0, e)) - w(vP.xz - vec2(0.0, e));
  vec3 n = normalize(vec3(-hx * 0.22, 1.0, -hz * 0.22)); vec3 V = normalize(cam - vP); if (V.y < 0.0) n.y = -n.y;
  float f = 0.05 + 0.95 * pow(1.0 - max(dot(n, V), 0.0), 4.0); vec3 R = reflect(-V, n);
  vec3 sky = mix(vec3(0.36, 0.52, 0.74), vec3(0.82, 0.9, 0.98), clamp(abs(R.y), 0.0, 1.0)); float sp = pow(max(dot(reflect(sun, n), V), 0.0), 80.0);
  gl_FragColor = vec4(mix(vec3(0.02, 0.17, 0.31), sky, f) + vec3(1.0, 0.95, 0.8) * sp * 0.8, mix(0.5, 0.92, f)); }`;
B.Effect.ShadersStore.mantleFragmentShader = `precision highp float; varying vec3 vP; uniform sampler2D tRock; uniform float t; uniform vec3 up[4]; uniform vec3 dn[4]; uniform float yTop; uniform float yb;
vec2 vel(vec2 p){ float top = smoothstep(yTop - 2.6, yTop - 0.2, p.y), bot = 1.0 - smoothstep(yb, yb + 2.4, p.y); vec2 v = vec2(0.0);
  for (int i = 0; i < 4; i++) { vec3 u = up[i]; float dx = p.x - u.x, gs = exp(-dx * dx / (u.y * u.y)), sd = sign(dx) * (1.0 - exp(-abs(dx) / u.y)) * exp(-abs(dx) / 7.0);
    v.y += u.z * gs * (1.0 - top); v.x += u.z * sd * (top - bot * 0.7);
    vec3 d = dn[i]; dx = p.x - d.x; gs = exp(-dx * dx / (d.y * d.y)); sd = sign(dx) * (1.0 - exp(-abs(dx) / d.y)) * exp(-abs(dx) / 7.0);
    v.y -= d.z * gs * (1.0 - top) * (1.0 - bot); v.x += d.z * sd * (bot * 0.7 - top); }
  return v; }
vec3 ramp(float T){ vec3 c = mix(vec3(0.06, 0.015, 0.015), vec3(0.4, 0.05, 0.025), smoothstep(0.05, 0.32, T)); c = mix(c, vec3(0.8, 0.2, 0.035), smoothstep(0.3, 0.55, T)); c = mix(c, vec3(1.0, 0.52, 0.09), smoothstep(0.55, 0.8, T)); return mix(c, vec3(1.0, 0.88, 0.45), smoothstep(0.8, 1.05, T)); }
void main(){ vec2 p = vP.xy; float dep = clamp((yTop - p.y) / (yTop - yb), 0.0, 1.0); float T = 0.34 + 0.24 * dep - 0.14 * smoothstep(yTop - 1.3, yTop, p.y);
  for (int i = 0; i < 4; i++) { float dx = p.x - up[i].x; T += 0.44 * up[i].z * exp(-dx * dx / (up[i].y * up[i].y * 2.4)) * (0.6 + 0.4 * dep); dx = p.x - dn[i].x; T -= 0.3 * dn[i].z * exp(-dx * dx / (dn[i].y * dn[i].y * 2.0)) * (1.0 - 0.4 * dep); }
  vec2 v = vel(p); float ph = fract(t * 0.05); vec2 uv = p * 0.17;
  float a = dot(texture2D(tRock, uv - v * ph * 0.16).rgb, vec3(0.33)), b = dot(texture2D(tRock, uv + 0.37 - v * fract(ph + 0.5) * 0.16).rgb, vec3(0.33)); float k = mix(b, a, 1.0 - abs(2.0 * ph - 1.0));
  float a2 = dot(texture2D(tRock, uv * 3.1 - v * ph * 0.5).rgb, vec3(0.33)), b2 = dot(texture2D(tRock, uv * 3.1 + 0.61 - v * fract(ph + 0.5) * 0.5).rgb, vec3(0.33)); k = 0.6 * k + 0.4 * mix(b2, a2, 1.0 - abs(2.0 * ph - 1.0));
  k = clamp((k - 0.25) * 2.2, 0.0, 1.3); T += (k - 0.55) * 0.3; gl_FragColor = vec4(ramp(T) * (0.62 + 0.62 * k), 1.0); }`;
const BT = {}; const btex = (f) => BT[f] || (BT[f] = new B.Texture(`textures/${f}.jpg`, scene));
const SUN = new V(0.4, -0.7, 1).normalize();
function terrMat(sea, tile = 0.34) { const m = new B.ShaderMaterial("terr", scene, "terr", { attributes: ["position", "normal", "color"], uniforms: ["world", "worldViewProjection", "sun", "sea", "tile"], samplers: ["tGrass", "tSoil", "tRock", "tSand", "tBasalt"] });
  m.setTexture("tGrass", btex("ph_aerial_grass_rock")); m.setTexture("tSoil", btex("ph_dirt")); m.setTexture("tRock", btex("ph_aerial_rocks_02")); m.setTexture("tSand", btex("ph_aerial_sand")); m.setTexture("tBasalt", btex("ph_dark_rock"));
  m.setVector3("sun", SUN); m.setFloat("sea", sea ? 1 : 0); m.setFloat("tile", tile); m.backFaceCulling = false; return m; }
function seaMat() { const m = new B.ShaderMaterial("sea", scene, "sea", { attributes: ["position", "normal", "color"], uniforms: ["world", "worldViewProjection", "sun", "cam", "t"], needAlphaBlending: true }); m.setVector3("sun", SUN); m.backFaceCulling = false; return m; }
function mantleMat() { const m = new B.ShaderMaterial("mantle", scene, "mantle", { attributes: ["position", "normal", "color"], uniforms: ["world", "worldViewProjection", "t", "up", "dn", "yTop", "yb"], samplers: ["tRock"] }); m.setTexture("tRock", btex("ph_rock_face_03")); m.backFaceCulling = false; return m; }
function setFlow(m, f, yb) { const a = new Array(12).fill(0), d = new Array(12).fill(0); for (let i = 0; i < 4; i++) { a[i * 3 + 1] = d[i * 3 + 1] = 1; }
  (f.up || []).forEach((u, i) => a.splice(i * 3, 3, ...u)); (f.dn || []).forEach((u, i) => d.splice(i * 3, 3, ...u)); m.setArray3("up", a); m.setArray3("dn", d); m.setFloat("yTop", f.yTop); m.setFloat("yb", yb); m.setFloat("t", CLK); }
