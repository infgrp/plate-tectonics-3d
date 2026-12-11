
// ═════════════════════════ 보존형 경계: 대륙의 변환 단층(산안드레아스) ═════════════════════════
// 가로 1칸 = 10 m. 단층은 x = 0, 오른쪽 땅이 화면 앞쪽으로 움직이는 우수향 주향 이동 단층.
const SF = { yb: -4, Tc: 150, yrPerS: 25, years: 0, w: 1.5 };
const sfD = () => (RATE.saf * SF.Tc) / 100;                                  // 지진 한 번에 미끄러지는 거리(m)
const sfSlip = (yr) => Math.floor(yr / SF.Tc) * sfD(), sfFar = (yr) => (RATE.saf * yr) / 100;
function sfU(x) { const S = sfSlip(SF.years), U = sfFar(SF.years), s = x < 0 ? 1 : -1; return (s * (S / 2 + ((U - S) / 2) * (2 / Math.PI) * Math.atan(Math.abs(x) / SF.w))) / 10; }
const sfH = (x, z0) => 0.22 + 0.13 * nz2(x * 0.45, z0 * 0.45) - 0.2 * bump(x, 0, 0.32);
function sfTex() {
  const dt = new B.DynamicTexture("sfT", { width: 1024, height: 512 }, scene, true), g = dt.getContext(), W = 1024, H = 512, X = (x) => ((x + 10) / 20) * W, Z = (z) => ((5 - z) / 10) * H;
  SF.paint = () => { const R = REAL() && TIMG.grass && TIMG.soil; if (R) { g.fillStyle = PCTX.createPattern(TIMG.grass, "repeat"); g.fillRect(0, 0, W, H); }
  seed = 5; const cols = ["#6f9a4c", "#86a852", "#b9b06a", "#7d9c58", "#a7a25f", "#5f8f4a"];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const cl = cols[Math.floor(rr(0, 6))], bare = (i * 3 + j) % 4 === 0; if (R) { g.globalAlpha = bare ? 0.88 : 0.3; g.fillStyle = bare ? PCTX.createPattern(TIMG.soil, "repeat") : cl; } else g.fillStyle = cl; g.fillRect(i * 128, j * 128, 128, 128); g.globalAlpha = 1; g.strokeStyle = "rgba(40,60,30,.25)"; g.lineWidth = 2; for (let k = 8; k < 128; k += 12) { g.beginPath(); (i + j) % 2 ? (g.moveTo(i * 128 + k, j * 128), g.lineTo(i * 128 + k, j * 128 + 128)) : (g.moveTo(i * 128, j * 128 + k), g.lineTo(i * 128 + 128, j * 128 + k)); g.stroke(); } }
  for (const [c0, w0] of R ? [["#8a7558", 24], ["#2f6fae", 11]] : [["#3b7fc4", 12]]) { g.strokeStyle = c0; g.lineWidth = w0; g.beginPath(); for (let x = -10; x <= 10; x += 0.25) { const z = 1.2 + 0.5 * Math.sin(x * 0.7); x === -10 ? g.moveTo(X(x), Z(z)) : g.lineTo(X(x), Z(z)); } g.stroke(); }          // 하천
  if (R) { g.strokeStyle = "#8d7a60"; g.lineWidth = 26; g.beginPath(); g.moveTo(0, Z(-2)); g.lineTo(W, Z(-2)); g.stroke(); }
  g.strokeStyle = R ? "#38383c" : "#4a4a4e"; g.lineWidth = 16; g.beginPath(); g.moveTo(0, Z(-2)); g.lineTo(W, Z(-2)); g.stroke(); g.strokeStyle = "#f3e9a6"; g.lineWidth = 2; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(0, Z(-2)); g.lineTo(W, Z(-2)); g.stroke(); g.setLineDash([]);   // 도로
  g.fillStyle = "#f4efe2"; for (let x = -10; x <= 10; x += 0.3) g.fillRect(X(x) - 3, Z(3.4) - 3, 6, 6); g.strokeStyle = "#f4efe2"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, Z(3.4)); g.lineTo(W, Z(3.4)); g.stroke();   // 울타리
  g.fillStyle = R ? PCTX.createPattern(TIMG.soil, "repeat") : "rgba(60,45,30,.55)"; g.fillRect(X(0) - (R ? 13 : 9), 0, R ? 26 : 18, H); g.fillStyle = "#2a1c12"; g.fillRect(X(0) - 2, 0, 4, H);   // 단층 골짜기
  dt.update(); }; SF.paint(); return dt;
}
onTex.push(() => { if (SF.paint && typeof tabK !== "undefined" && tabK === "tra" && VAR.tra === "saf") { SF.paint(); SF.paintW && SF.paintW(); } });
function wallTex() {
  const dt = new B.DynamicTexture("wT", { width: 256, height: 256 }, scene, true), g = dt.getContext(); const L = [[0, "#6b5a3c"], [14, "#b39a6c"], [70, "#9a8460"], [130, "#8a7a66"], [190, "#6f6a66"], [256, "#5a5a5e"]];
  SF.paintW = () => { for (let i = 0; i < L.length - 1; i++) { g.fillStyle = L[i][1]; g.fillRect(0, L[i][0], 256, L[i + 1][0] - L[i][0]); }
    if (REAL() && TIMG.granite && TIMG.soil && TIMG.sand) { for (const [y0, y1, k] of [[0, 16, "soil"], [16, 96, "sand"], [96, 256, "granite"]]) { const pt = PCTX.createPattern(TIMG[k], "repeat"); pt.setTransform(new DOMMatrix().scale(0.5)); g.fillStyle = pt; g.fillRect(0, y0, 256, y1 - y0); } g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, 15, 256, 2); g.fillRect(0, 95, 256, 2); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
    dt.update(); }; SF.paintW(); dt.wrapU = 1; return dt;
}
function buildSAF() {
  SF.years = 0; const nx = 40, nz = 40, xsL = [], xsR = [];
  for (let i = 0; i <= nx; i++) { xsL.push(-10 + (10 * i) / nx); xsR.push((10 * i) / nx); }
  SF.halves = [xsL, xsR].map((xs, hi) => {
    const N = (nx + 1) * (nz + 1), pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), nor = new Float32Array(N * 3), idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; uv[k * 2] = (xs[i] + 10) / 20; uv[k * 2 + 1] = j / nz; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const m = new B.Mesh("sfTop" + hi, scene), vd = new B.VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = nor; vd.uvs = uv; vd.applyToMesh(m, true);
    m.metadata = { info: hi ? "<b>북아메리카판 쪽 땅</b> — 단층 건너편에서 보면 오른쪽으로 움직인다(우수향)." : "<b>태평양판 쪽 땅</b> — 북아메리카판에 대해 북서쪽으로 1년에 약 3.5 cm씩 움직인다. 로스앤젤레스는 이쪽에 있어서 샌프란시스코 쪽으로 다가가고 있다." };
    // 옆면(앞·뒤·바깥·단층면)
    const wn = 2 * (nx + 1) + 4, wp = new Float32Array(wn * 2 * 3), wuv = new Float32Array(wn * 2 * 2), wi = [];
    const strip = (o, n) => { for (let i = 0; i < n - 1; i++) { const a = (o + i) * 2; wi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
    strip(0, nx + 1); strip(nx + 1, nx + 1); strip(2 * nx + 2, 2); strip(2 * nx + 4, 2);
    for (let i = 0; i < wn; i++) { wuv[i * 4] = i / 16; wuv[i * 4 + 1] = 1; wuv[i * 4 + 2] = i / 16; wuv[i * 4 + 3] = 0; }
    const w = new B.Mesh("sfWall" + hi, scene), wd = new B.VertexData(); wd.positions = wp; wd.indices = wi; wd.uvs = wuv; wd.normals = new Float32Array(wn * 6); wd.applyToMesh(w, true);
    w.metadata = { info: "<b>지각의 단면</b> — 변환 단층은 지각을 수직으로 자른다. 깊이 약 15 km까지는 두 땅이 맞물려 붙어 있다가 지진 때 한 번에 미끄러진다. 그래서 <b>천발 지진</b>만 일어난다." };
    return { xs, pos, nor, idx, m, wp, w, hi };
  });
  const tm = new B.StandardMaterial("sfM", scene); tm.diffuseTexture = sfTex(); tm.specularColor = new C3(0.05, 0.05, 0.05); tm.emissiveColor = new C3(0.12, 0.12, 0.12); tm.backFaceCulling = false;
  const wm = new B.StandardMaterial("sfW", scene); wm.diffuseTexture = wallTex(); wm.disableLighting = true; wm.emissiveColor = C3.White(); wm.backFaceCulling = false;
  SF.halves.forEach((h) => { h.m.material = tm; h.w.material = wm; });
  SF.ring = B.MeshBuilder.CreateTorus("ring", { diameter: 1, thickness: 0.05, tessellation: 48 }, scene); SF.ring.material = M("#ffe24a", { e: 1 }); SF.ring.isPickable = false;
  SF.hypo = B.MeshBuilder.CreateSphere("hypo", { diameter: 0.45 }, scene); SF.hypo.material = M("#ffe24a", { e: 1 }); SF.hypo.position.set(0, -1.9, -5.06); SF.hypo.metadata = { info: "<b>진원</b> — 지진이 시작되는 지하의 한 점. 변환 단층의 지진은 깊이 20 km 이내의 <b>천발 지진</b>이다." };
  const am = M("#ffffff", { e: 0.9 }); SF.arr = [];
  for (const s of [1, -1]) { const sh = B.MeshBuilder.CreateCylinder("ash", { height: 1.7, diameter: 0.16 }, scene), hd = B.MeshBuilder.CreateCylinder("ahd", { height: 0.55, diameterTop: 0, diameterBottom: 0.46 }, scene); hd.position.y = 1.1; const a = B.Mesh.MergeMeshes([sh, hd], true); a.material = am; a.rotation.x = (s * Math.PI) / 2; a.position.set(-s * 5, 1.1, 0); a.isPickable = false; SF.arr.push({ a, s }); }
  tag("변환 단층 (산안드레아스 단층)", v3(0, 1.5, 3.5), "hot"); tag("태평양판 쪽", () => v3(-6, 0.9, 4 + sfU(-6)), "big"); tag("북아메리카판 쪽", () => v3(6, 0.9, 4 + sfU(6)), "big");
  tag("도로", () => v3(-7.5, 0.6, -2 + sfU(-7.5)), "dim"); tag("하천", () => v3(4.5, 0.6, 1.2 + 0.5 * Math.sin(3.15) + sfU(4.5)), "dim"); tag("울타리", () => v3(-3.5, 0.6, 3.4 + sfU(-3.5)), "dim");
  updSAF(0, 0);
}
function updSAF(t, dt) {
  CLK += dt; SF.years = t * SF.yrPerS;
  for (const h of SF.halves) {
    const xs = h.xs, nx = xs.length - 1, nz = 40, p = h.pos; let k = 0;
    for (let j = 0; j <= nz; j++) { const z0 = -5 + (10 * j) / nz; for (let i = 0; i <= nx; i++, k++) { const x = xs[i]; p[k * 3] = x; p[k * 3 + 1] = sfH(x, z0); p[k * 3 + 2] = z0 + sfU(x === 0 ? (h.hi ? 1e-6 : -1e-6) : x); } }
    h.m.updateVerticesData(B.VertexBuffer.PositionKind, p); B.VertexData.ComputeNormals(p, h.idx, h.nor); h.m.updateVerticesData(B.VertexBuffer.NormalKind, h.nor);
    const wp = h.wp; let q = 0; const put = (x, y, z) => { wp[q++] = x; wp[q++] = y; wp[q++] = z; wp[q++] = x; wp[q++] = SF.yb; wp[q++] = z; };
    const top = (i, j) => { const o = (j * (nx + 1) + i) * 3; put(p[o], p[o + 1], p[o + 2]); };
    for (let i = 0; i <= nx; i++) top(i, 0); for (let i = 0; i <= nx; i++) top(i, nz);
    const io = h.hi ? nx : 0, ifl = h.hi ? 0 : nx; top(io, 0); top(io, nz); top(ifl, 0); top(ifl, nz);
    h.w.updateVerticesData(B.VertexBuffer.PositionKind, wp);
  }
  const tau = SF.years >= SF.Tc ? (SF.years % SF.Tc) / SF.yrPerS : 9, on = tau < 1.3 && SHOW.eq;
  SF.ring.setEnabled(on); if (on) { SF.ring.position.set(0, 0.12, 0); SF.ring.scaling.set(1 + tau * 14, 1, 1 + tau * 14); SF.ring.visibility = 1 - tau / 1.3; }
  SF.hypo.scaling.setAll(on ? 1.6 - tau * 0.5 : 0.6); SF.hypo.setEnabled(SHOW.eq);
  const sh = on && tau < 0.5 ? (0.5 - tau) * 10 : 0; canvas.style.transform = sh ? `translate(${(Math.sin(CLK * 90) * sh).toFixed(1)}px, ${(Math.cos(CLK * 70) * sh).toFixed(1)}px)` : "";
  for (const o of SF.arr) o.a.position.z = o.s * (-1 + ((CLK * 0.5) % 1) * 1.6);
}
function safGraph() {
  const c = $("graph"); if (!c) return; const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const ymax = Math.ceil(sfFar(1200) / 10) * 10, a = axes(g, W, H, 78, W - 20, 24, H - 74, 0, 1200, 0, ymax, [0, 300, 600, 900, 1200], [0, ymax / 2, [ymax, ymax + " m"]], "시간 (년)");
  curve(g, sfFar, 0, 1200, a.X, a.Y, "#7fe7ff", 3); curve(g, sfSlip, 0, 1200, a.X, a.Y, "#ffd24a", 4, 1200); nowLine(g, a, SF.years, 24, H - 74);
  g.font = "20px 'Noto Sans KR', sans-serif"; g.fillStyle = "#7fe7ff"; g.fillText("멀리 있는 땅(판)이 움직인 거리", 92, 44); g.fillStyle = "#ffd24a"; g.fillText("단층이 실제로 어긋난 거리", 92, 72);
}
const ST_SAF = [
  { n: "두 판이 서로 어긋나 지나간다", t0: 0, d: "변환 단층에서는 두 판이 <b>서로 반대 방향으로 스쳐 지나간다</b>. 판이 벌어지지도 겹치지도 않으므로 지각이 <b>생성되지도 소멸하지도 않는다</b>." },
  { n: "단층이 붙어 있는 동안 땅이 휜다", t0: 10, d: "판은 쉬지 않고 움직이지만 단층면은 마찰로 <b>붙어 있다</b>. 그래서 단층 가까운 땅이 고무처럼 <b>휘면서</b> 힘(탄성 에너지)이 쌓인다. 곧던 도로와 울타리가 휘는 것을 보자." },
  { n: "지진: 한 번에 미끄러진다", t0: 20, d: "쌓인 힘이 마찰보다 커지면 단층이 <b>한 번에 미끄러지며 지진</b>이 일어난다. 휘었던 땅은 펴지고, 도로는 단층에서 끊겨 어긋난다. 이것을 <b>탄성 반발</b>이라고 한다." },
  { n: "어긋남이 쌓인다", t0: 30, d: "지진이 되풀이될 때마다 어긋남이 더해진다. 산안드레아스 단층을 가로지르는 하천은 수천 년 동안 <b>100 m 넘게</b> 꺾였다." },
  { n: "천발 지진은 많고 화산은 없다", t0: 40, d: "변환 단층에서는 <b>천발 지진</b>이 자주 일어난다. 그러나 마그마가 만들어지지 않으므로 <b>화산 활동은 거의 없다</b>." }];
const CAM_SAF = [[v3(0, -0.8, 0), 25, -Math.PI / 2 - 0.5, 0.95], [v3(0, 0, -1.5), 17, -Math.PI / 2 - 0.2, 0.6], [v3(0, -0.5, -3), 18, -Math.PI / 2 - 0.35, 1.05], [v3(0, 0, 0.5), 19, -Math.PI / 2 - 0.1, 0.45], [v3(0, -0.8, 0), 25, -Math.PI / 2 - 0.5, 0.95]];

// ═════════════════════════ 지구본: 판의 경계와 지진·화산 ═════════════════════════
const GL = { R: 6, data: null, img: null, show: { bnd: true, eq: false, vol: false, mov: true }, dt: null, arrows: [] };
const BC = { div: "#ff4d3d", con: "#39b8ff", tra: "#7dff6a" };
const ll = (lat, lon, r = GL.R) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return new V(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), r * Math.cos(a) * Math.sin(b)); };
// 판의 회전(오일러 극): NNR-MORVEL56 (Argus 외, 2011) — [이름, 극 위도, 극 경도, 각속도(°/백만 년), 화살표 위도, 경도]
const PLATES = [["태평양판", -63.58, 114.7, 0.651, 5, -150], ["북아메리카판", -4.85, -80.64, 0.209, 45, -100], ["유라시아판", 48.85, -106.5, 0.223, 52, 60], ["아프리카판", 47.68, -68.44, 0.292, 5, 20],
  ["남극판", 65.42, -118.11, 0.25, -78, 60], ["인도–오스트레일리아판", 33.86, 37.94, 0.632, -25, 130], ["인도판", 50.37, -3.29, 0.544, 18, 78], ["남아메리카판", -22.62, -112.83, 0.109, -12, -55],
  ["나스카판", 46.23, -101.06, 0.696, -18, -92], ["필리핀해판", -46.02, -31.36, 0.91, 17, 133], ["아라비아판", 48.88, -8.49, 0.559, 23, 46], ["코코스판", 26.93, -124.31, 1.198, 9, -98]];
function plateVel(p) {   // 화살표 자리에서의 속도: [동쪽, 북쪽] mm/년
  const r = (d) => (d * Math.PI) / 180, w = r(p[3]), pl = [Math.cos(r(p[1])) * Math.cos(r(p[2])), Math.cos(r(p[1])) * Math.sin(r(p[2])), Math.sin(r(p[1]))], la = r(p[4]), lo = r(p[5]), x = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
  const v = [pl[1] * x[2] - pl[2] * x[1], pl[2] * x[0] - pl[0] * x[2], pl[0] * x[1] - pl[1] * x[0]].map((c) => c * w * 6371);
  return [-Math.sin(lo) * v[0] + Math.cos(lo) * v[1], -Math.sin(la) * Math.cos(lo) * v[0] - Math.sin(la) * Math.sin(lo) * v[1] + Math.cos(la) * v[2]];
}
const PLACES = [["대서양 중앙 해령", 30, -42, "div", "ridge", "발산형"], ["아이슬란드", 65, -18, "div", "ridge", "발산형"], ["동아프리카 열곡대", -3, 36, "div", "rift", "발산형"], ["페루–칠레 해구 · 안데스", -22, -70, "conv", "oc", "수렴형"],
  ["일본 해구", 38, 143.5, "conv", "oc", "수렴형"], ["마리아나 해구", 13, 146.5, "conv", "oo", "수렴형"], ["히말라야", 29, 84, "conv", "cc", "수렴형"], ["산안드레아스 단층", 36, -120.5, "tra", "saf", "보존형"], ["하와이 (열점)", 19.6, -155.5, "force", "hot", "판 내부"]];
function goPlace(i) { const p = PLACES[i]; VAR[p[3]] = p[4]; openTab(p[3]); }
function glPaint() {
  if (!GL.dt || !GL.img) return; const g = GL.dt.getContext(), W = 4096, H = 2048, X = (lon) => ((lon + 180) / 360) * W, Y = (lat) => ((90 - lat) / 180) * H, d = GL.data;
  g.drawImage(GL.img, 0, 0, W, H); if (!d) { GL.dt.update(); return; }
  if (GL.show.eq) for (let i = 0; i < d.eq.length; i += 4) { g.fillStyle = eqCol(d.eq[i + 2]); g.globalAlpha = 0.85; g.beginPath(); g.arc(X(d.eq[i]), Y(d.eq[i + 1]), 3 + (d.eq[i + 3] - 6) * 3, 0, 6.2832); g.fill(); } g.globalAlpha = 1;
  if (GL.show.bnd) for (const [k, c] of [["div", BC.div], ["con", BC.con], ["sub", BC.con], ["tra", BC.tra]]) { const a = d[k]; g.strokeStyle = "rgba(0,0,0,.6)"; g.lineCap = "round";
    for (const pass of [0, 1]) { g.lineWidth = pass ? 5 : 9; if (pass) g.strokeStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - a[i + 2]) > 180) continue; g.moveTo(X(a[i]), Y(a[i + 1])); g.lineTo(X(a[i + 2]), Y(a[i + 3])); } g.stroke(); } }
  if (GL.show.vol) for (let i = 0; i < d.vol.length; i += 2) { const x = X(d.vol[i]), y = Y(d.vol[i + 1]); g.fillStyle = "#ff2d2d"; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 8, y + 6); g.lineTo(x - 8, y + 6); g.closePath(); g.fill(); g.stroke(); }
  GL.dt.update();
}
function buildGlobe() {
  const R = GL.R, n = 96, m = 48, pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = ll(90 - (180 * j) / m, -180 + (360 * i) / n); pos.push(p.x, p.y, p.z); nor.push(p.x / R, p.y / R, p.z / R); uv.push(i / n, 1 - j / m); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new B.Mesh("globe", scene), vd = new B.VertexData(); vd.positions = pos; vd.normals = nor; vd.uvs = uv; vd.indices = idx; vd.applyToMesh(g);
  GL.dt = new B.DynamicTexture("glT", { width: 4096, height: 2048 }, scene, true); const mt = new B.StandardMaterial("glM", scene); mt.diffuseTexture = GL.dt; mt.emissiveColor = new C3(0.55, 0.55, 0.55); mt.specularColor = new C3(0.12, 0.12, 0.12); mt.backFaceCulling = false; g.material = mt;
  g.metadata = { info: "<b>지구의 겉</b> — 암석권은 10여 개의 큰 판과 여러 작은 판으로 나뉘어 있다. 바다 밑의 밝은 띠가 해령, 대륙 가장자리의 어두운 띠가 해구이다. 지진과 화산은 판의 경계를 따라 띠 모양으로 분포한다." };
  const gctx = GL.dt.getContext(); gctx.fillStyle = "#1c3a5c"; gctx.fillRect(0, 0, 4096, 2048); GL.dt.update();
  if (GL.img) glPaint(); else { const im = new Image(); im.onload = () => { GL.img = im; glPaint(); }; im.src = "textures/earth_topo_bathy_4k.jpg"; }
  if (!GL.data) fetch("data.json").then((r) => r.json()).then((d) => { GL.data = d; glPaint(); }).catch(() => {});
  const hid = (p) => V.Dot(p, camera.position) < R * R * 1.02;
  // 판의 이동 화살표와 이름
  GL.arrows = []; const am = M("#ffffff", { e: 0.85 });
  for (const p of PLATES) { const [ve, vn] = plateVel(p), sp = Math.hypot(ve, vn), o = ll(p[4], p[5], R * 1.012), la = (p[4] * Math.PI) / 180, lo = (p[5] * Math.PI) / 180;
    const E = new V(-Math.sin(lo), 0, Math.cos(lo)), N = new V(-Math.sin(la) * Math.cos(lo), Math.cos(la), -Math.sin(la) * Math.sin(lo)), dir = E.scale(ve / sp).add(N.scale(vn / sp)), L = 0.5 + sp / 70;
    const sh = B.MeshBuilder.CreateCylinder("gs", { height: L, diameter: 0.09 }, scene), hd = B.MeshBuilder.CreateCylinder("gh", { height: 0.3, diameterTop: 0, diameterBottom: 0.28 }, scene); sh.position.y = L / 2; hd.position.y = L + 0.13;
    const a = B.Mesh.MergeMeshes([sh, hd], true); a.material = am; a.position = o; a.rotationQuaternion = upTo(dir, new B.Quaternion()); a.metadata = { info: `<b>${p[0]}</b> — 화살표 자리에서 1년에 약 <b>${(sp / 10).toFixed(1)} cm</b>씩 움직인다(지구 전체의 판이 평균적으로 돌지 않는다고 본 기준, NNR-MORVEL56 모형).` }; GL.arrows.push(a);
    const tp = ll(p[4], p[5], R * 1.03); tag(`${p[0]} <small>${(sp / 10).toFixed(1)} cm/년</small>`, () => (GL.show.mov && !hid(tp) ? tp : null), "plate"); }
  PLACES.forEach((p, i) => { const q = ll(p[1], p[2], R * 1.015), t = tag(`${p[0]}`, () => (hid(q) ? null : q), "place " + p[3]); t.el.onclick = () => goPlace(i); t.el.title = p[3] === "force" ? "열점 탭으로" : p[5] + " 경계 탭으로"; });
}
function updGlobe(t, dt) { CLK += dt; if (TL.playing && !camTw) camera.alpha -= dt * 0.07 * TL.speed; for (const a of GL.arrows) a.setEnabled(GL.show.mov); }
const ST_GLOBE = [
  { n: "판의 경계", t0: 0, d: "지구의 겉은 여러 조각의 <b>판</b>으로 나뉘어 있다. 이웃한 판이 <b>멀어지는 곳(발산형)</b>, <b>가까워지는 곳(수렴형)</b>, <b>어긋나는 곳(보존형)</b>을 색으로 나누어 그렸다." },
  { n: "판은 1년에 수 cm씩 움직인다", t0: 8, d: "흰 화살표가 판이 움직이는 방향이다. 길수록 빠르다. 손톱이 자라는 빠르기와 비슷한 <b>1년에 1~10 cm</b>이지만 1억 년이면 수천 km가 된다." },
  { n: "지진은 판의 경계에서 일어난다", t0: 16, d: "1990~2024년에 일어난 <b>규모 6 이상 지진</b> 약 5천 개의 자리이다. 거의 모두 판의 경계 위에 있다. 심발 지진(분홍)은 수렴형 경계에만 있다." },
  { n: "화산도 판의 경계를 따라 늘어선다", t0: 25, d: "빨간 세모가 최근 1만 년 안에 분출한 화산이다. 태평양을 둘러싼 수렴형 경계에 특히 많아 <b>불의 고리(환태평양 화산대)</b>라고 한다." },
  { n: "대표 장소를 눌러 보자", t0: 33, d: "지구본의 <b>이름표를 누르면</b> 그 경계에서 판이 어떻게 움직이는지 3D 단면으로 볼 수 있다." }];
const GL_STAGE = [{ bnd: true, eq: false, vol: false, mov: false }, { bnd: true, eq: false, vol: false, mov: true }, { bnd: true, eq: true, vol: false, mov: false }, { bnd: true, eq: false, vol: true, mov: false }, { bnd: true, eq: true, vol: true, mov: true }];
function glSync() { $("panel").querySelectorAll("[data-gl]").forEach((b) => b.classList.toggle("on", GL.show[b.dataset.gl])); }
