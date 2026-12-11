// ═════════════════════════ 판 구조론 실험실 ═════════════════════════
// 이 파일은 src/*.js 를 이어 붙여 만든다(build.sh). 직접 고치지 말고 src 를 고친다.
const INFO = {
  litho: "<b>암석권(판)</b> — 지각과 맨틀의 맨 윗부분을 합친 단단한 층. 두께는 약 100 km이고, 10여 개의 조각(판)으로 나뉘어 1년에 수 cm씩 움직인다.",
  asth: "<b>연약권</b> — 암석권 아래 깊이 약 100~400 km의 맨틀. 고체이지만 일부가 녹아 있어 아주 천천히 흐른다. 판은 이 위에 떠서 움직인다.",
  ocrust: "<b>해양 지각</b> — 현무암질 암석으로 되어 있다. 두께 약 5~10 km, 밀도 약 3.0 g/cm³로 대륙 지각보다 얇고 무겁다. 해령에서 만들어지고 해구에서 사라진다.",
  ccrust: "<b>대륙 지각</b> — 화강암질 암석으로 되어 있다. 두께 약 35 km(큰 산맥 아래는 70 km), 밀도 약 2.7 g/cm³로 가벼워서 맨틀 속으로 잘 가라앉지 않는다.",
  water: "<b>바다</b> — 해령의 꼭대기는 수심 약 2.5 km, 오래된 해양저는 5~6 km, 해구는 8~11 km이다.",
  sed: "<b>해저 퇴적물</b> — 해령에서 멀어질수록 쌓인 시간이 길어 두꺼워진다. 해령 꼭대기에는 거의 없다.",
  magma: "<b>마그마</b> — 맨틀 물질이 녹은 것. 해령에서는 압력이 낮아져서, 섭입대에서는 물이 들어와 녹는점이 낮아져서 생긴다.",
  mantle: "<b>맨틀</b> — 깊이 약 2900 km까지의 고체 암석층. 방사성 원소의 열과 지구 내부의 열로 아주 느리게 대류한다.",
  slab: "<b>섭입하는 판</b> — 차갑고 무거운 해양판이 다른 판 아래로 비스듬히 들어간다. 판을 따라 지진이 일어나는 깊이가 점점 깊어진다(베니오프대).",
  core: "<b>외핵</b> — 깊이 2900 km 아래의 액체 철·니켈 층. 맨틀 바닥을 데워 플룸(뜨거운 상승류)을 만든다.",
  fault: "<b>변환 단층</b> — 두 판이 서로 반대 방향으로 미끄러지는 경계. 지각이 새로 생기지도 사라지지도 않아 보존형 경계라고 한다.",
  top: "<b>지표</b> — 높낮이는 알아보기 쉽도록 실제보다 크게 과장해 그렸다.",
};
const v3 = (x, y, z = 0) => new V(x, y, z);
const QS = new URLSearchParams(location.search);
const VAR = { div: "ridge", conv: "oc", tra: "ridge", force: "force" };
const HALF_ = -Math.PI / 2;          // 탭마다 고른 유형
const SHOW = { eq: true, volc: true, magma: true };              // 표시 켜고 끄기
const RATE = { ridge: 5, rift: 1, oc: 7, oo: 9, cc: 5, tra: 5, saf: 3.5, force: 8, hot: 8.6 };   // cm/년
let SIM = 0;                                                     // 쌓인 지질 시간(백만 년). 재생 중에만 흐른다
let CLK = 0;                                                     // 실제 시간(초). 깜박임·화살표 흐름
const BW = 20, BD = 10;                                          // 블록의 가로·앞뒤 길이
const COL = { oc: "#3f4a5c", ocL: "#59667c", cc: "#b89d72", ccD: "#9c8058", lm: "#66704a", as1: "#c8642b", as2: "#8d3a1d", sed: "#cdb98a", mag: "#ff5a2a",
  eqS: "#ffe24a", eqM: "#ff9a2e", eqD: "#ff3d7a", water: "rgba(52,120,190,.78)" };
const nz2 = (x, z) => Math.sin(x * 1.7 + z * 2.3) * Math.sin(x * 0.9 - z * 1.3 + 1.7) * 0.5 + Math.sin(x * 4.1 + z * 3.7 + 0.5) * Math.sin(x * 3.3 - z * 5.1) * 0.25 + Math.sin(x * 8.3 + z * 7.9) * Math.sin(x * 9.1 - z * 6.7) * 0.12;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const LAND = [[0, [0.27, 0.43, 0.22]], [0.35, [0.42, 0.47, 0.25]], [0.8, [0.5, 0.42, 0.3]], [1.3, [0.52, 0.48, 0.45]], [1.75, [0.94, 0.95, 0.97]], [9, [0.97, 0.98, 1]]];
function landCol(h) { for (let i = 1; i < LAND.length; i++) if (h < LAND[i][0]) return mix3(LAND[i - 1][1], LAND[i][1], (h - LAND[i - 1][0]) / (LAND[i][0] - LAND[i - 1][0])); return LAND[5][1]; }
function seaCol(h) { const t = clamp(-h / 1.6); return mix3([0.62, 0.6, 0.48], [0.2, 0.24, 0.3], Math.sqrt(t)); }
const topoCol = (h) => (h >= 0 ? landCol(h) : seaCol(h));
const lg = (items) => `<div class="legend">${items.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, key) { const tb = $(id); if (!tb) return; tb.querySelectorAll("tr[data-s]").forEach((r) => r.classList.toggle("hl", r.dataset.s.split(",").includes(String(key)))); }
// 누른 자리에 따라 설명이 달라지는 면
function infoAt(mesh, fn) { mesh.isPickable = true; mesh.metadata = { get info() { const h = scene.pick(scene.pointerX, scene.pointerY, (m) => m === mesh); return (h && h.hit && fn(h.pickedPoint)) || INFO.top; } }; }

// ───────── 캔버스 그리기 도구 ─────────
function gArrow(g, x1, y1, x2, y2, col, w = 5, head = 16) {
  g.shadowBlur = 0; const a = Math.atan2(y2 - y1, x2 - x1); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head); g.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head); g.closePath(); g.fill();
}
function gPath(g, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }
function gDot(g, x, y, r, col, a = 1) { g.shadowBlur = REAL() && HOTC.has(col) ? 16 : 0; g.shadowColor = "#ff7a1a"; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.globalAlpha = 1; g.shadowBlur = 0; }
const HOTC = new Set(["#ffb347", "#ff8a3a", "#fff0b0"]);
function gText(g, s, x, y, col = "#fff", px = 24, al = "center") { g.shadowBlur = 0; g.font = `700 ${px}px 'Noto Sans KR', sans-serif`; g.textAlign = al; g.lineWidth = 5; g.strokeStyle = "rgba(6,12,24,.75)"; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }
// 길(점 목록)을 따라 흐르는 화살촉. ph 0~1
function polyAt(P, u) {
  let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
  let s = clamp(u) * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? s / seg[i] : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; } s -= seg[i]; }
}
function gFlow(g, P, ph, n, col, size = 13) {   // P: 화면 좌표 점 목록
  g.shadowBlur = 0; g.strokeStyle = col; g.globalAlpha = 0.35; g.lineWidth = 3; gPath(g, P); g.stroke(); g.globalAlpha = 1; g.fillStyle = col;
  for (let i = 0; i < n; i++) { const u = (ph + i / n) % 1, [x, y, a] = polyAt(P, u), f = Math.min(1, u * 8, (1 - u) * 8); g.globalAlpha = f;
    g.beginPath(); g.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size); g.lineTo(x + Math.cos(a + 2.5) * size, y + Math.sin(a + 2.5) * size); g.lineTo(x + Math.cos(a - 2.5) * size, y + Math.sin(a - 2.5) * size); g.closePath(); g.fill(); }
  g.globalAlpha = 1;
}
function smoothPath(pts, n = 8) {   // 캣멀–롬으로 부드럽게
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(pts[pts.length - 1]); return out;
}

// ───────── 움직이는 블록: 윗면(높낮이 격자) + 단면(캔버스) ─────────
// o: { yb, yt, h(x,z), col(x,z,h) | topTex(g,W,H), draw(g,X,Y,z,S), back(다른 뒷면), sea, nx, nz, secInfo(x,y), topInfo(x,z) }
let BLK = null;
function makeBlock(o) {
  const nx = o.nx || 160, nz = o.nz || 50, yb = o.yb, yt = o.yt, N = (nx + 1) * (nz + 1);
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 4).fill(1), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; uv[k * 2] = i / nx; uv[k * 2 + 1] = j / nz; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const top = new B.Mesh("top", scene), vd = new B.VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = nor; vd.colors = col; vd.uvs = uv; vd.applyToMesh(top, true);
  const tm = new B.StandardMaterial("topM", scene); tm.specularColor = new C3(0.08, 0.08, 0.08); tm.backFaceCulling = false; tm.emissiveColor = new C3(0.1, 0.1, 0.1); top.material = tm;
  let tdt = null; if (o.topTex) { tdt = new B.DynamicTexture("topT", { width: 1024, height: 512 }, scene, true); tm.diffuseTexture = tdt; }
  const real = REAL(), rm = real ? terrMat(o.sea !== false) : null, useReal = () => real && (!o.realOk || o.realOk()); let wasReal = null;
  infoAt(top, (p) => (o.topInfo ? o.topInfo(p.x, p.z) : INFO.top));
  const TW = 1536, TH = Math.round((TW * (yt - yb)) / BW), S = TW / BW, X = (x) => (x + BW / 2) * S, Y = (y) => (yt - y) * S;
  function secMat(dt) { const m = new B.StandardMaterial("secM", scene); dt.hasAlpha = true; m.diffuseTexture = dt; m.useAlphaFromDiffuseTexture = true; m.emissiveColor = C3.White(); m.disableLighting = true; m.backFaceCulling = false; return m; }
  function sec(z) { const p = B.MeshBuilder.CreatePlane("sec", { width: BW, height: yt - yb }, scene); p.position.set(0, (yt + yb) / 2, z); const dt = new B.DynamicTexture("secT", { width: TW, height: TH }, scene, true); p.material = secMat(dt);
    infoAt(p, (q) => (o.secInfo ? o.secInfo(q.x, q.y, z) : INFO.litho)); return { p, dt, g: dt.getContext(), z }; }
  const front = sec(-BD / 2), back = o.back ? sec(BD / 2) : null;
  if (!back) { const p = front.p.clone("secB"); p.position.z = BD / 2; infoAt(p, (q) => (o.secInfo ? o.secInfo(q.x, q.y, BD / 2) : INFO.litho)); }
  function side(sgn) { const p = B.MeshBuilder.CreatePlane("side", { width: BD, height: yt - yb }, scene); p.position.set((sgn * BW) / 2, (yt + yb) / 2, 0); p.rotation.y = (-sgn * Math.PI) / 2;
    const dt = new B.DynamicTexture("sideT", { width: 32, height: TH }, scene, true); p.material = secMat(dt); p.isPickable = false; return { dt, g: dt.getContext(), sgn }; }
  const sides = [side(-1), side(1)];
  let sea = null;
  if (o.sea !== false) { sea = B.MeshBuilder.CreateGround("sea", { width: BW - 0.02, height: BD - 0.02 }, scene); sea.position.y = -0.01; const m = new B.StandardMaterial("seaM", scene); m.diffuseColor = new C3(0.16, 0.42, 0.68); m.emissiveColor = new C3(0.04, 0.12, 0.2); m.specularColor = new C3(0.6, 0.6, 0.6); m.specularPower = 90; m.alpha = 0.5; m.backFaceCulling = false; sea.material = real ? seaMat() : m; sea.isPickable = false; }
  const mant = []; if (real && o.flow) for (const z of [-BD / 2 + 0.03, BD / 2 - 0.03]) { const mt = o.mtop ?? -2, p = B.MeshBuilder.CreatePlane("mantle", { width: BW, height: mt - yb }, scene); p.position.set(0, (mt + yb) / 2, z); p.material = mantleMat(); p.isPickable = false; mant.push({ p, z }); }
  const tmp = [];
  function upd() {
    const ur = useReal(); if (ur !== wasReal) { top.material = ur ? rm : tm; if (!ur && o.topTex) col.fill(1); wasReal = ur; top.updateVerticesData(B.VertexBuffer.ColorKind, col); }
    let k = 0;
    for (let j = 0; j <= nz; j++) { const z = -BD / 2 + (BD * j) / nz; for (let i = 0; i <= nx; i++, k++) { const x = -BW / 2 + (BW * i) / nx, h = o.h(x, z); pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      if (ur) { const c = o.mat ? o.mat(x, z, h) : MAT0; col[k * 4] = c[0]; col[k * 4 + 1] = c[1]; col[k * 4 + 2] = c[2]; } else if (!o.topTex) { const c = o.col(x, z, h); col[k * 4] = c[0]; col[k * 4 + 1] = c[1]; col[k * 4 + 2] = c[2]; } } }
    top.updateVerticesData(B.VertexBuffer.PositionKind, pos); if (ur || !o.topTex) top.updateVerticesData(B.VertexBuffer.ColorKind, col);
    B.VertexData.ComputeNormals(pos, idx, nor); top.updateVerticesData(B.VertexBuffer.NormalKind, nor);
    if (tdt && !ur) { const g = tdt.getContext(); o.topTex(g, 1024, 512); tdt.update(); }
    if (real && sea) { sea.material.setFloat("t", CLK); sea.material.setVector3("cam", camera.position); }
    for (const q of mant) setFlow(q.p.material, o.flow(q.z), yb);
    for (const s of [front, back]) { if (!s) continue; s.g.shadowBlur = 0; s.g.clearRect(0, 0, TW, TH); o.draw(s.g, X, Y, s.z, S); s.g.shadowBlur = 0; if (real) soilLine(s.g, X, Y, (x) => o.h(x, s.z)); s.dt.update(); }
    for (const s of sides) { const src = (s.sgn > 0 && back ? back : front).g.canvas; s.g.clearRect(0, 0, 32, TH); if (real) { const gr = s.g.createLinearGradient(0, Y(-1.5), 0, TH); gr.addColorStop(0, "#5a1408"); gr.addColorStop(1, "#d2601a"); s.g.fillStyle = gr; s.g.fillRect(0, Y(o.mtop ?? -2), 32, TH); } s.g.drawImage(src, s.sgn < 0 ? 2 : TW - 4, 0, 2, TH, 0, 0, 32, TH); s.dt.update(); }
  }
  return (BLK = { upd, top, sea, front, X, Y, S, TW, TH, o });
}
const MAT0 = [0, 0, 0];
function soilLine(g, X, Y, f) {   // 단면 맨 위의 얇은 토양층(땅)과 퇴적물(해저)
  for (const [land, col, w, dy] of [[true, "#4a3626", 7, 3], [true, "#5f7d38", 3, 0], [false, "#b9aa8a", 3, 1]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let pen = false;
    for (let i = 0; i <= 240; i++) { const x = -BW / 2 + (BW * i) / 240, h = f(x), ok = land ? h > 0.03 : h < -0.03; if (ok) { pen ? g.lineTo(X(x), Y(h) + dy) : g.moveTo(X(x), Y(h) + dy); pen = true; } else pen = false; } g.stroke(); } }
// 지표 아래를 채우는 길(단면에서 x 를 따라 f(x) 아래)
function under(g, X, Y, f, yb, x0 = -BW / 2, x1 = BW / 2, n = 200) { g.shadowBlur = 0; g.beginPath(); g.moveTo(X(x0), Y(yb)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; g.lineTo(X(x), Y(f(x))); } g.lineTo(X(x1), Y(yb)); g.closePath(); }
function band(g, X, Y, f1, f2, col, x0 = -BW / 2, x1 = BW / 2, n = 200) {   // f1(x) 와 f2(x) 사이를 칠한다
  g.shadowBlur = 0; g.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; i ? g.lineTo(X(x), Y(f1(x))) : g.moveTo(X(x), Y(f1(x))); }
  for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n; g.lineTo(X(x), Y(f2(x))); } g.closePath(); g.fillStyle = col; g.fill();
}
function asthBg(g, X, Y, yTop, yb) { const gr = g.createLinearGradient(0, Y(yTop), 0, Y(yb)); gr.addColorStop(0, COL.as1); gr.addColorStop(1, COL.as2); return gr; }
// 지진: 깊이(km)에 따라 색을 나눈다
const eqCol = (km) => (km < 70 ? COL.eqS : km < 300 ? COL.eqM : COL.eqD);
function gQuake(g, x, y, km, ph) {   // ph: 0~1 한 번의 깜박임
  const c = eqCol(km); gDot(g, x, y, 6, c, 0.9); if (ph < 1) { g.strokeStyle = c; g.lineWidth = 3; g.globalAlpha = 1 - ph; g.beginPath(); g.arc(x, y, 6 + ph * 26, 0, 6.2832); g.stroke(); g.globalAlpha = 1; }
}
const quakePh = (i, per = 5) => { const u = (CLK / per + i * 0.618) % 1; return u * per / 0.9; };   // 0.9초 동안 번쩍
// 공통 조절판
function rateCard(key, min, max, step, presets, label = "판이 움직이는 빠르기") {
  return `<section class="card"><h3>조절</h3>
    ${!key ? "" : `<div class="opts"><span class="lab">${label}</span><input type="range" id="rate" min="${min}" max="${max}" step="${step}" value="${RATE[key]}" style="flex:1;accent-color:var(--acc)"><b id="rateV" style="min-width:74px;text-align:right"></b></div>`}
    ${presets ? `<div class="opts"><span class="lab">실제 예</span>${presets.map(([n, v]) => `<button type="button" data-rate="${v}">${n}</button>`).join("")}</div>` : ""}
    <div class="opts"><span class="lab">표시</span><button type="button" data-show="eq">지진</button><button type="button" data-show="volc">화산</button><button type="button" data-show="magma">마그마</button><button type="button" data-show="arrow">대류 화살표</button></div>
    <div class="opts"><span class="lab">보기</span><button type="button" data-look="real">사실적으로</button><button type="button" data-look="flat">구분 색으로</button></div></section>`;
}
function bindRate(key) {
  const r = $("rate"), sv = () => { $("rateV").textContent = (+RATE[key]).toFixed(1).replace(/\.0$/, "") + " cm/년"; r.value = RATE[key]; };
  if (r) { r.oninput = () => { RATE[key] = +r.value; sv(); }; sv(); }
  $("panel").querySelectorAll("[data-rate]").forEach((b) => (b.onclick = () => { RATE[key] = +b.dataset.rate; sv(); }));
  $("panel").querySelectorAll("[data-look]").forEach((b) => { b.classList.toggle("on", LOOK === b.dataset.look); b.onclick = () => { if (LOOK === b.dataset.look) return; LOOK = b.dataset.look; const p = TL.playing, t = TL.t; openTab(tabK, true); TL.t = t; setPlay(p); }; });
  $("panel").querySelectorAll("[data-show]").forEach((b) => { b.classList.toggle("on", SHOW[b.dataset.show]); b.onclick = () => { SHOW[b.dataset.show] = !SHOW[b.dataset.show]; b.classList.toggle("on", SHOW[b.dataset.show]); }; });
}
function varCard(tabKey, items) { return `<div class="opts vars">${items.map(([k, n]) => `<button type="button" data-var="${k}" class="${VAR[tabKey] === k ? "on" : ""}">${n}</button>`).join("")}</div>`; }
function bindVar(tabKey) { $("panel").querySelectorAll("[data-var]").forEach((b) => (b.onclick = () => { VAR[tabKey] = b.dataset.var; openTab(tabKey); })); }
const CMP = `<section class="card"><h3>세 가지 판 경계 비교</h3><table class="cmp" id="cmp"><tr><th></th><th>발산형</th><th>수렴형</th><th>보존형</th></tr>
  <tr><td>판의 움직임</td><td>서로 멀어짐</td><td>서로 가까워짐</td><td>서로 어긋남</td></tr>
  <tr><td>지각</td><td><b>생성</b></td><td><b>소멸</b>(섭입) 또는 두꺼워짐(충돌)</td><td>생성도 소멸도 없음</td></tr>
  <tr><td>지형</td><td>해령, 열곡</td><td>해구, 호상 열도, 습곡 산맥</td><td>변환 단층</td></tr>
  <tr><td>지진</td><td>천발</td><td>천발~심발 (충돌대는 천발~중발)</td><td>천발</td></tr>
  <tr><td>화산 활동</td><td>활발</td><td>활발 (충돌대는 거의 없음)</td><td>거의 없음</td></tr>
  <tr><td>예</td><td>대서양 중앙 해령, 동아프리카 열곡대</td><td>페루–칠레 해구·안데스, 마리아나 해구, 히말라야</td><td>산안드레아스 단층</td></tr></table></section>`;
const EQLG = lg([[COL.eqS, "천발 지진 (0~70 km)"], [COL.eqM, "중발 지진 (70~300 km)"], [COL.eqD, "심발 지진 (300 km~)"]]);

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

// ═════════════════════════ 해령(발산형 · 변환 단층 공용) ═════════════════════════
// 가로 1칸 = 100 km. 수심 = 2.6 + 0.365·√나이(백만 년) km (해양저가 식으며 가라앉는 실제 관계식)
const KY = 0.23;                       // 수심 1 km → 세로 0.23칸(과장)
const CHRON = [0, 0.78, 0.99, 1.07, 1.78, 1.95, 2.58, 3.03, 3.12, 3.21, 3.33, 3.6, 4.19, 4.3, 4.49, 4.63, 4.8, 4.9, 5.0, 5.24, 5.9, 6.03, 6.27, 6.57, 7.09, 7.34, 7.56, 8.07, 8.25, 8.7, 9.03, 9.31, 9.58, 9.88, 10.95, 11.1, 11.5, 12];   // 지자기 역전 시기(백만 년 전), 짝수 구간이 정자극기
const CYC = 12;
const RG = { off: 1.2, mode: "real", key: "ridge" };
const rgV = () => RATE[RG.key] * 0.05;                 // 한쪽 판의 속력(칸/백만 년): 확장 속도의 절반
const rgAxis = (z) => (z < 0 ? -RG.off : RG.off);
const rgAge = (x, z) => Math.abs(x - rgAxis(z)) / rgV();
function rgH(x, z) {
  const d = Math.abs(x - rgAxis(z)), a = d / rgV(), birth = SIM - a, slow = clamp((7 - RATE[RG.key]) / 5);
  let h = -KY * Math.min(6.2, 2.6 + 0.365 * Math.sqrt(a));
  h -= 0.26 * slow * bump(d, 0, 0.16) - 0.1 * slow * bump(d, 0.32, 0.2);                 // 느린 해령의 중앙 열곡과 양쪽 어깨
  h += 0.03 * Math.sin(birth * 9 + Math.sin(z * 1.3) * 0.6) * smooth(0.1, 0.6, d);        // 해령과 나란한 심해 언덕(판과 함께 움직임)
  const az = Math.abs(z);
  if (az < 0.5) h -= (Math.abs(x) < RG.off ? 0.3 : 0.1) * bump(z, 0, 0.2);               // 변환 단층 골짜기와 단열대
  return h;
}
const polAt = (birth) => { const a = (((-birth) % CYC) + CYC) % CYC; let i = 0; while (i < CHRON.length - 1 && a >= CHRON[i + 1]) i++; return i % 2 === 0; };
const AGEC = [[0, [0.9, 0.15, 0.12]], [10, [0.98, 0.6, 0.15]], [25, [0.98, 0.9, 0.3]], [50, [0.4, 0.8, 0.4]], [90, [0.25, 0.6, 0.9]], [150, [0.3, 0.3, 0.8]]];
function ageCol(a) { for (let i = 1; i < AGEC.length; i++) if (a < AGEC[i][0]) return mix3(AGEC[i - 1][1], AGEC[i][1], (a - AGEC[i - 1][0]) / (AGEC[i][0] - AGEC[i - 1][0])); return AGEC[5][1]; }
const css3 = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(",")})`;
// 역전 경계(출생 시각)를 나이 a0~a1 범위에서 차례로 낸다
function chronBands(amax, fn) {   // fn(a0, a1, 정자극?)
  const b1 = SIM, b0 = SIM - amax; let k = Math.floor(-b1 / CYC) - 1;
  for (; k * CYC < -b0 + CYC; k++) for (let i = 0; i < CHRON.length - 1; i++) { const t0 = -(k * CYC + CHRON[i + 1]), t1 = -(k * CYC + CHRON[i]); const a0 = SIM - t1, a1 = SIM - t0; if (a1 < 0 || a0 > amax) continue; fn(Math.max(0, a0), Math.min(amax, a1), i % 2 === 0); }
}
function rgTopTex(g, W, H) {
  const sx = W / BW, v = rgV();
  for (const half of [0, 1]) {   // 앞쪽 절반(z<0)·뒤쪽 절반
    const ax = half ? -RG.off : RG.off, y0 = half ? H / 2 : 0, hh = H / 2, cx = (ax + BW / 2) * sx, amax = (BW / 2 + RG.off) / v;
    if (RG.mode === "pol") { g.fillStyle = "#2b3442"; g.fillRect(0, y0, W, hh);
      chronBands(amax, (a0, a1, n) => { g.fillStyle = n ? "#f2ead8" : "#28303c"; const w = (a1 - a0) * v * sx; g.fillRect(cx + a0 * v * sx, y0, w + 0.6, hh); g.fillRect(cx - a1 * v * sx - 0.6, y0, w + 0.6, hh); });
    } else {
      for (let px = 0; px < W; px += 4) { const a = Math.abs(px + 2 - cx) / sx / v; g.fillStyle = RG.mode === "age" ? css3(ageCol(a)) : css3(mix3([0.2, 0.2, 0.22], [0.5, 0.47, 0.38], clamp(a / 60))); g.fillRect(px, y0, 4, hh); }
      if (RG.mode === "real") { g.fillStyle = "rgba(0,0,0,.16)"; for (let b = Math.ceil((SIM - amax) / 0.7) * 0.7; b < SIM; b += 0.7) { const d = (SIM - b) * v * sx; g.fillRect(cx + d, y0, 2, hh); g.fillRect(cx - d - 2, y0, 2, hh); } }
    }
    g.fillStyle = SHOW.magma ? "#ff5a2a" : "#7a3a2a"; g.fillRect(cx - 2.5, y0, 5, hh);   // 해령 축(새 지각이 만들어지는 곳)
  }
  g.fillStyle = "rgba(10,14,22,.85)"; g.fillRect(0, H / 2 - 2, W, 4);   // 변환 단층·단열대
  if (SHOW.eq) { const x0 = (-RG.off + BW / 2) * sx, x1 = (RG.off + BW / 2) * sx; g.fillStyle = "rgba(255,226,74,.55)"; g.fillRect(x0, H / 2 - 3, x1 - x0, 6);
    for (let i = 0; i < 7; i++) { const u = quakePh(i, 4.2); if (u < 1) { const x = lerp(x0, x1, ((i * 0.37 + Math.floor(CLK / 4.2 + i * 0.618) * 0.23) % 1)); g.strokeStyle = COL.eqS; g.lineWidth = 3; g.globalAlpha = 1 - u; g.beginPath(); g.arc(x, H / 2, 4 + u * 22, 0, 6.2832); g.stroke(); g.globalAlpha = 1; } } }
}
function rgDraw(g, X, Y, z, S) {
  const ax = rgAxis(z), v = rgV(), yb = BLK.o.yb, hs = (x) => rgH(x, z), age = (x) => Math.abs(x - ax) / v;
  const sed = (x) => hs(x) - Math.min(0.28, 0.0055 * age(x)), cr = (x) => sed(x) - 0.32, li = (x) => cr(x) - Math.min(1.75, 0.2 * Math.sqrt(age(x)));
  under(g, X, Y, hs, yb); g.save(); g.clip(); fillAsth(g, X, Y, -1, yb);
  if (SHOW.magma) {   // 압력이 낮아져 녹는 곳과 대류
    const gr = g.createRadialGradient(X(ax), Y(-1.6), 10, X(ax), Y(-2.6), 3.2 * S); gr.addColorStop(0, "rgba(255,214,90,.95)"); gr.addColorStop(0.45, "rgba(255,130,50,.5)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(X(ax - 4), Y(-0.8), 8 * S, 5 * S);
    for (const s of [-1, 1]) { const P = smoothPath([[ax + s * 0.25, yb + 0.2], [ax + s * 0.3, -3.2], [ax + s * 0.9, -2.5], [ax + s * 3, -2.75], [ax + s * 6.5, -3.0], [ax + s * 9.5, -3.2]]).map((p) => [X(p[0]), Y(p[1])]); SHOW.arrow && gFlow(g, P, (CLK * 0.07) % 1, 7, "#ffe1a8", 12); }
  }
  band(g, X, Y, cr, li, MT.lm()); band(g, X, Y, sed, cr, MT.oc()); band(g, X, Y, hs, sed, MT.sed());
  if (REAL() && RG.mode === "real") for (let i = 0; i < 8; i++) { const d0 = i * 0.16; for (const sg of [-1, 1]) band(g, X, Y, sed, cr, `rgba(255,${70 + i * 8},20,${(0.8 * (1 - i / 8)).toFixed(2)})`, Math.min(ax + sg * d0, ax + sg * (d0 + 0.17)), Math.max(ax + sg * d0, ax + sg * (d0 + 0.17)), 3); }   // 갓 생긴 지각은 아직 달아올라 있다
  if (RG.mode === "pol") chronBands((BW / 2 + RG.off) / v, (a0, a1, n) => { for (const s of [-1, 1]) { const xa = ax + s * a0 * v, xb = ax + s * a1 * v; band(g, X, Y, sed, cr, n ? "#f2ead8" : "#28303c", Math.min(xa, xb), Math.max(xa, xb), 6); } });
  else { g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 2; for (let b = Math.ceil((SIM - 12 / v) / 0.7) * 0.7; b < SIM; b += 0.7) for (const s of [-1, 1]) { const x = ax + s * (SIM - b) * v; if (Math.abs(x) > BW / 2) continue; g.beginPath(); g.moveTo(X(x), Y(sed(x))); g.lineTo(X(x), Y(cr(x))); g.stroke(); } }
  if (SHOW.magma) {   // 마그마 방과 올라오는 마그마
    g.fillStyle = COL.mag; hotGlow(g); g.beginPath(); g.ellipse(X(ax), Y(cr(ax) - 0.05), 0.42 * S, 0.2 * S, 0, 0, 6.2832); g.fill(); g.fillRect(X(ax) - 4, Y(hs(ax)), 8, (hs(ax) - cr(ax)) * S);
    for (let i = 0; i < 5; i++) { const u = (CLK * 0.22 + i / 5) % 1; gDot(g, X(ax + Math.sin(i * 2.4) * 0.12), Y(lerp(-2.6, cr(ax), u)), 7 - u * 2, "#ffb347", Math.min(1, u * 5, (1 - u) * 4)); }
  }
  g.restore();
  band(g, X, Y, () => 0, hs, MT.water(g));
  if (SHOW.eq) for (let i = 0; i < 6; i++) { const u = quakePh(i, 4.6); if (u < 1.6) gQuake(g, X(ax + Math.sin(i * 5.1) * 0.5), Y(hs(ax) - 0.25 - (i % 3) * 0.16), 8, u); }
  for (const s of [-1, 1]) gArrow(g, X(ax + s * 3.2), Y(-2.05 - 0.02 * 0), X(ax + s * 5.0), Y(-2.05), "#fff", 8, 22);
  // 깊이 눈금(지형은 과장)
  gText(g, "해수면", X(-BW / 2) + 44, Y(0) - 6, "#cfe6ff", 20);
}
function rgSecInfo(x, y, z) { const hs = rgH(x, z), a = rgAge(x, z), sed = hs - Math.min(0.28, 0.0055 * a), cr = sed - 0.32, li = cr - Math.min(1.75, 0.2 * Math.sqrt(a));
  if (y > hs) return INFO.water; if (y > sed) return INFO.sed; if (y > cr) return INFO.ocrust + ` 이 자리의 나이는 약 <b>${a.toFixed(0)}백만 년</b>이다.`; if (y > li) return INFO.litho + " 해령에서 멀어질수록 식어서 두꺼워진다."; return INFO.asth; }
function rgTopInfo(x, z) { const a = rgAge(x, z); if (Math.abs(z) < 0.3) return Math.abs(x) < RG.off ? INFO.fault + " 두 해령 사이의 이 구간에서만 양쪽 판이 반대로 움직여 <b>천발 지진</b>이 자주 일어난다." : "<b>단열대</b> — 변환 단층의 바깥쪽 연장선. 양쪽이 같은 판이어서 같은 방향으로 움직이므로 지진이 거의 없다. 양쪽 해양저의 나이와 수심만 다르다.";
  if (Math.abs(x - rgAxis(z)) < 0.25) return "<b>해령</b> — 판이 양쪽으로 벌어지는 틈으로 마그마가 올라와 굳어 새 해양 지각이 만들어지는 해저 산맥."; return `<b>해양저</b> — 해령에서 ${(Math.abs(x - rgAxis(z)) * 100).toFixed(0)} km 떨어진 곳. 나이 약 <b>${a.toFixed(0)}백만 년</b>, 수심 약 <b>${Math.min(6.2, 2.6 + 0.365 * Math.sqrt(a)).toFixed(1)} km</b>.`; }
function buildRidge(key, off) {
  RG.key = key; RG.off = off; SIM = 0;
  makeBlock({ yb: -6.4, yt: 1.2, h: rgH, topTex: rgTopTex, realOk: () => RG.mode === "real", mat: (x, z) => { const d = Math.abs(x - rgAxis(z)); return [1 - 0.85 * clamp(rgAge(x, z) / 22), SHOW.magma ? 0.9 * Math.exp(-d / 0.1) : 0, 0]; }, mtop: -1.5, flow: (z) => ({ up: [[rgAxis(z), 1.3, 1]], yTop: -1.5 }), draw: rgDraw, back: true, secInfo: rgSecInfo, topInfo: rgTopInfo, nx: 160, nz: 48 });
  if (!REAL()) BLK.sea.material.alpha = 0.34;
  const zf = -BD / 2 - 0.03;
  tag("해령", () => v3(-RG.off, rgH(-RG.off, -4.9) + 0.75, zf), "hot");
  tag("해령", () => v3(-RG.off, rgH(-RG.off, -2.5) + 0.5, -2.5), "hot"); tag("해령", () => v3(RG.off, rgH(RG.off, 2.5) + 0.5, 2.5), "hot");
  tag("암석권(판)", v3(-6.6, -1.55, zf), "big"); tag("암석권(판)", v3(5.0, -1.55, zf), "big"); tag("연약권", v3(-7.5, -4.6, zf), "big");
  tag("해양 지각", () => v3(7.6, rgH(7.6, -5) - 0.42, zf), "dim"); tag("퇴적물", () => v3(8.9, rgH(8.9, -5) + 0.28, zf), "dim");
  tag("마그마 상승", () => (SHOW.magma ? v3(-RG.off + 1.5, -3.6, zf) : null), "na");
  tag("변환 단층", () => v3(0, rgH(0, 0) + 0.7, 0), key === "tra" ? "hot" : ""); tag("단열대", () => v3(-7.5, 0.1, 0), "dim"); tag("단열대", () => v3(7.5, 0.1, 0), "dim");
  // 윗면의 판 이동 화살표
  const am = M("#ffffff", { e: 0.9 }); RG.arrows = [];
  for (const [x, z, s] of [[-5.5, -2.6, -1], [4, -2.6, 1], [-4, 2.6, -1], [5.5, 2.6, 1]]) { const sh = B.MeshBuilder.CreateCylinder("ash", { height: 1.5, diameter: 0.14 }, scene), hd = B.MeshBuilder.CreateCylinder("ahd", { height: 0.5, diameterTop: 0, diameterBottom: 0.42 }, scene);
    hd.position.y = 1; const a = B.Mesh.MergeMeshes([sh, hd], true); a.material = am; a.rotation.z = (-s * Math.PI) / 2; a.isPickable = false; a.position.set(x, 0.25, z); RG.arrows.push({ a, x, s }); }
}
function updRidge(t, dt) {
  CLK += dt; if (TL.playing) SIM += dt * 1.3 * TL.speed;
  for (const o of RG.arrows) o.a.position.x = o.x + o.s * ((CLK * 0.5) % 1) * 0.8;
  BLK.upd();
}
function ridgeGraph() {
  const c = $("graph"); if (!c) return; const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const v = rgV() * 100, xmax = 1000, a = axes(g, W, H, 78, W - 20, 28, H - 74, 0, xmax, 6.5, 2, [0, 250, 500, 750, 1000], [[2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6 km"]], "해령에서 떨어진 거리 (km)");
  curve(g, (x) => Math.min(6.2, 2.6 + 0.365 * Math.sqrt(x / v)), 0, xmax, a.X, a.Y, "#7fe7ff", 4);
  g.fillStyle = "#ffd24a"; g.font = "20px 'Noto Sans KR', sans-serif"; g.textAlign = "center";
  for (const x of [250, 500, 750, 1000]) g.fillText(`${(x / v).toFixed(0)}`, a.X(x), 22);
  g.textAlign = "left"; g.fillText("나이 →", 84, 22); g.fillStyle = "#a9b9cc"; g.fillText("수심", 6, 26);
}
const ST_RIDGE = [
  { n: "해령: 판이 양쪽으로 벌어진다", t0: 0, d: "해령을 사이에 두고 두 해양판이 <b>서로 멀어진다</b>. 벌어진 틈은 비지 않는다. 아래에서 맨틀 물질이 올라와 계속 메우기 때문이다." },
  { n: "마그마가 올라와 새 해양 지각이 된다", t0: 8, d: "뜨거운 맨틀 물질이 올라오면 <b>압력이 낮아져</b> 일부가 녹아 마그마가 된다. 마그마가 해령의 틈에서 굳어 <b>새 해양 지각</b>이 만들어지고 양쪽으로 실려 간다." },
  { n: "해령에서 멀수록 나이가 많고 깊다", t0: 17, d: "윗면의 색이 <b>해양 지각의 나이</b>이다. 해령에서 멀수록 오래되었고, 식어서 무거워져 <b>수심이 깊어지며</b>, 쌓인 <b>퇴적물도 두껍다</b>." },
  { n: "고지자기 줄무늬", t0: 26, d: "마그마가 굳을 때 그때의 지구 자기장 방향이 암석에 기록된다. 자기장이 여러 번 뒤집혀서 <b>정자극기(밝은 띠)</b>와 <b>역자극기(어두운 띠)</b>가 해령을 축으로 <b>대칭</b>인 줄무늬가 된다." },
  { n: "변환 단층과 천발 지진", t0: 35, d: "해령은 군데군데 끊겨 어긋나 있고, 그 사이를 <b>변환 단층</b>이 잇는다. 발산형 경계에서는 <b>천발 지진</b>과 <b>화산 활동</b>이 활발하다." }];
const CAM_RIDGE = [[v3(0, -1.6, 0), 27, -Math.PI / 2 - 0.42, 1.12], [v3(-1, -2.4, -3), 17, -Math.PI / 2 - 0.12, 1.36], [v3(0, -1.4, 0), 27, -Math.PI / 2 - 0.3, 0.92], [v3(0, -1, 0), 26, -Math.PI / 2 - 0.2, 0.62], [v3(0, -0.8, 0), 20, -Math.PI / 2 + 0.5, 0.78]];
const MODE_RIDGE = ["real", "real", "age", "pol", "real"];
function modeCard() { return `<div class="opts"><span class="lab">해저에 칠할 것</span><button type="button" data-mode="real">실제 모습</button><button type="button" data-mode="age">지각의 나이</button><button type="button" data-mode="pol">고지자기 줄무늬</button></div>`; }
function bindMode() { const all = $("panel").querySelectorAll("[data-mode]"), sv = () => all.forEach((b) => b.classList.toggle("on", b.dataset.mode === RG.mode)); all.forEach((b) => (b.onclick = () => { RG.mode = b.dataset.mode; sv(); })); sv(); RG.syncMode = sv; }

// ═════════════════════════ 대륙 열곡 → 좁은 바다 → 대양 (발산형 · 대륙) ═════════════════════════
const RF = { s: 0 };
function rfP() {   // 진행 정도 s(0~1)에서 나오는 값들
  const s = RF.s, w = 6.6 * Math.pow(smooth(0.42, 1, s), 1.25);
  return { s, w, U: 0.35 * smooth(0, 0.2, s) * (1 - 0.6 * smooth(0.45, 1, s)), G: 0.75 * smooth(0.12, 0.3, s) + 0.55 * smooth(0.3, 0.45, s), gw: 0.55 + 0.6 * smooth(0.12, 0.42, s), T: smooth(0.05, 0.42, s) };
}
let RP = rfP();
const rfD = (x, z) => Math.abs(x - 0.28 * Math.sin(z * 0.62));
const stepf = (u) => { const k = u * 3, f = Math.floor(k), r = k - f; return (f + smooth(0.78, 1, r)) / 3; };   // 정단층으로 계단처럼 내려앉는 모양
function rfH(x, z) {
  const p = RP, d = rfD(x, z), dd = d - p.w, hc = 0.45 + 0.07 * nz2(x * 0.8, z * 0.8);
  const cont = (q) => hc + p.U * bump(q, 0, 3.6) + 0.22 * smooth(0.12, 0.42, p.s) * bump(q, p.gw + 0.35, 0.55) - p.G * (q < p.gw ? stepf(clamp(1 - q / p.gw)) : 0);
  let h;
  if (dd >= 0) h = cont(dd);
  else { const yo = -0.55 - 0.55 * Math.sqrt(d / 7) - 0.12 * bump(d, 0, 0.14) + 0.02 * Math.sin(d * 16); h = lerp(yo, cont(0), smooth(-0.5, 0, dd)); }
  if (SHOW.volc || true) {   // 열곡 어깨의 화산(판과 함께 실려 간다)
    const sx = x < 0 ? -1 : 1, vx = sx * (p.w + p.gw + 1.0), vz = sx < 0 ? 1.6 : -2.2, r = Math.hypot(x - vx - 0.28 * Math.sin(z * 0.62), z - vz), k = smooth(0.08, 0.3, p.s);
    h += k * (sx < 0 ? 0.95 : 0.6) * Math.exp(-r * 2.2) * (1 + 0.3 * Math.exp(-r * 9)) - k * 0.12 * Math.exp(-r * r * 60);
  }
  return h;
}
function rfCol(x, z, h) {
  const p = RP, dd = rfD(x, z) - p.w;
  if (h < 0) return seaCol(h * 1.4);
  if (dd < p.gw * 0.55 && dd >= 0 && p.s > 0.2 && h < 0.22 && Math.sin(z * 1.1 + 0.6) > 0.35) return [0.2, 0.42, 0.62];   // 열곡 바닥의 호수
  const c = landCol(h * 0.9); const dry = bump(dd, 0, 2.2) * p.T * 0.45; return mix3(c, [0.62, 0.52, 0.34], dry);
}
function rfDraw(g, X, Y, z, S) {
  const p = RP, yb = BLK.o.yb, hs = (x) => rfH(x, z), D = (x) => rfD(x, z), dd = (x) => D(x) - p.w, oc = (x) => dd(x) < 0;
  const crB = (x) => (oc(x) ? hs(x) - 0.3 * smooth(-0.6, 0, dd(x)) - 0.3 : Math.min(hs(x) - 0.1 - 0.5 * (1 - p.T), -0.95 + 0.8 * p.T * bump(dd(x), 0, 1.7)));
  const liB = (x) => (oc(x) ? Math.max(-3.4, crB(x) - 0.12 - 0.85 * Math.sqrt(Math.max(0, D(x)) / 2)) : Math.min(crB(x) - 0.08, -3.4 + 2.5 * p.T * bump(dd(x), 0, 2.4)));
  under(g, X, Y, hs, yb); g.save(); g.clip(); fillAsth(g, X, Y, -1, yb);
  const cx = 0.28 * Math.sin(z * 0.62);
  if (SHOW.magma) { const gr = g.createRadialGradient(X(cx), Y(-2.2), 10, X(cx), Y(-3), 3.4 * S); gr.addColorStop(0, `rgba(255,214,90,${0.35 + 0.6 * p.T})`); gr.addColorStop(0.5, "rgba(255,130,50,.4)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(X(cx - 4.5), Y(-0.6), 9 * S, 6 * S);
    for (const s of [-1, 1]) { const P = smoothPath([[cx + s * 0.3, yb + 0.2], [cx + s * 0.35, -4.2], [cx + s * 1.2, -3.75 + 1.6 * p.T], [cx + s * 4, -3.9], [cx + s * 9.5, -4.1]]).map((q) => [X(q[0]), Y(q[1])]); SHOW.arrow && gFlow(g, P, (CLK * 0.07) % 1, 7, "#ffe1a8", 12); } }
  band(g, X, Y, crB, liB, MT.lm());
  // 지각: 대륙(화강암질)과 새 해양 지각(현무암질)
  band(g, X, Y, hs, crB, MT.cc(), -BW / 2, cx - p.w); band(g, X, Y, hs, crB, MT.cc(), cx + p.w, BW / 2);
  if (p.w > 0.02) band(g, X, Y, hs, crB, MT.oc(), cx - p.w, cx + p.w, 80);
  // 대륙 지각의 층과 정단층
  g.strokeStyle = "rgba(90,66,40,.5)"; g.lineWidth = 2; for (const k of [0.3, 0.6]) for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 80; i++) { const q = p.w + (i / 80) * (BW / 2 - p.w), x = cx + s * q, y = lerp(hs(x), crB(x), k); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); }
  if (p.s > 0.1) { g.strokeStyle = "rgba(30,20,12,.8)"; g.lineWidth = 3; for (const s of [-1, 1]) for (const u of [1, 2 / 3, 1 / 3]) { const q = p.w + p.gw * u, x = cx + s * q; g.beginPath(); g.moveTo(X(x + s * 0.08), Y(hs(x + s * 0.1) + 0.02)); g.lineTo(X(cx + s * (p.w + p.gw * u * 0.55)), Y(Math.max(crB(x), hs(x) - 0.95))); g.stroke(); } }
  if (SHOW.magma && p.s > 0.08) {   // 마그마가 올라오는 길
    g.strokeStyle = COL.mag; hotGlow(g); g.lineWidth = 5; const k = smooth(0.08, 0.3, p.s);
    if (p.w < 0.05) for (const s of [-1, 1]) { const vx = cx + s * (p.gw + 1.0) * (z * s < 0 ? 1 : 0.45); g.globalAlpha = k; g.beginPath(); g.moveTo(X(cx + s * 0.2), Y(-2.2 + 0.9 * p.T)); g.quadraticCurveTo(X(vx), Y(-1.2), X(vx), Y(hs(vx) - 0.05)); g.stroke(); g.globalAlpha = 1; }
    else { g.fillStyle = COL.mag; hotGlow(g); g.beginPath(); g.ellipse(X(cx), Y(crB(cx) - 0.02), 0.4 * S, 0.18 * S, 0, 0, 6.2832); g.fill(); g.fillRect(X(cx) - 4, Y(hs(cx)), 8, (hs(cx) - crB(cx)) * S); }
    for (let i = 0; i < 5; i++) { const u = (CLK * 0.22 + i / 5) % 1; gDot(g, X(cx + Math.sin(i * 2.4) * 0.14), Y(lerp(-3, crB(cx), u)), 7 - u * 2, "#ffb347", Math.min(1, u * 5, (1 - u) * 4)); }
  }
  g.restore();
  band(g, X, Y, (x) => Math.max(0, hs(x)), hs, MT.water(g));
  if (SHOW.eq && p.s > 0.1) for (let i = 0; i < 6; i++) { const u = quakePh(i, 4.6); if (u < 1.6) { const x = cx + (i % 2 ? 1 : -1) * (p.w + p.gw * ((i % 3) + 1) / 3 - 0.2); gQuake(g, X(x), Y(hs(x) - 0.3 - (i % 3) * 0.2), 10, u); } }
  for (const s of [-1, 1]) gArrow(g, X(cx + s * (p.w + 3.4)), Y(-2.1), X(cx + s * (p.w + 3.4 + 1.2 + 0.8 * p.T)), Y(-2.1), "#fff", 8, 22);
  if (p.s > 0.31) gText(g, "해수면", X(-BW / 2) + 44, Y(0) - 6, "#cfe6ff", 20);
}
function rfSecInfo(x, y, z) { const p = RP, h = rfH(x, z), dd = rfD(x, z) - p.w; if (y > h) return INFO.water; if (dd < 0) return y > h - 0.6 ? INFO.ocrust : y > -3.4 ? INFO.litho : INFO.asth;
  return y > -0.95 + 0.8 * p.T * bump(dd, 0, 1.7) ? INFO.ccrust + " 양쪽에서 잡아당기면 가운데가 얇아지다가 끊어진다." : y > -3.4 + 2.5 * p.T * bump(dd, 0, 2.4) ? INFO.litho : INFO.asth; }
function rfTopInfo(x, z) { const p = RP, dd = rfD(x, z) - p.w; if (dd < 0) return "<b>새로 생긴 바다</b> — 대륙이 갈라진 틈에 새 해양 지각이 만들어지고 바닷물이 들어왔다. 홍해가 이 단계이고, 더 넓어지면 대서양 같은 대양이 된다.";
  if (dd < p.gw && p.s > 0.12) return "<b>열곡</b> — 지각이 양쪽으로 당겨져 정단층을 따라 가운데가 내려앉은 길고 좁은 골짜기. 동아프리카 열곡대에는 탕가니카호 같은 깊은 호수가 줄지어 있다."; return "<b>대륙</b> — 갈라지기 전에는 하나였던 땅. 남아메리카와 아프리카의 해안선이 서로 맞는 까닭이다."; }
function buildRift() {
  RF.s = 0; RP = rfP();
  makeBlock({ yb: -6.4, yt: 2.2, h: rfH, col: rfCol, mat: (x, z) => { const dd = rfD(x, z) - RP.w; return [dd < 0 ? 0.8 * bump(dd + RP.w, 0, 1.2) : 0, 0, bump(dd, 0, 2.2) * RP.T * 0.7]; }, mtop: -1.3, flow: (z) => ({ up: [[0.28 * Math.sin(z * 0.62), 1.5, 0.5 + 0.5 * RP.T]], yTop: -1.3 }), draw: rfDraw, back: true, secInfo: rfSecInfo, topInfo: rfTopInfo, nx: 200, nz: 60 });
  const zf = -BD / 2 - 0.03, cx = () => 0.28 * Math.sin(-5 * 0.62);
  tag("대륙 지각", () => v3(-7.6 , -0.3, zf), "big"); tag("암석권(판)", () => v3(7.2, -2.2, zf), "big"); tag("연약권", v3(-7.5, -5.2, zf), "big");
  tag("맨틀 물질 상승", () => (SHOW.magma ? v3(cx() + 1.7, -4.6, zf) : null), "na");
  tag("열곡", () => (RP.s > 0.14 && RP.s < 0.42 ? v3(cx(), 1.5, zf) : null), "hot");
  tag("정단층", () => (RP.s > 0.16 && RP.s < 0.5 ? v3(cx() - RP.w - RP.gw - 1.3, -0.75, zf) : null), "dim");
  tag("화산", () => (RP.s > 0.2 ? v3(-(RP.w + RP.gw + 1.0) + 0.28 * Math.sin(1.6 * 0.62), rfH(-(RP.w + RP.gw + 1.0) + 0.28 * Math.sin(1.6 * 0.62), 1.6) + 0.35, 1.6) : null), "");
  tag("좁은 바다", () => (RP.s > 0.36 && RP.s < 0.62 ? v3(cx(), 0.7, zf) : null), "hot");
  tag("해령", () => (RP.s >= 0.62 ? v3(cx(), 0.45, zf) : null), "hot");
  tag("새 해양 지각", () => (RP.s >= 0.62 ? v3(cx() + RP.w * 0.55, -1.75, zf) : null), "dim");
}
function updRift(t, dt) { CLK += dt; RF.s = clamp(t / 40); RP = rfP(); BLK.sea.setEnabled(RF.s > 0.3); BLK.upd(); }
const ST_RIFT = [
  { n: "맨틀 물질이 올라와 대륙이 솟는다", t0: 0, d: "대륙 아래에서 뜨거운 맨틀 물질이 올라오면 대륙 암석권이 달아올라 <b>솟아오르고</b>, 양쪽으로 당겨져 <b>얇아지기</b> 시작한다." },
  { n: "열곡대: 정단층과 화산", t0: 5, d: "당기는 힘으로 <b>정단층</b>이 생기고 가운데 땅덩이가 계단처럼 내려앉아 <b>열곡</b>이 된다. 마그마가 올라와 화산이 생긴다. <b>동아프리카 열곡대</b>가 지금 이 단계이다." },
  { n: "바닷물이 들어온 좁은 바다", t0: 12.6, d: "열곡이 해수면보다 낮아지면 바닷물이 들어온다. 대륙 지각이 완전히 끊어지고 그 틈에 <b>새 해양 지각</b>이 만들어지기 시작한다. <b>홍해</b>가 이 단계이다." },
  { n: "해령과 넓어지는 바다", t0: 19, d: "갈라진 두 대륙 사이에 <b>해령</b>이 자리 잡고, 해령에서 새 해양 지각이 계속 만들어져 바다가 넓어진다." },
  { n: "넓은 대양", t0: 31, d: "수천만 년이 지나면 <b>대서양</b> 같은 대양이 된다. 대서양 양쪽의 남아메리카와 아프리카 해안선이 퍼즐처럼 맞는 것이 그 증거이다." }];
const CAM_RIFT = [[v3(0, -1.6, 0), 27, -Math.PI / 2 - 0.42, 1.12], [v3(0, -0.6, -2), 19, -Math.PI / 2 - 0.3, 1.12], [v3(0, -0.8, -1), 22, -Math.PI / 2 - 0.36, 1.02], [v3(0, -1.6, 0), 26, -Math.PI / 2 - 0.3, 1.16], [v3(0, -1.6, 0), 28, -Math.PI / 2 - 0.42, 1.05]];
const rfLabel = (s) => (s < 0.12 ? "융기 단계" : s < 0.31 ? "열곡대 (동아프리카 열곡대)" : s < 0.62 ? "좁은 바다 (홍해)" : s < 0.8 ? "넓어지는 바다" : "대양 (대서양)");

// ═════════════════════════ 수렴형 경계: 섭입(해양–대륙, 해양–해양)과 충돌(대륙–대륙) ═════════════════════════
// 가로 1칸 = 100 km. 지표 아래 깊이는 yD(km) 로 그린다(700 km → 7.2칸). 지표의 높낮이만 크게 과장했다.
const yD = (km) => -1 - (km / 700) * 7.2, kmOf = (y) => Math.max(0, ((-1 - y) / 7.2) * 700);
const SB = { key: "oc", xt: -3.5, dip: 38, ytr0: -1.9, path: [], xa: 0, shift: 0, E: [], puffs: null, lava: [] };
let CC = { s: 0, xc: -99, k: 0, act: 1, ytr: -1.9, sink: 0 };
const CZ = [-5, -1.7, 1.7, 5];
function sbPath() {
  const P = []; let x = SB.xt, y = SB.ytr0, s = 0; const t0 = 0.1, tm = (SB.dip * Math.PI) / 180;
  while (y > -12 && x < 15) { const th = t0 + (tm - t0) * smooth(0, 3, s); P.push([x, y, th, s]); x += Math.cos(th) * 0.05; y -= Math.sin(th) * 0.05; s += 0.05; }
  SB.path = P; SB.xa = (P.find((p) => p[1] <= yD(110)) || P[P.length - 1])[0];
}
const sbAt = (s) => SB.path[Math.min(SB.path.length - 1, Math.max(0, Math.round(s / 0.05)))];
function slabY(x) { const P = SB.path; if (x <= P[0][0]) return P[0][1]; let lo = 0, hi = P.length - 1; if (x >= P[hi][0]) return -99; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] < x) lo = m; else hi = m; } return lerp(P[lo][1], P[hi][1], (x - P[lo][0]) / (P[hi][0] - P[lo][0] || 1)); }
function cone(x, z, xc, H, sharp) { let m = 0; for (const cz of CZ) { const r = Math.hypot(x - xc - 0.15 * Math.sin(cz * 2), z - cz); m = Math.max(m, H * Math.exp(-r * sharp) * (1 - 0.22 * Math.exp(-r * r * 90))); } return m; }
const ccM = (x) => CC.k * (1.9 * bump(x, SB.xt + 0.3, 0.9) + 1.15 * smooth(SB.xt + 0.2, SB.xt + 1.5, x) * (1 - smooth(SB.xt + 5, SB.xt + 7.6, x)));   // 충돌로 솟는 산맥과 고원
function sbH(x, z) {
  const xt = SB.xt, ytr = SB.key === "cc" ? CC.ytr : SB.ytr0;
  if (x < xt) {   // 들어오는 판
    if (SB.key === "cc") { const m = smooth(CC.xc - 1.3, CC.xc, x), land = 0.3 + 0.05 * nz2(x * 0.9 + CC.xc, z * 0.9) - 0.16 * CC.k * bump(x, xt - 1.9, 0.9);
      const sea = -1.0 + (ytr + 1.0) * smooth(xt - 1.0, xt, x); let h = lerp(land, sea, m); const M = ccM(x); return h + M * (1 + 0.3 * nz2(x * 1.9, z * 1.9)); }
    let h = -1.0 + 0.07 * bump(x, xt - 1.7, 0.8) + (ytr + 1.0) * smooth(xt - 1.0, xt, x) + 0.035 * Math.sin((x - SB.shift) * 5 + Math.sin(z) * 0.8) * (1 - smooth(xt - 1.2, xt - 0.3, x));
    const xm = -BW / 2 - 1 + ((SB.shift + 4) % (xt + BW / 2 + 1)), r = Math.hypot(x - xm, z - 1.6); h += 0.5 * Math.exp(-r * r * 3) * (1 - smooth(xt - 1.4, xt - 0.2, xm));   // 판에 실려 오는 해산
    return h;
  }
  const q = x - xt, qa = SB.xa - xt;
  if (SB.key === "oo") { let h = lerp(ytr, -0.9, smooth(0, 1.5, q)) - 0.15 * smooth(qa + 0.8, qa + 2.5, q) + 0.35 * bump(q, qa, 0.7) + 0.04 * nz2(x * 1.3, z * 1.3) * smooth(0.5, 1.5, q); return h + cone(x, z, SB.xa, 1.65, 1.35); }
  let h = lerp(ytr, -0.12, smooth(0, 1.3, q)); h = lerp(h, 0.28, smooth(1.3, 1.9, q));
  if (SB.key === "cc") { const M = ccM(x); return h + 0.05 * nz2(x, z) * smooth(1.5, 2, q) + CC.act * (0.4 * bump(q, qa, 0.8) + cone(x, z, SB.xa, 0.55, 2.4)) + M * (1 + 0.3 * nz2(x * 1.9, z * 1.9)); }
  const rng = 0.95 * bump(q, qa, 0.85) + 0.5 * smooth(qa - 0.2, qa + 0.9, q) * (1 - smooth(qa + 2, qa + 5, q));
  return h + rng * (1 + 0.35 * nz2(x * 1.6, z * 1.6)) + 0.05 * nz2(x, z) * smooth(1.5, 2, q) + cone(x, z, SB.xa, 0.6, 2.4);
}
const sbCol = (x, z, h) => topoCol(h);
function sbSlabPoly(s0, s1, th, dx = 0, dy = 0) {   // 섭입한 판의 한 구간(윗면에서 두께 th 만큼)
  const top = [], bot = []; for (let s = s0; s <= s1 + 1e-6; s += 0.1) { const p = sbAt(s); top.push([p[0] + dx, p[1] + dy]); bot.push([p[0] - Math.sin(p[2]) * th + dx, p[1] - Math.cos(p[2]) * th + dy]); } return top.concat(bot.reverse());
}
function sbDraw(g, X, Y, z, S) {
  const yb = BLK.o.yb, xt = SB.xt, cc = SB.key === "cc", oo = SB.key === "oo", hs = (x) => sbH(x, z), P = SB.path, sEnd = P[P.length - 1][3];
  const toS = (pts) => pts.map((p) => [X(p[0]), Y(p[1])]);
  under(g, X, Y, hs, yb); g.save(); g.clip();
  fillAsth(g, X, Y, -1.5, yb);
  g.strokeStyle = "rgba(255,255,255,.22)"; g.setLineDash([10, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(yD(660))); g.lineTo(BLK.TW, Y(yD(660))); g.stroke(); g.setLineDash([]);
  if (SHOW.magma) for (const pth of [[[-9.5, -3.4], [-6, -3.3], [xt - 0.5, -3.5], [xt + 2.2, -5.2], [xt + 3.6, -7.4], [xt + 4.4, yb + 0.1]], [[9.6, -6.6], [7.5, -6.9], [SB.xa + 2.6, -5.6], [SB.xa + 1.6, -3.4], [SB.xa + 2.6, -2.9], [9.6, -3.1]]]) SHOW.arrow && gFlow(g, toS(smoothPath(pth)), (CLK * 0.05) % 1, 6, "#ffe1a8", 11);
  // 들어오는 판(왼쪽)
  const litL = (x) => (cc ? lerp(-2.3, hs(x) - 1.0, smooth(CC.xc - 1.3, CC.xc, x)) : hs(x) - 1.0), crL = (x) => (cc ? lerp(-0.72 - 0.75 * ccM(x), hs(x) - 0.14, smooth(CC.xc - 1.3, CC.xc, x)) : hs(x) - 0.14);
  band(g, X, Y, hs, litL, MT.lm(), -BW / 2, xt, 120);
  if (cc) { band(g, X, Y, hs, crL, MT.cc(), -BW / 2, Math.min(xt, CC.xc - 0.6), 100); if (CC.xc - 0.6 < xt) band(g, X, Y, hs, crL, MT.oc(), CC.xc - 0.6, xt, 60); } else band(g, X, Y, hs, crL, MT.oc(), -BW / 2, xt, 120);
  // 덮는 판(오른쪽): 섭입한 판 윗면보다 위쪽만
  g.save(); gPath(g, toS(P.map((p) => [p[0], p[1]]).concat([[BW / 2 + 1, -13], [BW / 2 + 1, 9], [xt, 9]]))); g.clip();
  const qa = SB.xa - xt, crR = (x) => { const q = x - xt; return oo ? hs(x) - 0.14 - 0.3 * smooth(0, 1, q) * 0 - 0.5 * bump(q, qa, 0.9) - 0.14 : -0.62 - 0.55 * bump(q, qa, 1.2) * (cc ? CC.act : 1) - (cc ? 0.75 * ccM(x) : 0.25 * smooth(qa, qa + 1, q) * (1 - smooth(qa + 2, qa + 5, q))); };
  const litR = () => (oo ? -1.95 : -2.3);
  band(g, X, Y, hs, litR, MT.lm(), xt, BW / 2, 120); band(g, X, Y, hs, crR, oo ? MT.oc() : MT.cc(), xt, BW / 2, 160);
  if (oo) { g.fillStyle = COL.ocL; g.beginPath(); g.ellipse(X(SB.xa), Y(-1.15), 0.9 * S, 0.42 * S, 0, 0, 6.2832); g.fill(); }
  else if (!cc || CC.s < 0.5) { g.fillStyle = mat("soil", "#8f7a55"); gPath(g, toS([[xt + 0.05, hs(xt + 0.05)], [xt + 1.5, hs(xt + 1.5)], [xt + 1.3, slabY(xt + 1.3) + 0.03], [xt + 0.3, slabY(xt + 0.3) + 0.02]])); g.fill(); }   // 부가체(긁혀 쌓인 퇴적물)
  if (cc && CC.k > 0.02) {   // 습곡과 충상 단층
    g.strokeStyle = "rgba(80,56,30,.75)"; g.lineWidth = 2.5; for (const f of [0.22, 0.42, 0.62, 0.82]) { g.beginPath(); for (let i = 0; i <= 160; i++) { const x = xt - 2.4 + (i / 160) * 9.6, m = ccM(x) / 1.9, top = hs(x), bot = x < xt ? crL(x) : crR(x), y = lerp(top, bot, f) + 0.13 * CC.k * m * Math.sin(x * 9 + f * 7); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); }
    g.strokeStyle = "rgba(25,15,8,.85)"; g.lineWidth = 3; g.globalAlpha = CC.k; for (let i = 0; i < 4; i++) { const x0 = xt - 1.3 + i * 0.75; g.beginPath(); g.moveTo(X(x0), Y(hs(x0))); g.quadraticCurveTo(X(x0 + 1.0), Y(-0.7), X(x0 + 2.6), Y(-1.15 - 0.2 * i)); g.stroke(); } g.globalAlpha = 1;
  }
  g.restore();
  // 섭입한 판
  const sDet = 2.6, sink = cc ? CC.sink : 0, fade = cc ? 1 - 0.35 * smooth(0.5, 1, CC.s) : 1;
  const slab = (s0, s1, dx, dy) => { g.globalAlpha = fade; g.fillStyle = MT.lm(); gPath(g, toS(sbSlabPoly(s0, s1, 1.0, dx, dy))); g.fill(); g.fillStyle = MT.oc(); gPath(g, toS(sbSlabPoly(s0, s1, 0.14, dx, dy))); g.fill(); g.globalAlpha = 1; };
  if (sink > 0.02) { const a = sbAt(sDet)[2]; slab(sDet + 0.25, sEnd, Math.cos(a) * sink * 0.35, -sink); slab(0, sDet - 0.6 * smooth(0, 1.5, sink), 0, 0); } else slab(0, sEnd, 0, 0);
  if (cc && CC.k > 0.02) { g.fillStyle = MT.cc(); gPath(g, toS(sbSlabPoly(0, 2.5 * CC.k, 0.5))); g.fill(); }
  if (sink < 0.02) { g.strokeStyle = "rgba(15,20,28,.7)"; g.lineWidth = 3; gPath(g, toS(P.map((p) => [p[0], p[1]]))); g.stroke(); }   // 밀려 들어간 대륙 지각
  if (!cc || CC.s < 0.47) {   // 판과 함께 움직이는 표시
    g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 2; const sp = 0.7, off = SB.shift % sp;
    for (let x = -BW / 2 + off; x < xt; x += sp) { if (cc && x < CC.xc - 0.6) continue; g.beginPath(); g.moveTo(X(x), Y(hs(x))); g.lineTo(X(x), Y(hs(x) - 0.14)); g.stroke(); }
    for (let s = off; s < sEnd; s += sp) { const p = sbAt(s); g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(p[0] - Math.sin(p[2]) * 0.14), Y(p[1] - Math.cos(p[2]) * 0.14)); g.stroke(); }
  }
  const act = cc ? CC.act : 1;
  if (SHOW.magma && act > 0.02) {   // 물이 빠져나와 맨틀이 녹고, 마그마가 올라간다
    g.globalAlpha = act; const mx = SB.xa, my = yD(95);
    const gr = g.createRadialGradient(X(mx), Y(my), 6, X(mx), Y(my), 0.95 * S); gr.addColorStop(0, "rgba(255,200,80,.95)"); gr.addColorStop(0.5, "rgba(255,110,40,.6)"); gr.addColorStop(1, "rgba(255,90,30,0)"); g.fillStyle = gr; g.fillRect(X(mx - 1.2), Y(my + 1.2), 2.4 * S, 2.4 * S);
    for (let i = 0; i < 9; i++) { const u = (CLK * 0.3 + i / 9) % 1, sp = sbAt(1.7 + (i % 5) * 0.28 + 0.9 * (SB.dip > 50 ? -0.4 : 0.2)); gDot(g, X(sp[0] + 0.05), Y(sp[1] + 0.06 + u * 0.55), 5, "#7fd4ff", (1 - u) * 0.95 * act); }
    const cb = crR(mx) - 0.02, top = hs(mx); g.fillStyle = COL.mag; hotGlow(g); g.beginPath(); g.ellipse(X(mx), Y(cb + 0.22), 0.36 * S, 0.17 * S, 0, 0, 6.2832); g.fill(); g.fillRect(X(mx) - 3.5, Y(top), 7, (top - cb - 0.2) * S);
    for (let i = 0; i < 5; i++) { const u = (CLK * 0.16 + i / 5) % 1; gDot(g, X(mx + Math.sin(i * 2.4 + u * 3) * 0.1), Y(lerp(my + 0.2, cb + 0.15, u)), 9 - u * 3, "#ff8a3a", Math.min(1, u * 5, (1 - u) * 4) * act); }
    g.globalAlpha = 1;
  }
  g.restore();
  band(g, X, Y, (x) => Math.max(0, hs(x)), hs, MT.water(g));
  if (SHOW.eq) for (let i = 0; i < SB.E.length; i++) { const e = SB.E[i]; if (cc && (e.cc ? CC.k < 0.1 : CC.s > 0.5 && e.km > 60)) continue; if (!cc && e.cc) continue; const u = quakePh(i, 6.5); gQuake(g, X(e.x), Y(e.y), e.km, u); }
  // 판의 이동 화살표와 깊이 눈금
  gArrow(g, X(-8.3), Y(cc && CC.xc > -7 ? -1.6 : -1.62), X(-6.3), Y(cc && CC.xc > -7 ? -1.6 : -1.62), "#fff", 8, 22);
  if (!cc) { const a = sbAt(4.2), b = sbAt(5.6); gArrow(g, X(a[0] - Math.sin(a[2]) * 0.55), Y(a[1] - Math.cos(a[2]) * 0.55), X(b[0] - Math.sin(b[2]) * 0.55), Y(b[1] - Math.cos(b[2]) * 0.55), "#fff", 8, 22); }
  for (const km of [100, 300, 500, 700]) { g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(X(BW / 2) - 16, Y(yD(km)) - 1, 16, 3); gText(g, km + " km", X(BW / 2) - 22, Y(yD(km)) + 8, "#fff", 21, "right"); }
  gText(g, "깊이 660 km", X(-BW / 2) + 80, Y(yD(660)) - 8, "#e9d7c4", 19);
}
function sbQuakes() {
  const E = [], P = SB.path, end = P[P.length - 1][3]; seed = 11;
  for (let i = 0; i < 6; i++) { const p = sbAt(0.25 + i * 0.28); E.push({ x: p[0], y: p[1] - 0.04 }); }                               // 해구 가까이, 두 판이 맞닿은 면
  for (let s = 1.9; s < end; s += 0.42) { const p = sbAt(s + rr(-0.12, 0.12)), d = rr(0.12, 0.5); const y = p[1] - Math.cos(p[2]) * d; if (kmOf(y) > 680) break; E.push({ x: p[0] - Math.sin(p[2]) * d, y }); }
  for (let i = 0; i < 4; i++) E.push({ x: SB.xa + rr(-1.2, 1.6), y: rr(-0.75, -0.35) });                                              // 덮는 판의 얕은 지진
  E.forEach((e, i) => (e.km = i < 6 ? 12 + i * 9 : Math.max(5, Math.min(kmOf(e.y), e.y > -1.05 ? 40 : 999))));
  if (SB.key === "cc") for (let i = 0; i < 12; i++) { const x = SB.xt + rr(-1.4, 5.5), y = i < 9 ? rr(-1.6, -0.2) : rr(-2.7, -1.9); E.push({ x, y, km: i < 9 ? rr(5, 60) : rr(90, 220), cc: true }); }
  SB.E = E;
}
function sbSecInfo(x, y) { const h = sbH(x, -5), cc = SB.key === "cc", oo = SB.key === "oo"; if (y > h) return INFO.water;
  if (x > SB.xt) { const sy = slabY(x); if (sy > -90 && y < sy && y > sy - 1.1) return INFO.slab + (y > sy - 0.16 ? " 겉의 얇은 층이 해양 지각이다. 깊이 약 100 km에서 지각 속의 <b>물이 빠져나와</b> 위쪽 맨틀을 녹인다." : "");
    if (y > (oo ? h - 0.6 : -0.9 - (cc ? 0.75 * ccM(x) : 0))) return oo ? INFO.ocrust : INFO.ccrust + (cc && CC.k > 0.3 ? " 두 대륙이 충돌한 곳에서는 지각이 접히고 포개져 두께가 약 70 km로 두꺼워진다." : ""); if (y > (oo ? -1.95 : -2.3) && (sy < -90 || y > sy)) return INFO.litho; return INFO.asth + ` 이 자리의 깊이는 약 <b>${kmOf(y).toFixed(0)} km</b>이다.`; }
  if (y > h - 0.16 && !(cc && x < CC.xc - 0.6)) return INFO.ocrust; if (cc && x < CC.xc - 0.6 && y > -0.72) return INFO.ccrust; if (y > (cc && x < CC.xc - 0.6 ? -2.3 : h - 1.0)) return INFO.litho; return INFO.asth; }
function sbTopInfo(x, z) { const h = sbH(x, z), cc = SB.key === "cc", oo = SB.key === "oo", q = x - SB.xt;
  if (cc) { if (CC.k > 0.2 && h > 1.2) return "<b>습곡 산맥</b> — 두 대륙이 충돌하면서 사이에 있던 해저 퇴적층과 대륙 지각이 접히고 포개져 솟았다. 히말라야산맥 꼭대기에서 바다 생물 화석이 나오는 까닭이다."; if (h < 0) return "<b>두 대륙 사이의 바다</b> — 해양판이 섭입하면서 점점 좁아지다가 사라진다."; return x < SB.xt ? "<b>인도 대륙(인도판)</b> — 1년에 약 5 cm씩 북쪽으로 움직여 유라시아판과 충돌했다. 지금도 밀고 있어 히말라야는 계속 높아진다." : "<b>유라시아판의 대륙</b> — 충돌 뒤 지각이 두꺼워져 평균 높이 4500 m의 티베트고원이 생겼다."; }
  if (Math.abs(q) < 0.6 && h < -1.3) return `<b>해구</b> — 해양판이 꺾여 들어가는 곳에 생긴 깊은 골짜기. ${oo ? "마리아나 해구는 깊이 약 11 km로 지구에서 가장 깊다." : "페루–칠레 해구는 깊이 약 8 km이다."}`;
  if (x < SB.xt) return "<b>섭입하는 해양판</b> — 해령에서 만들어져 오랫동안 식어 무거워진 판. 해구에서 맨틀 속으로 들어가 사라진다.";
  if (Math.abs(x - SB.xa) < 1.1 && h > (oo ? -0.2 : 0.9)) return oo ? "<b>호상 열도</b> — 해구와 나란히 활 모양으로 늘어선 화산섬. 마리아나 제도, 알류샨 열도, 일본 열도가 그 예이다." : "<b>화산호와 습곡 산맥</b> — 섭입대에서 올라온 마그마가 만든 화산이 해구와 나란히 줄지어 있다. 안데스산맥이 그 예이다.";
  return oo ? "<b>덮는 해양판</b> — 덜 오래되어 더 가벼운 쪽의 해양판." : "<b>대륙판</b> — 대륙 지각은 가벼워서 섭입하지 않고 해양판을 덮는다."; }
function buildSub(key) {
  SB.key = key; SB.shift = 0; SIM = 0; Object.assign(SB, key === "oc" ? { xt: -3.5, dip: 38, ytr0: -1.9 } : key === "oo" ? { xt: -2.5, dip: 62, ytr0: -2.5 } : { xt: 0, dip: 40, ytr0: -1.85 });
  CC = { s: 0, xc: -99, k: 0, act: 1, ytr: SB.ytr0, sink: 0 }; sbPath(); sbQuakes();
  makeBlock({ yb: -8.7, yt: 3.3, h: sbH, col: sbCol, mtop: key === "oo" ? -2.6 : -2.0, flow: () => ({ up: [[-9.6, 1.6, 0.35]], dn: [[SB.xt + 3.4, 2.3, 1]], yTop: -2.1 }), draw: sbDraw, secInfo: sbSecInfo, topInfo: sbTopInfo, nx: 200, nz: 60 });
  const zf = -BD / 2 - 0.03, cc = key === "cc", oo = key === "oo";
  // 화산: 용암과 연기
  SB.lava = []; const lm = new B.StandardMaterial("lava", scene); lm.emissiveColor = new C3(1, 0.42, 0.1); lm.diffuseColor = C3.Black(); lm.disableLighting = true;
  for (const cz of [-4.86, -1.7, 1.7]) { const s = B.MeshBuilder.CreateSphere("lv", { diameter: 0.16, segments: 8 }, scene); s.material = lm; s.isPickable = false; glowMesh(s); SB.lava.push({ s, cz }); }
  SB.puffs = new Dyn(sphereM(8), 24, "#b9bcc4");
  if (!cc) { tag(oo ? "오래되고 무거운 해양판" : "해양판", v3(-7.3, -2.25, zf), "big"); tag(oo ? "해양판" : "대륙판", v3(6.6, oo ? -1.6 : -1.75, zf), "big"); tag("해구", () => v3(SB.xt, 0.45, zf), "hot");
    tag(oo ? "호상 열도" : "화산호 · 습곡 산맥", () => v3(SB.xa + 0.3, sbH(SB.xa, -5) + 0.75, zf), "hot"); tag("섭입하는 판", () => { const p = sbAt(6.2); return v3(p[0] - 1.9, p[1] - 0.7, zf); }, "");
    tag("베니오프대", () => { if (!SHOW.eq) return null; const p = sbAt(4.6); return v3(p[0] + 1.55, p[1] + 0.15, zf); }, "dim");
    tag("물 → 맨틀이 녹음", () => (SHOW.magma ? v3(SB.xa + 2.0, yD(100), zf) : null), "na"); tag("연약권", v3(-7.5, -5.5, zf), "big"); }
  else { tag("인도판 (대륙)", () => v3(Math.min(-4.6, CC.xc - 3), -1.35, zf), "big"); tag("유라시아판 (대륙)", v3(6.6, -1.7, zf), "big"); tag("연약권", v3(-7.5, -5.5, zf), "big");
    tag("사이의 바다 (해양판)", () => (CC.s < 0.36 ? v3((CC.xc + SB.xt) / 2, 0.5, zf) : null), "dim"); tag("화산호", () => (CC.act > 0.5 ? v3(SB.xa + 0.2, sbH(SB.xa, -5) + 0.6, zf) : null), "");
    tag("습곡 산맥 (히말라야)", () => (CC.k > 0.25 ? v3(SB.xt + 0.3, sbH(SB.xt + 0.3, -5) + 0.6, zf) : null), "hot"); tag("고원 (티베트)", () => (CC.k > 0.55 ? v3(SB.xt + 3.6, sbH(SB.xt + 3.6, -5) + 0.55, zf) : null), "");
    tag("두꺼워진 대륙 지각", () => (CC.k > 0.5 ? v3(SB.xt + 2.4, -1.25, zf) : null), "dim"); tag("떨어져 가라앉는 해양판", () => (CC.sink > 0.8 ? v3(sbAt(5)[0] + 2.6, sbAt(5)[1] - CC.sink, zf) : null), "dim"); }
}
function updSub(t, dt) {
  CLK += dt; const cc = SB.key === "cc";
  if (cc) { const s = clamp(t / 40); CC = { s, xc: lerp(-8.6, SB.xt - 0.15, smooth(0, 0.45, s)), k: smooth(0.45, 1, s), act: 1 - smooth(0.4, 0.55, s), ytr: lerp(SB.ytr0, 0.3, smooth(0.38, 0.5, s)), sink: 3.6 * smooth(0.55, 1, s) }; SB.shift = (CC.xc + 8.6) + 2.2 * CC.k; }
  else if (TL.playing) { const d = dt * 0.5 * TL.speed * RATE[SB.key] * 0.1 * 1.1; SB.shift += d; SIM += d / (RATE[SB.key] * 0.1); }
  BLK.upd();
  const on = SHOW.volc && (cc ? CC.act > 0.3 : true); let k = 0;
  for (const L of SB.lava) { const x = SB.xa + 0.15 * Math.sin((L.cz < -4 ? -5 : L.cz) * 2), y = sbH(x, L.cz < -4 ? -5 : L.cz); L.s.setEnabled(on); L.s.position.set(x, y + 0.03, L.cz); L.s.scaling.setAll(1 + 0.3 * Math.sin(CLK * 5 + L.cz));
    for (let i = 0; i < 8; i++, k++) { const u = (CLK * 0.22 + i / 8 + L.cz * 0.13) % 1; if (!on) { SB.puffs.hide(k); continue; } SB.puffs.set(k, v3(x + u * u * 0.9 + 0.08 * Math.sin(i * 3 + CLK), y + 0.1 + u * 1.5, L.cz + 0.1 * Math.cos(i * 2.1)), null, (0.12 + u * 0.42) * (1 - u * 0.5)); } }
  SB.puffs.flush();
}
function benioffGraph() {
  const c = $("graph"); if (!c) return; const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const a = axes(g, W, H, 84, W - 20, 20, H - 74, 0, 900, 700, 0, [0, 300, 600, 900], [[0, "0"], [70, "70"], [300, "300"], [700, "700 km"]], "해구에서 덮는 판 쪽으로 떨어진 거리 (km)", 70);
  g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(84, a.Y(70), W - 104, a.Y(300) - a.Y(70));
  SB.E.forEach((e, i) => { if (e.cc) return; const d = (e.x - SB.xt) * 100; if (d < 0 || d > 900) return; const u = quakePh(i, 6.5); gDot(g, a.X(d), a.Y(e.km), u < 1 ? 13 - u * 5 : 8, eqCol(e.km)); });
  g.fillStyle = "#a9b9cc"; g.font = "20px 'Noto Sans KR', sans-serif"; g.fillText("진원 깊이", 6, 16);
}
const ST_OC = [
  { n: "해양판이 대륙판 아래로 들어간다", t0: 0, d: "해양판과 대륙판이 만나면 <b>밀도가 큰 해양판</b>(현무암질, 약 3.0 g/cm³)이 가벼운 대륙판(화강암질, 약 2.7 g/cm³) 아래로 비스듬히 들어간다. 이것이 <b>섭입</b>이다." },
  { n: "해구: 판이 꺾여 들어가는 깊은 골짜기", t0: 8, d: "해양판이 꺾여 내려가는 곳에 <b>해구</b>가 생긴다. 해양 지각은 여기서 맨틀 속으로 들어가 <b>사라진다</b>. 해저에 실려 온 퇴적물과 해산은 긁혀 쌓이기도 한다." },
  { n: "베니오프대: 지진이 점점 깊어진다", t0: 16, d: "섭입하는 판을 따라 지진이 일어난다. 해구에서 대륙 쪽으로 갈수록 <b>진원이 깊어져</b> 천발 → 중발 → 심발 지진이 차례로 나타난다. 가장 깊은 지진은 약 700 km이다." },
  { n: "물이 빠져나와 맨틀이 녹는다", t0: 24, d: "판이 깊이 약 100 km에 이르면 해양 지각에 들어 있던 <b>물</b>이 빠져나와 위쪽 맨틀의 <b>녹는점을 낮춘다</b>. 그래서 맨틀이 부분적으로 녹아 <b>마그마</b>가 생긴다." },
  { n: "화산호와 습곡 산맥", t0: 32, d: "마그마가 올라와 해구와 나란한 <b>화산의 줄</b>을 만든다. 대륙 가장자리는 눌려서 <b>습곡 산맥</b>이 된다. 나스카판이 남아메리카판 아래로 들어가며 만든 <b>안데스산맥</b>이 그 예이다." }];
const ST_OO = [
  { n: "더 무거운 해양판이 섭입한다", t0: 0, d: "해양판끼리 만나면 <b>더 오래되어 차갑고 무거운 판</b>이 섭입한다. 태평양판(약 1억 7천만 년)은 필리핀해판 아래로 가파르게 들어간다." },
  { n: "해구: 지구에서 가장 깊은 곳", t0: 8, d: "오래된 판은 무거워서 가파르게 가라앉는다. 그래서 해구가 더 깊다. <b>마리아나 해구</b>의 깊이는 약 <b>11 km</b>로 지구에서 가장 깊다." },
  { n: "베니오프대: 천발에서 심발까지", t0: 16, d: "섭입하는 판을 따라 <b>천발 → 중발 → 심발 지진</b>이 차례로 일어난다. 판이 가파르게 들어가므로 진원이 깊어지는 띠도 가파르다." },
  { n: "물이 빠져나와 마그마가 생긴다", t0: 24, d: "깊이 약 100 km에서 판에서 빠져나온 <b>물</b>이 위쪽 맨틀을 녹여 <b>마그마</b>를 만든다. 마그마는 덮고 있는 해양판을 뚫고 올라가 해저 화산이 된다." },
  { n: "호상 열도", t0: 32, d: "해저 화산이 자라 해수면 위로 올라오면 해구와 나란한 활 모양의 섬들, <b>호상 열도</b>가 된다. 마리아나 제도, 알류샨 열도, 일본 열도가 그 예이다." }];
const ST_CC = [
  { n: "두 대륙 사이의 바다가 좁아진다", t0: 0, d: "인도 대륙 앞쪽의 <b>해양판이 유라시아판 아래로 섭입</b>하면서 두 대륙이 가까워진다. 이때는 유라시아 가장자리에 해구와 화산이 있었다." },
  { n: "바다가 사라지고 두 대륙이 만난다", t0: 13, d: "사이의 해양판이 모두 섭입하면 <b>대륙과 대륙이 충돌</b>한다. 약 5천만 년 전의 일이다. 섭입이 멈추므로 마그마 공급이 끊겨 <b>화산 활동도 멈춘다</b>." },
  { n: "대륙 지각은 가라앉지 못한다", t0: 19, d: "대륙 지각은 <b>가벼워서</b> 맨틀 속으로 들어가지 못한다. 갈 곳 없는 지각과 해저 퇴적층이 <b>접히고 포개져</b> 위로 솟는다. <b>습곡 산맥</b>이 만들어진다." },
  { n: "지각이 두꺼워지고 고원이 생긴다", t0: 28, d: "충돌이 이어지며 지각의 두께가 보통의 두 배(약 70 km)가 된다. 뒤쪽에는 넓은 <b>고원</b>이 생긴다. 지진은 <b>천발~중발</b>이 넓은 지역에서 일어난다." },
  { n: "오늘날의 히말라야", t0: 35, d: "인도판은 지금도 1년에 약 5 cm씩 밀고 있다. <b>히말라야산맥</b>은 해마다 조금씩 높아지고, 큰 지진이 자주 일어난다. 화산은 거의 없다." }];
const CAM_SUB = [[v3(0, -2.4, 0), 29, -Math.PI / 2 - 0.4, 1.2], [v3(-3.2, -0.8, -2), 16, -Math.PI / 2 - 0.25, 1.15], [v3(1.5, -4, -5), 21, -Math.PI / 2 - 0.05, 1.48], [v3(0, -1.9, -5), 14, -Math.PI / 2 - 0.05, 1.46], [v3(1, -0.4, 0), 21, -Math.PI / 2 - 0.5, 1.0]];
const CAM_CC = [[v3(0, -2.2, 0), 29, -Math.PI / 2 - 0.4, 1.2], [v3(0, -1.4, -2), 22, -Math.PI / 2 - 0.25, 1.22], [v3(1, -0.8, -3), 18, -Math.PI / 2 - 0.2, 1.3], [v3(2, -1, -2), 22, -Math.PI / 2 - 0.3, 1.2], [v3(1.5, 0, 0), 24, -Math.PI / 2 - 0.5, 1.0]];
const ccAgo = (s) => (s < 0.45 ? lerp(80, 50, s / 0.45) : lerp(50, 0, (s - 0.45) / 0.55));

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

// ═════════════════════════ 판을 움직이는 힘 ═════════════════════════
const FC = { on: { push: true, pull: true, conv: true }, shift: 0, xr: -7 };
const FINFO = {
  push: "<b>해령에서 밀어내는 힘</b> — 해령은 뜨거워서 주변 해저보다 2~3 km 높다. 새로 만들어진 판이 식으면서 이 비탈을 따라 <b>중력으로 미끄러져 내려가며</b> 앞쪽 판을 민다.",
  pull: "<b>섭입하는 판이 잡아당기는 힘</b> — 오래되어 차갑고 밀도가 커진 판은 주변 맨틀보다 무거워 스스로 가라앉는다. 가라앉는 부분이 뒤따르는 판 전체를 <b>끌어당긴다</b>. 판을 움직이는 <b>가장 큰 힘</b>으로 여겨진다.",
  conv: "<b>맨틀 대류</b> — 연약권의 맨틀이 해령 아래에서 올라와 옆으로 흐르고 섭입대 근처에서 내려간다. 이 흐름이 판의 밑면을 <b>끌고 간다</b>. 판 자체가 대류의 차가운 윗부분이기도 하다." };
const fcAge = (x) => Math.abs(x - FC.xr) / 11.2;   // 0(해령)~1(해구)
function fcH(x, z) {
  const xt = SB.xt;
  if (x < xt) { const d = Math.abs(x - FC.xr), s = x > FC.xr ? 1 : -1; let h = -0.55 - 0.62 * Math.sqrt(d / 12) - 0.1 * bump(d, 0, 0.15) + 0.03 * Math.sin((x - s * FC.shift) * 5 + Math.sin(z) * 0.7) * smooth(0.2, 0.8, d); return lerp(h, SB.ytr0, smooth(xt - 1, xt, x)); }
  const q = x - xt, qa = SB.xa - xt; return lerp(SB.ytr0, 0.3, smooth(0, 1.5, q)) + 0.8 * bump(q, qa, 0.8) * (1 + 0.3 * nz2(x * 1.6, z * 1.6)) + cone(x, z, SB.xa, 0.5, 2.4);
}
function fcDraw(g, X, Y, z, S) {
  const yb = BLK.o.yb, xt = SB.xt, xr = FC.xr, hs = (x) => fcH(x, z), P = SB.path, sEnd = P[P.length - 1][3], toS = (pts) => pts.map((p) => [X(p[0]), Y(p[1])]);
  const litB = (x) => hs(x) - 0.26 - 1.2 * Math.sqrt(Math.abs(x - xr) / 12), ph = ((CLK * 0.6) % 1) * 0.5;
  under(g, X, Y, hs, yb); g.save(); g.clip(); fillAsth(g, X, Y, -1.5, yb);
  const gr = g.createRadialGradient(X(xr), Y(-1.4), 8, X(xr), Y(-2.2), 2.6 * S); gr.addColorStop(0, "rgba(255,214,90,.9)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(X(xr - 3), Y(-0.5), 6 * S, 4.5 * S);
  if (FC.on.conv) { for (const pth of [[[xr + 0.3, yb + 0.3], [xr + 0.4, -3.4], [xr + 1.6, -2.9], [0, -3.1], [xt - 0.8, -3.6], [xt + 1.6, -5.6], [xt + 2.6, yb + 0.2]], [[xt + 1.2, -7.9], [0, -7.6], [xr + 1.5, -7.2], [xr + 0.9, -5]], [[xr - 0.3, yb + 0.3], [xr - 0.4, -3.4], [xr - 1.5, -2.9], [-9.8, -3.0]]]) gFlow(g, toS(smoothPath(pth)), (CLK * 0.05) % 1, 7, "#ffe1a8", 12); }
  if (REAL()) { band(g, X, Y, hs, litB, MT.lm(), -BW / 2, xt, 120); for (let x = -BW / 2; x < xt; x += 0.25) band(g, X, Y, hs, litB, `rgba(255,110,30,${(0.55 * (1 - clamp(fcAge(x + 0.12) * 1.6))).toFixed(2)})`, x, Math.min(xt, x + 0.27), 3); }
  else for (let x = -BW / 2; x < xt; x += 0.25) band(g, X, Y, hs, litB, css3(mix3([0.66, 0.42, 0.22], [0.27, 0.36, 0.42], clamp(fcAge(x + 0.12)))), x, Math.min(xt, x + 0.27), 3);   // 식을수록 차갑고 두껍게
  band(g, X, Y, hs, (x) => hs(x) - 0.14, MT.oc(), -BW / 2, xt, 120);
  g.save(); gPath(g, toS(P.map((p) => [p[0], p[1]]).concat([[BW / 2 + 1, -13], [BW / 2 + 1, 9], [xt, 9]]))); g.clip();
  band(g, X, Y, hs, () => -2.3, MT.lm(), xt, BW / 2, 60); band(g, X, Y, hs, (x) => -0.62 - 0.5 * bump(x - xt, SB.xa - xt, 1.2), MT.cc(), xt, BW / 2, 80); g.restore();
  g.fillStyle = mat("perid", "rgb(69,92,107)"); gPath(g, toS(sbSlabPoly(0, sEnd, 1.3))); g.fill(); g.fillStyle = MT.oc(); gPath(g, toS(sbSlabPoly(0, sEnd, 0.14))); g.fill();
  g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 2; const sp = 0.7, off = FC.shift % sp;
  for (let d = off; d < 14; d += sp) for (const s of [-1, 1]) { const x = xr + s * d; if (x < -BW / 2 || x > xt) continue; g.beginPath(); g.moveTo(X(x), Y(hs(x))); g.lineTo(X(x), Y(hs(x) - 0.14)); g.stroke(); }
  for (let s = (off + (xt - xr)) % sp; s < sEnd; s += sp) { const p = sbAt(s); g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(p[0] - Math.sin(p[2]) * 0.14), Y(p[1] - Math.cos(p[2]) * 0.14)); g.stroke(); }
  g.fillStyle = COL.mag; hotGlow(g); g.beginPath(); g.ellipse(X(xr), Y(hs(xr) - 0.3), 0.35 * S, 0.16 * S, 0, 0, 6.2832); g.fill();
  if (FC.on.conv) for (const x of [-3.5, 0, 2.6]) gArrow(g, X(x + ph), Y(litB(x) - 0.22), X(x + ph + 1.0), Y(litB(x + 1) - 0.22), "#ffe89a", 6, 16);
  if (FC.on.push) for (const s of [-1, 1]) { const x0 = xr + s * (0.8 + ph), x1 = xr + s * (2.9 + ph); if (x1 < -BW / 2 + 0.2) continue; gArrow(g, X(x0), Y(hs(x0) - 0.62), X(x1), Y(hs(x1) - 0.78), "#ffa53a", 13, 30); }
  if (FC.on.pull) { const a = sbAt(2.4 + ph * 1.2), b = sbAt(5.2 + ph * 1.2), o = 0.7; gArrow(g, X(a[0] - Math.sin(a[2]) * o), Y(a[1] - Math.cos(a[2]) * o), X(b[0] - Math.sin(b[2]) * o), Y(b[1] - Math.cos(b[2]) * o), "#5fd2ff", 22, 46); }
  g.restore();
  band(g, X, Y, (x) => Math.max(0, hs(x)), hs, MT.water(g));
  gText(g, "해수면", X(-BW / 2) + 44, Y(0) - 6, "#cfe6ff", 20);
}
function fcSecInfo(x, y) { const h = fcH(x, -5), xt = SB.xt; if (y > h) return INFO.water; if (x > xt) { const sy = slabY(x); if (sy > -90 && y < sy + 0.1 && y > sy - 1.9) return FINFO.pull; return y > -2.3 && (sy < -90 || y > sy) ? INFO.litho + " 덮는 판." : FINFO.conv; }
  const lb = h - 0.26 - 1.2 * Math.sqrt(Math.abs(x - FC.xr) / 12); if (y < lb) return FINFO.conv; return Math.abs(x - FC.xr) < 4 ? FINFO.push : INFO.litho + " 해령에서 멀어질수록 <b>식어서 두꺼워지고 밀도가 커진다</b>. 그래서 오래된 판일수록 해구에서 잘 가라앉는다."; }
function buildForce() {
  FC.shift = 0; SIM = 0; SB.key = "fc"; Object.assign(SB, { xt: 4.2, dip: 50, ytr0: -2.0 }); sbPath();
  makeBlock({ yb: -8.7, yt: 2.6, h: fcH, col: (x, z, h) => topoCol(h), mat: (x) => [x < SB.xt ? 1 - 0.85 * clamp(fcAge(x) * 1.5) : 0, 0.8 * Math.exp(-Math.abs(x - FC.xr) / 0.1), 0], mtop: -2.1, flow: () => ({ up: [[FC.xr, 1.3, 1]], dn: [[SB.xt + 2.8, 2.1, 1]], yTop: -1.6 }), draw: fcDraw, secInfo: fcSecInfo, topInfo: (x) => (Math.abs(x - FC.xr) < 0.5 ? rgTopInfo(RG.off * -1, -3) : x < SB.xt ? "<b>해양판</b> — 해령에서 만들어져 해구까지 한 덩어리로 움직인다." : "<b>덮는 판</b>"), nx: 200, nz: 50 });
  const zf = -BD / 2 - 0.03;
  tag("해령", v3(FC.xr, 0.35, zf), "hot"); tag("해구", v3(SB.xt, 0.35, zf), "hot"); tag("연약권", v3(-8.2, -5.6, zf), "big");
  tag("젊다 · 뜨겁다 · 얇다", v3(FC.xr + 1.7, -1.9, zf), "dim"); tag("오래되었다 · 차갑다 · 두껍다 · 무겁다", v3(1.0, -1.55, zf), "dim");
  tag("① 해령에서 밀어내는 힘", () => (FC.on.push ? v3(FC.xr + 2.6, 0.9, zf) : null), "push"); tag("② 섭입하는 판이 잡아당기는 힘 (가장 큼)", () => { if (!FC.on.pull) return null; const p = sbAt(3.2); return v3(p[0] - 3.3, p[1] - 1.9, zf); }, "pull");
  tag("③ 맨틀 대류가 끄는 힘", () => (FC.on.conv ? v3(-1.2, -3.75, zf) : null), "na");
}
function updForce(t, dt) { CLK += dt; if (TL.playing) { const d = dt * 0.5 * TL.speed * RATE.force * 0.1 * 1.1; FC.shift += d; SIM += d / (RATE.force * 0.1); } BLK.upd(); }
// 판 둘레 가운데 섭입대의 비율(%)과 판의 속도(cm/년) — Forsyth & Uyeda (1975)의 경향을 보이는 어림값
const FU = [["태평양", 24, 8.0], ["코코스", 25, 8.6], ["나스카", 30, 7.6], ["필리핀해", 41, 6.4], ["인도–오스트레일리아", 20, 6.1], ["아프리카", 1, 2.1], ["남극", 0, 1.7], ["남아메리카", 2, 1.3], ["북아메리카", 2, 1.1], ["유라시아", 0, 0.7]];
function forceGraph() {
  const c = $("graph"); if (!c) return; const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const a = axes(g, W, H, 64, W - 24, 24, H - 74, 0, 45, 0, 10, [0, 10, 20, 30, 40], [0, 5, [10, "10"]], "판 둘레 가운데 섭입대의 비율 (%)");
  g.font = "17px 'Noto Sans KR', sans-serif";
  let k = 0; FU.forEach(([n, f, v], i) => { const fast = f > 10; gDot(g, a.X(f), a.Y(v), 8, fast ? "#5fd2ff" : "#ffa53a"); g.fillStyle = "#cfd9e6";
    if (fast) { g.textAlign = i === 0 || i === 3 ? "right" : "left"; g.fillText(n, a.X(f) + (i === 0 || i === 3 ? -12 : 12), a.Y(v) + (i === 1 ? -6 : 6)); }
    else { const ly = a.Y(4.4) + k++ * 21; g.textAlign = "left"; g.fillText(`${n} ${v}`, a.X(9), ly + 6); g.strokeStyle = "rgba(255,165,58,.45)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a.X(f) + 6, a.Y(v)); g.lineTo(a.X(9) - 4, ly); g.stroke(); } });
  g.fillStyle = "#a9b9cc"; g.font = "19px 'Noto Sans KR', sans-serif"; g.textAlign = "left"; g.fillText("판의 속도 (cm/년)", 6, 18);
}
const ST_FORCE = [
  { n: "하나의 판: 해령에서 해구까지", t0: 0, d: "해양판은 <b>해령에서 만들어져</b> 옆으로 움직이다가 <b>해구에서 맨틀 속으로</b> 들어간다. 이 판을 움직이는 힘은 무엇일까?" },
  { n: "판은 식으면서 무거워진다", t0: 8, d: "해령에서 갓 만들어진 판은 뜨겁고 얇다. 해령에서 멀어질수록 <b>식어서 두꺼워지고 밀도가 커진다</b>(색이 짙어지는 쪽). 이것이 두 가지 힘의 원인이다." },
  { n: "해령에서 밀어내는 힘", t0: 16, d: "해령은 주변보다 2~3 km 높다. 판이 이 <b>비탈을 따라 미끄러져 내려가며</b> 앞쪽을 민다(주황 화살표)." },
  { n: "섭입하는 판이 잡아당기는 힘", t0: 24, d: "차갑고 무거워진 판은 해구에서 <b>스스로 가라앉으며 뒤따르는 판을 끌어당긴다</b>(하늘색 화살표). 섭입대가 긴 판일수록 빠르다는 관측이 이 힘이 가장 크다는 근거이다." },
  { n: "맨틀 대류", t0: 32, d: "판 아래 연약권의 <b>맨틀 대류</b>도 판의 밑면을 끈다. 오늘날에는 판 자체가 대류의 일부이며, 가라앉는 판이 대류를 이끈다고 본다." }];
const CAM_FORCE = [[v3(0, -2.4, 0), 29, HALF_ - 0.38, 1.22], [v3(-1.5, -1.6, -4), 19, HALF_ - 0.08, 1.42], [v3(-5, -1.2, -4), 15, HALF_ - 0.1, 1.4], [v3(4.5, -3.6, -4), 19, HALF_ - 0.05, 1.46], [v3(0, -3.4, -3), 25, HALF_ - 0.12, 1.4]];
const FC_STAGE = [{ push: true, pull: true, conv: true }, { push: false, pull: false, conv: false }, { push: true, pull: false, conv: false }, { push: false, pull: true, conv: false }, { push: true, pull: true, conv: true }];
function fcSync() { $("panel").querySelectorAll("[data-fc]").forEach((b) => b.classList.toggle("on", FC.on[b.dataset.fc])); }

// ═════════════════════════ 열점(하와이) ═════════════════════════
// 가로 1칸 = 50 km. 플룸(열점)은 x = 6 에 고정되어 있고 판이 왼쪽(북서쪽)으로 움직인다. 깊이는 줄여 그렸다.
const HS = { xh: 6, D: 3.0, n: 7, shift: 0, isl: [], tags: [] };
const hsV = () => RATE.hot * 0.2;   // 칸/백만 년
function hsStep() { const L = HS.D * HS.n; HS.isl = []; for (let i = 0; i < HS.n; i++) { const d = (HS.shift + i * HS.D) % L, age = d / hsV(); HS.isl.push({ d, x: HS.xh - d, age, H: 2.15 * smooth(0, 1.5, d) * (0.24 + 0.76 * Math.exp(-age / 6)) }); } }
function hsNear(x, z) { let m = 0, b = null; for (const I of HS.isl) { const r = Math.hypot(x - I.x, (z + 5) * 0.9), v = I.H * Math.exp(-r * r / 1.25) * (I.d < 2 ? 1 - 0.12 * Math.exp(-r * r * 70) : 1); if (v > m) { m = v; b = I; } } return [m, b]; }
const hsH = (x, z) => -1.1 + 0.16 * bump(x, HS.xh, 2.6) + 0.03 * Math.sin((x + HS.shift) * 5 + Math.sin(z) * 0.7) + hsNear(x, z)[0];
function hsCol(x, z, h) { if (h < 0) return seaCol(h); const I = hsNear(x, z)[1]; return mix3(landCol(h * 1.3), [0.2, 0.17, 0.16], I ? Math.exp(-I.age / 1.2) : 0); }
function hsDraw(g, X, Y, z, S) {
  const yb = BLK.o.yb, xh = HS.xh, hs = (x) => hsH(x, z), base = (x) => -1.1 + 0.16 * bump(x, xh, 2.6), litB = (x) => base(x) - 1.15 + 0.3 * bump(x, xh - 0.4, 1.6);
  under(g, X, Y, hs, yb); g.save(); g.clip(); fillAsth(g, X, Y, -1.5, yb);
  // 플룸: 제자리에서 올라와 판 밑에서 판이 움직이는 쪽으로 퍼진다
  const pg = g.createLinearGradient(X(xh - 1), 0, X(xh + 1), 0); pg.addColorStop(0, "rgba(255,150,50,0)"); pg.addColorStop(0.5, "rgba(255,214,90,.95)"); pg.addColorStop(1, "rgba(255,150,50,0)"); g.fillStyle = pg;
  gPath(g, [[X(xh - 1.0), Y(yb)], [X(xh - 0.75), Y(-3.2)], [X(xh + 0.75), Y(-3.2)], [X(xh + 1.0), Y(yb)]]); g.fill();
  const hg = g.createRadialGradient(X(xh - 0.6), Y(-2.5), 6, X(xh - 0.6), Y(-2.5), 3.2 * S); hg.addColorStop(0, "rgba(255,220,100,.95)"); hg.addColorStop(1, "rgba(255,130,40,0)"); g.fillStyle = hg; g.beginPath(); g.ellipse(X(xh - 0.8), Y(-2.55), 3.2 * S, 0.75 * S, 0, 0, 6.2832); g.fill();
  if (SHOW.magma) for (let i = 0; i < 9; i++) { const u = (CLK * 0.13 + i / 9) % 1; gDot(g, X(xh + Math.sin(i * 2.4) * 0.3), Y(lerp(yb, -2.6, u)), 10 - u * 3, "#fff0b0", Math.min(1, u * 6, (1 - u) * 5) * 0.8); }
  band(g, X, Y, hs, litB, MT.lm()); band(g, X, Y, (x) => Math.min(hs(x), base(x) + 0.02), (x) => base(x) - 0.14, MT.oc());
  for (const I of HS.isl) { if (I.x < -BW / 2 || I.H < 0.05) continue; band(g, X, Y, hs, base, mat("basalt", I.d < 2 ? "#4b4340" : "#57534f", 0, 0.3), I.x - 2.6, I.x + 2.6, 60);   // 화산체(현무암)
    const top = hs(I.x), act = I.d < 2 && SHOW.magma; g.strokeStyle = act ? COL.mag : "rgba(30,26,24,.55)"; g.lineWidth = act ? 7 : 3; g.beginPath(); g.moveTo(X(act ? lerp(xh, I.x, 0.5) : I.x), Y(act ? litB(I.x) - 0.2 : base(I.x) - 0.14)); g.lineTo(X(I.x), Y(top - 0.04)); g.stroke();
    if (act) { g.fillStyle = COL.mag; hotGlow(g); g.beginPath(); g.ellipse(X(I.x), Y(base(I.x) - 0.3), 0.3 * S, 0.14 * S, 0, 0, 6.2832); g.fill(); } }
  g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 2; for (let x = xh + 4 - ((HS.shift) % 0.7); x > -BW / 2; x -= 0.7) { if (x > BW / 2) continue; g.beginPath(); g.moveTo(X(x), Y(base(x))); g.lineTo(X(x), Y(base(x) - 0.14)); g.stroke(); }
  const ph = ((CLK * 0.6) % 1) * 0.6; gArrow(g, X(-3 - ph), Y(-1.75), X(-5 - ph), Y(-1.75), "#fff", 8, 22);
  if (SHOW.eq) for (let i = 0; i < 4; i++) { const u = quakePh(i, 4.4); if (u < 1.6) gQuake(g, X(xh - 0.4 + Math.sin(i * 5) * 0.5), Y(-1.3 - (i % 3) * 0.25), 10, u); }
  g.restore();
  band(g, X, Y, (x) => Math.max(0, hs(x)), hs, MT.water(g));
  gText(g, "실제 플룸은 훨씬 깊은 곳에서 올라온다 (깊이를 줄여 그림)", X(xh - 5.2), Y(yb) - 14, "#f3dcc0", 19);
}
function hsSecInfo(x, y) { const h = hsH(x, -5); if (y > h) return INFO.water; if (Math.abs(x - HS.xh) < 1.1 && y < -2.6) return "<b>플룸</b> — 맨틀 깊은 곳(핵과 맨틀의 경계 부근으로 여겨진다)에서 올라오는 가늘고 뜨거운 상승류. 판이 움직여도 <b>거의 제자리</b>에 있다.";
  if (y > -1.05) return "<b>화산체</b> — 플룸에서 온 현무암질 마그마가 해저에 쌓여 만든 순상 화산. 하와이섬의 마우나케아는 해저에서 재면 높이가 약 10 km이다."; if (y > -2.3) return INFO.litho + " 열점 위를 지나갈 뿐, 여기는 판의 경계가 아니라 <b>판의 한가운데</b>이다."; return INFO.asth; }
function hsTopInfo(x, z) { const [m, I] = hsNear(x, z); if (I && m > 0.3) return I.d < 2 ? "<b>지금 활동하는 화산섬</b> — 열점 바로 위에 있어 마그마가 계속 공급된다. 하와이섬의 킬라우에아, 마우나로아가 여기에 해당한다." : hsH(x, z) > 0 ? `<b>오래된 화산섬</b> — 약 ${I.age.toFixed(1)}백만 년 전에 열점 위에서 만들어진 뒤 판에 실려 왔다. 마그마 공급이 끊겨 화산 활동이 멈추고, 깎이고 가라앉아 낮아진다.` : `<b>해산</b> — 약 ${I.age.toFixed(1)}백만 년 전에 만들어진 화산섬이 깎이고 가라앉아 물에 잠겼다.`;
  return "<b>태평양판의 해저</b> — 열점 위를 1년에 약 8~9 cm씩 북서쪽으로 지나간다."; }
function buildHot() {
  HS.shift = 0.9; SIM = 0; hsStep();
  makeBlock({ yb: -7.2, yt: 2.6, h: hsH, col: hsCol, mat: (x, z) => { const [m, I] = hsNear(x, z); return [I && m > 0.08 ? Math.exp(-I.age / 1.6) : 0, I && I.d < 2 && SHOW.volc ? 0.9 * Math.exp(-Math.hypot(x - I.x, z + 5) * 9) : 0, 0]; }, mtop: -1.25, flow: () => ({ up: [[HS.xh, 0.75, 1.25]], yTop: -2.2 }), draw: hsDraw, secInfo: hsSecInfo, topInfo: hsTopInfo, nx: 200, nz: 50 });
  const zf = -BD / 2 - 0.03; if (!REAL()) BLK.sea.material.alpha = 0.42;
  tag("열점 (제자리)", v3(HS.xh + 0.2, -2.9, zf), "hot"); tag("플룸", v3(HS.xh + 1.6, -5.2, zf), "na"); tag("태평양판 (북서쪽으로 움직임)", v3(-4, -2.2, zf), "big"); tag("연약권", v3(-8.2, -5.6, zf), "big");
  HS.tags = HS.isl.map((_, i) => tag("", () => { const I = HS.isl[i]; return I.x > -9.7 && I.H > 0.12 ? v3(I.x, hsH(I.x, -5) + 0.55, zf) : null; }, "val"));
  const lm = new B.StandardMaterial("lava", scene); lm.emissiveColor = new C3(1, 0.42, 0.1); lm.diffuseColor = C3.Black(); lm.disableLighting = true;
  HS.lava = B.MeshBuilder.CreateSphere("lv", { diameter: 0.2, segments: 8 }, scene); HS.lava.material = lm; HS.lava.isPickable = false; glowMesh(HS.lava); HS.puffs = new Dyn(sphereM(8), 8, "#b9bcc4");
}
function updHot(t, dt) {
  CLK += dt; if (TL.playing) { const d = dt * 0.32 * TL.speed * hsV(); HS.shift += d; SIM += d / hsV(); } hsStep(); BLK.upd();
  HS.isl.forEach((I, i) => { const e = HS.tags[i].el, s = I.d < 2 ? `지금 활동 · ${I.age.toFixed(1)}백만 년` : `${I.age.toFixed(1)}백만 년 · ${hsH(I.x, -5) > 0 ? "섬" : "해산"}`; if (e.textContent !== s) e.textContent = s; e.classList.toggle("hot", I.d < 2); });
  const A = HS.isl.find((I) => I.d < 2 && I.H > 0.4), on = !!A && SHOW.volc; HS.lava.setEnabled(on);
  for (let i = 0; i < 8; i++) { if (!on) { HS.puffs.hide(i); continue; } const u = (CLK * 0.22 + i / 8) % 1, y = hsH(A.x, -5); if (!i) HS.lava.position.set(A.x, y + 0.03, -4.9); HS.puffs.set(i, v3(A.x - u * u * 0.9, y + 0.1 + u * 1.5, -4.85 + 0.1 * Math.cos(i * 2.1)), null, (0.12 + u * 0.42) * (1 - u * 0.5)); } HS.puffs.flush();
}
const HAW = [["하와이섬", 0.3, 0], ["마우이", 1.3, 180], ["오아후", 3.0, 340], ["카우아이", 5.1, 520], ["미드웨이", 27.7, 2430]];   // [이름, 나이(백만 년), 킬라우에아에서의 거리(km)] 어림값
function hotGraph() {
  const c = $("graph"); if (c) { const g = c.getContext("2d"), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
    const a = axes(g, W, H, 112, W - 24, 24, H - 74, 0, 30, 0, 2700, [0, 10, 20, 30], [0, 900, 1800, [2700, "2700 km"]], "화산섬의 나이 (백만 년)");
    curve(g, (x) => x * RATE.hot * 10, 0, Math.min(30, 2700 / (RATE.hot * 10)), a.X, a.Y, "#7fe7ff", 3, 2);
    g.font = "18px 'Noto Sans KR', sans-serif"; HAW.forEach(([n, age, d], i) => { gDot(g, a.X(age), a.Y(d), 8, "#ffd24a"); g.fillStyle = "#e6edf6"; const o = [[10, 24, 0], [34, 16, 0], [-12, -8, 1], [12, -10, 0], [-12, 6, 1]][i]; g.textAlign = o[2] ? "right" : "left"; g.fillText(n, a.X(age) + o[0], a.Y(d) + o[1]); });
    g.textAlign = "left"; g.fillStyle = "#7fe7ff"; g.fillText(`기울기 = 판의 속도 ${RATE.hot.toFixed(1)} cm/년`, 96, 46); g.fillStyle = "#a9b9cc"; g.fillText("↑ 열점에서의 거리", 170, 18); }
  const m = $("graph2"); if (m && !m.dataset.done) { m.dataset.done = 1; const g = m.getContext("2d"), W = m.width, H = m.height; g.fillStyle = "#12314f"; g.fillRect(0, 0, W, H);
    const P = [[470, 250], [395, 222], [300, 185], [215, 150], [150, 122], [140, 70], [128, 22]]; g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 14; g.lineCap = "round"; gPath(g, P); g.stroke();
    P.forEach((p, i) => gDot(g, p[0], p[1], i ? 7 : 10, i ? "#c9b48a" : "#ff5a2a")); g.font = "17px 'Noto Sans KR', sans-serif"; g.fillStyle = "#fff"; g.textAlign = "left";
    g.fillText("하와이섬 (지금)", 380, 276); g.fillText("미드웨이 (약 28백만 년)", 225, 140); g.fillText("꺾이는 곳 (약 47백만 년)", 168, 112); g.fillText("엠퍼러 해산열", 150, 50); g.fillText("북쪽 끝 (약 8천만 년)", 146, 24); g.fillText("하와이 해산열", 330, 200);
    gArrow(g, 500, 120, 440, 96, "#7fe7ff", 5, 14); g.fillStyle = "#7fe7ff"; g.fillText("지금 판의 이동", 420, 146); g.fillStyle = "#9fb4c9"; g.fillText("북 ↑", 14, 24); }
}
const ST_HOT = [
  { n: "열점: 판 한가운데의 화산", t0: 0, d: "하와이는 가장 가까운 판의 경계에서 3000 km 넘게 떨어진 <b>태평양판 한가운데</b>에 있다. 판의 경계가 아닌데도 화산이 있는 곳을 <b>열점</b>이라고 한다." },
  { n: "플룸은 제자리, 판이 움직인다", t0: 8, d: "맨틀 깊은 곳에서 뜨거운 <b>플룸</b>이 올라와 판을 뚫고 화산을 만든다. 플룸은 거의 <b>제자리</b>에 있고, 그 위를 태평양판이 북서쪽으로 지나간다." },
  { n: "새 섬이 차례로 생긴다", t0: 16, d: "화산섬은 판에 실려 열점을 벗어나면 마그마 공급이 끊기고, 열점 위에는 <b>새 섬</b>이 생긴다. 그래서 열점에서 멀수록 섬의 <b>나이가 많다</b>." },
  { n: "식고 깎여 해산이 된다", t0: 24, d: "열점을 떠난 섬은 화산 활동이 멈추고 <b>침식</b>되며, 판이 식어 가라앉으면서 함께 낮아진다. 결국 물에 잠겨 <b>해산</b>이 된다." },
  { n: "섬의 나이로 판의 속도를 구한다", t0: 32, d: "섬까지의 거리를 나이로 나누면 판의 속도가 나온다. 카우아이는 약 520 km, 약 5백만 년이므로 <b>1년에 약 10 cm</b>, 미드웨이로 구하면 약 9 cm이다." }];
const CAM_HOT = [[v3(0, -1.4, 0), 28, HALF_ - 0.4, 1.12], [v3(4.5, -2.6, -4), 17, HALF_ - 0.1, 1.42], [v3(1, -0.8, -3), 21, HALF_ - 0.3, 1.2], [v3(-3, -0.6, -3), 18, HALF_ - 0.25, 1.15], [v3(0, -1.4, -2), 26, HALF_ - 0.2, 1.3]];

// ═════════════════════════ 탭 ═════════════════════════
const HALF = -Math.PI / 2;
const DIVV = { ridge: { st: ST_RIDGE, cam: CAM_RIDGE }, rift: { st: ST_RIFT, cam: CAM_RIFT } };
const CONV = { oc: { st: ST_OC, cam: CAM_SUB }, oo: { st: ST_OO, cam: CAM_SUB }, cc: { st: ST_CC, cam: CAM_CC } };
const TRAV = { ridge: { st: null, cam: null }, saf: { st: ST_SAF, cam: CAM_SAF } };
const ST_TR = [
  { n: "어긋난 해령을 잇는 변환 단층", t0: 0, d: "해령은 군데군데 끊겨 옆으로 어긋나 있다. 어긋난 두 해령을 잇는 단층이 <b>변환 단층</b>이다. 위에서 내려다보며 양쪽 해저가 움직이는 방향을 보자." },
  { n: "해령 사이: 서로 반대로 움직인다", t0: 9, d: "두 해령 <b>사이</b> 구간에서는 단층 양쪽이 <b>서로 다른 판</b>이어서 반대 방향으로 미끄러진다. 여기서만 <b>천발 지진</b>이 자주 일어난다(노란 구간)." },
  { n: "해령 바깥: 같은 방향으로 움직인다", t0: 18, d: "해령 <b>바깥쪽</b>으로 이어진 선(<b>단열대</b>)은 양쪽이 <b>같은 판</b>이다. 같은 방향, 같은 빠르기로 움직이므로 어긋나지 않고 지진도 거의 없다." },
  { n: "줄무늬로 확인하기", t0: 27, d: "고지자기 줄무늬를 칠하면 줄무늬가 변환 단층에서 <b>끊겨 어긋나 있는 것</b>이 보인다. 해령이 처음부터 어긋난 채로 만들어졌음을 뜻한다." },
  { n: "지각은 생성도 소멸도 없다", t0: 35, d: "변환 단층에서는 판이 스쳐 지나갈 뿐이다. 지각이 <b>만들어지지도 사라지지도 않아</b> 보존형 경계라고 한다. 화산 활동도 거의 없다." }];
const CAM_TR = [[v3(0, -0.8, 0), 24, HALF - 0.25, 0.55], [v3(0, -0.6, 0), 15, HALF - 0.1, 0.4], [v3(-5.5, -0.6, 0), 17, HALF - 0.2, 0.5], [v3(0, -0.8, 0), 23, HALF - 0.15, 0.4], [v3(0, -1.2, 0), 26, HALF - 0.4, 0.95]];
const MODE_TR = ["real", "real", "real", "pol", "age"];
TRAV.ridge.st = ST_TR; TRAV.ridge.cam = CAM_TR;
const scaleNote = () => `<p style="font-size:12.5px">가로 1칸은 약 100 km이다. 지표의 높낮이는 알아보기 쉽게 수십 배 과장했다. 색과 모양은 실제 단면을 단순화한 모형이다. 맨틀은 액체가 아니라 <b>아주 천천히 흐르는 고체 암석</b>이며, 밝게 그린 곳일수록 뜨겁다.</p>`;
const TABS = {
  globe: { name: "① 지구의 판", unit: "s", dur: 41, loop: true, noGlow: true, build: buildGlobe, update: updGlobe, stages: ST_GLOBE, cam: [V.Zero(), 17.5, 0.9, 1.25],
    onStage: (i) => { Object.assign(GL.show, GL_STAGE[i]); glPaint(); glSync(); },
    panel: () => `<section class="card"><h2>판의 경계와 지진·화산</h2><p>실제 위성 사진과 해저 지형 위에 <b>판의 경계</b>를 그렸다. 지구본을 돌려 가며 지진과 화산이 어디에 몰려 있는지 보자.</p>
      ${lg([[BC.div, "발산형 경계"], [BC.con, "수렴형 경계"], [BC.tra, "보존형 경계"]])}
      <div class="opts"><span class="lab">표시</span><button type="button" data-gl="bnd">판의 경계</button><button type="button" data-gl="mov">판의 이동</button><button type="button" data-gl="eq">지진</button><button type="button" data-gl="vol">화산</button></div>${EQLG}</section>
      <section class="card"><h3>대표 장소 (누르면 그 경계로)</h3><div class="places">${PLACES.map((p, i) => `<button type="button" data-pl="${i}" class="${p[3]}"><b>${p[0]}</b><small>${p[5]}</small></button>`).join("")}</div></section>
      ${stagesCard()}${CMP}
      <section class="card"><h3>자료</h3><p style="font-size:12.5px">판의 경계: Bird (2003) PB2002 · 판의 속도: NNR-MORVEL56 (Argus 외, 2011) · 지진: 미국 지질 조사국(USGS) 1990~2024년 규모 6 이상 · 화산: 스미스소니언 세계 화산 프로그램(홀로세 화산) · 지구 사진: NASA Blue Marble</p></section>${selCard}`,
    bind: () => { glSync(); $("panel").querySelectorAll("[data-gl]").forEach((b) => (b.onclick = () => { GL.show[b.dataset.gl] = !GL.show[b.dataset.gl]; glPaint(); glSync(); })); $("panel").querySelectorAll("[data-pl]").forEach((b) => (b.onclick = () => goPlace(+b.dataset.pl))); } },
  div: { name: "② 발산형 경계", unit: "s", dur: 44, loop: true, noGlow: true, get stages() { return DIVV[VAR.div].st; }, get cam() { return DIVV[VAR.div].cam[0]; },
    build: () => (VAR.div === "ridge" ? buildRidge("ridge", 1.2) : buildRift()), update: (t, dt) => (VAR.div === "ridge" ? updRidge(t, dt) : updRift(t, dt)),
    onStage: (i) => { camTo(...DIVV[VAR.div].cam[i]); if (VAR.div === "ridge") { RG.mode = MODE_RIDGE[i]; if (RG.syncMode) RG.syncMode(); } },
    meter: (t) => (VAR.div === "ridge" ? ["흐른 시간", `${SIM.toFixed(0)}백만 년`] : ["지금 단계", rfLabel(RF.s)]),
    graph: () => VAR.div === "ridge" && ridgeGraph(),
    panel: () => `<section class="card"><h2>발산형 경계 — 판이 멀어지는 곳</h2>${varCard("div", [["ridge", "해령 (바다 밑)"], ["rift", "열곡대 (대륙)"]])}
      ${VAR.div === "ridge" ? `<p>두 해양판이 해령에서 <b>양쪽으로 벌어지고</b>, 그 틈에서 <b>새 해양 지각</b>이 만들어진다. 앞면은 땅속을 자른 단면이다.</p>${modeCard()}` : `<p>대륙이 갈라져 바다가 되기까지 수천만 년의 과정을 차례로 보여 준다. 동아프리카 열곡대 → 홍해 → 대서양은 같은 과정의 서로 다른 단계이다.</p>`}
      ${matLg()}${scaleNote()}</section>
      ${VAR.div === "ridge" ? rateCard("ridge", 2, 16, 0.5, [["대서양 중앙 해령 2.5", 2.5], ["동태평양 해령 15", 15]], "벌어지는 빠르기") : rateCard(null)}
      ${VAR.div === "ridge" ? `<section class="card"><h3>해령에서 멀어질수록 깊어진다</h3><canvas id="graph" class="gr" width="560" height="330"></canvas><p style="font-size:12.5px">해양저는 식으면서 가라앉는다. 수심 ≈ 2.6 + 0.37·√(나이) km. 빠르게 벌어지는 해령일수록 같은 거리에서 더 젊고 얕아 해령이 넓고 완만하다.</p></section>` : ""}
      ${stagesCard()}
      <section class="card"><h3>발산형 경계의 특징</h3><ul><li>지각이 <b>새로 만들어진다</b>.</li><li>지형: 바다에서는 <b>해령</b>, 대륙에서는 <b>열곡대</b>.</li><li><b>천발 지진</b>과 <b>화산 활동</b>이 활발하다.</li>
      <li>판을 움직이는 힘: 솟아오른 해령에서 판이 미끄러져 내려가며 <b>밀어내는 힘</b>, 해구에서 가라앉는 판이 <b>잡아당기는 힘</b>, 그리고 <b>맨틀 대류</b>가 함께 작용한다(⑤ 탭).</li>
      <li>아이슬란드는 대서양 중앙 해령이 해수면 위로 드러난 곳이다.</li></ul></section>${CMP}${selCard}`,
    bind: () => { bindVar("div"); bindRate("ridge"); if (VAR.div === "ridge") bindMode(); } },
  conv: { name: "③ 수렴형 경계", unit: "s", dur: 40, loop: true, get stages() { return CONV[VAR.conv].st; }, get cam() { return CONV[VAR.conv].cam[0]; },
    build: () => buildSub(VAR.conv), update: updSub, onStage: (i) => camTo(...CONV[VAR.conv].cam[i]),
    meter: (t) => (VAR.conv === "cc" ? ["시기", CC.s > 0.985 ? "현재" : `약 ${Math.round(ccAgo(CC.s) / 5) * 5 * 100}만 년 전`] : ["흐른 시간", `${SIM.toFixed(1)}백만 년`]),
    graph: () => VAR.conv !== "cc" && benioffGraph(),
    panel: () => `<section class="card"><h2>수렴형 경계 — 판이 가까워지는 곳</h2>${varCard("conv", [["oc", "해양판–대륙판"], ["oo", "해양판–해양판"], ["cc", "대륙판–대륙판"]])}
      <p>${VAR.conv === "oc" ? "<b>밀도가 큰 해양판</b>이 대륙판 아래로 섭입한다. 해구, 화산호, 습곡 산맥이 생긴다. (예: 페루–칠레 해구와 안데스산맥, 일본 해구)" : VAR.conv === "oo" ? "두 해양판 가운데 <b>더 오래되고 무거운 판</b>이 섭입한다. 깊은 해구와 호상 열도가 생긴다. (예: 마리아나 해구와 마리아나 제도)" : "두 대륙판이 만나면 어느 쪽도 가라앉지 못하고 <b>충돌</b>한다. 거대한 습곡 산맥이 생긴다. (예: 히말라야산맥, 알프스산맥)"}</p>
      ${matLg([["#7fd4ff", "빠져나온 물"]])}${EQLG}${scaleNote()}</section>
      ${VAR.conv === "cc" ? rateCard(null) : rateCard(VAR.conv, 2, 12, 0.5, VAR.conv === "oc" ? [["나스카판–남아메리카판 7", 7], ["태평양판–일본 9", 9]] : [["태평양판–필리핀해판 6", 6], ["통가 해구 약 16(가장 빠름)", 12]], "가까워지는 빠르기")}
      ${VAR.conv !== "cc" ? `<section class="card"><h3>진원의 깊이 분포 (베니오프대)</h3><canvas id="graph" class="gr" width="560" height="350"></canvas><p style="font-size:12.5px">단면의 지진을 거리–깊이 그래프로 그렸다. 해구에서 멀어질수록 진원이 깊어진다. 이 기울어진 띠가 섭입하는 판의 자리이다.</p></section>` : ""}
      ${stagesCard()}
      <section class="card"><h3>세 가지 수렴형 경계</h3><table class="cmp" id="ctab"><tr><th></th><th>해양–대륙</th><th>해양–해양</th><th>대륙–대륙</th></tr>
        <tr><td>일어나는 일</td><td>해양판 섭입</td><td>더 무거운 해양판 섭입</td><td>충돌</td></tr><tr><td>지형</td><td>해구, 습곡 산맥</td><td>해구, 호상 열도</td><td>습곡 산맥, 고원</td></tr>
        <tr><td>지진</td><td>천발~심발</td><td>천발~심발</td><td>천발~중발</td></tr><tr><td>화산 활동</td><td>활발</td><td>활발</td><td>거의 없음</td></tr><tr><td>예</td><td>안데스산맥</td><td>마리아나 제도</td><td>히말라야산맥</td></tr></table>
        <ul><li>섭입대에서는 지각이 <b>소멸</b>한다. 해령에서 만들어진 만큼 해구에서 사라지므로 지구의 크기는 그대로이다.</li><li>가라앉는 판이 뒤따르는 판을 <b>잡아당기는 힘</b>이 판을 움직이는 가장 큰 힘으로 알려져 있다(⑤ 탭).</li></ul></section>${CMP}${selCard}`,
    bind: () => { bindVar("conv"); bindRate(VAR.conv); } },
  tra: { name: "④ 보존형 경계", unit: "s", get dur() { return VAR.tra === "saf" ? 48 : 44; }, loop: true, noGlow: true, get stages() { return TRAV[VAR.tra].st; }, get cam() { return TRAV[VAR.tra].cam[0]; },
    build: () => (VAR.tra === "ridge" ? (buildRidge("tra", 3.2), (BLK.sea.material.alpha = 0.22)) : buildSAF()), update: (t, dt) => (VAR.tra === "ridge" ? updRidge(t, dt) : updSAF(t, dt)),
    onStage: (i) => { camTo(...TRAV[VAR.tra].cam[i]); if (VAR.tra === "ridge") { RG.mode = MODE_TR[i]; if (RG.syncMode) RG.syncMode(); } },
    meter: (t) => (VAR.tra === "saf" ? ["흐른 시간 · 어긋난 거리", `${Math.round(SF.years)}년 · ${sfSlip(SF.years).toFixed(1)} m`] : ["흐른 시간", `${SIM.toFixed(0)}백만 년`]),
    cap: (t, i) => { const st = TRAV[VAR.tra].st[i], q = VAR.tra === "saf" && SF.years >= SF.Tc && (SF.years % SF.Tc) / SF.yrPerS < 1.6; return `<span class="st">${i + 1}. ${st.n}${q ? ' <em class="quake">지진 발생!</em>' : ""}</span>${st.d}`; },
    graph: () => VAR.tra === "saf" && safGraph(),
    panel: () => `<section class="card"><h2>보존형 경계 — 판이 어긋나는 곳</h2>${varCard("tra", [["ridge", "해령 사이의 변환 단층"], ["saf", "산안드레아스 단층"]])}
      ${VAR.tra === "ridge" ? `<p>어긋난 두 해령 사이를 잇는 <b>변환 단층</b>을 위에서 본다. 흰 화살표가 해저가 움직이는 방향이다. 단층 양쪽이 <b>반대로 움직이는 곳은 두 해령 사이뿐</b>이다.</p>${modeCard()}` : `<p>변환 단층이 육지를 지나는 곳이다. 가로 1칸은 약 10 m, 시간은 1초에 25년으로 빠르게 돌린다. 단층 건너편 땅이 <b>오른쪽으로</b> 움직인다.</p>`}</section>
      ${VAR.tra === "ridge" ? rateCard("tra", 2, 16, 0.5, null, "해령이 벌어지는 빠르기") : rateCard("saf", 1, 6, 0.5, [["산안드레아스 단층 3.5", 3.5]], "두 판이 어긋나는 빠르기")}
      ${VAR.tra === "saf" ? `<section class="card"><h3>쌓였다가 한 번에 풀린다</h3><canvas id="graph" class="gr" width="560" height="330"></canvas><p style="font-size:12.5px">판은 일정하게 움직이지만(하늘색) 단층은 약 150년마다 한 번에 어긋난다(노란 계단). 두 선의 차이가 땅에 쌓인 변형이다. 지진의 간격을 150년으로 일정하게 두고 땅이 휘는 범위를 좁게 그린 것은 단순화이다. 실제 간격은 불규칙하고 땅은 수십 km에 걸쳐 휜다.</p></section>` : ""}
      ${stagesCard()}
      <section class="card"><h3>보존형 경계의 특징</h3><ul><li>지각이 <b>생성되지도 소멸하지도 않는다</b>.</li><li>지형: <b>변환 단층</b>. 대부분 해령과 해령 사이의 해저에 있다.</li><li><b>천발 지진</b>이 자주 일어난다. <b>화산 활동은 거의 없다</b>.</li>
      <li>산안드레아스 단층은 태평양판과 북아메리카판의 경계로, 길이 약 1300 km이다. 1906년 샌프란시스코 지진 때 최대 약 6 m 어긋났다.</li></ul></section>${CMP}${selCard}`,
    bind: () => { bindVar("tra"); bindRate(VAR.tra === "ridge" ? "tra" : "saf"); if (VAR.tra === "ridge") bindMode(); } },
  force: { name: "⑤ 판을 움직이는 힘과 열점", unit: "s", dur: 40, loop: true, get noGlow() { return VAR.force !== "hot"; }, get stages() { return VAR.force === "hot" ? ST_HOT : ST_FORCE; }, get cam() { return (VAR.force === "hot" ? CAM_HOT : CAM_FORCE)[0]; },
    build: () => (VAR.force === "hot" ? buildHot() : buildForce()), update: (t, dt) => (VAR.force === "hot" ? updHot(t, dt) : updForce(t, dt)),
    onStage: (i) => { camTo(...(VAR.force === "hot" ? CAM_HOT : CAM_FORCE)[i]); if (VAR.force !== "hot") { Object.assign(FC.on, FC_STAGE[i]); fcSync(); } },
    meter: () => ["흐른 시간", `${SIM.toFixed(1)}백만 년`], graph: () => (VAR.force === "hot" ? hotGraph() : forceGraph()),
    panel: () => `<section class="card"><h2>판을 움직이는 힘과 열점</h2>${varCard("force", [["force", "판을 움직이는 힘"], ["hot", "열점 (하와이)"]])}
      ${VAR.force === "hot" ? `<p>하와이는 판의 경계가 아니라 <b>판 내부</b>에 있는 화산이다. 제자리에 있는 <b>플룸</b> 위를 태평양판이 지나가며 화산섬이 줄지어 만들어진다. 가로 1칸은 약 50 km이고 깊이는 줄여 그렸다.</p>${lg([[COL.lm, "암석권(판)"], ["#ffd65a", "플룸"], ["#4b4340", "화산체"], [COL.mag, "마그마"]])}`
        : `<p>해령에서 해구까지 이어진 <b>하나의 해양판</b>을 자른 단면이다. 판을 움직이는 세 가지 힘을 화살표로 나누어 그렸다. 화살표의 굵기는 힘의 크기 순서만 나타낸다.</p>
        <div class="opts"><span class="lab">힘 켜고 끄기</span><button type="button" data-fc="push">① 해령에서 밀어내는 힘</button><button type="button" data-fc="pull">② 섭입하는 판이 잡아당기는 힘</button><button type="button" data-fc="conv">③ 맨틀 대류</button></div>
        ${lg([["#ffa53a", "밀어내는 힘"], ["#5fd2ff", "잡아당기는 힘"], ["#ffe89a", "맨틀 대류"], ["rgb(168,107,56)", "젊고 뜨거운 판"], ["rgb(69,92,107)", "오래되고 차가운 판"]])}`}</section>
      ${VAR.force === "hot" ? rateCard("hot", 4, 12, 0.2, [["태평양판 약 8.6", 8.6]], "판이 움직이는 빠르기") : rateCard("force", 2, 12, 0.5, null)}
      ${VAR.force === "hot" ? `<section class="card"><h3>섬의 나이와 거리로 판의 속도 구하기</h3><canvas id="graph" class="gr" width="560" height="340"></canvas><p style="font-size:12.5px">노란 점은 하와이 열도의 실제 섬(나이와 거리는 어림값)이고, 하늘색 직선은 위에서 고른 빠르기이다. 직선이 점들을 지나도록 빠르기를 맞춰 보자. 기울기 = 거리 ÷ 나이 = 판의 속도.</p></section>
        <section class="card"><h3>꺾인 해산열 (위에서 본 개략도)</h3><canvas id="graph2" class="gr" width="560" height="290"></canvas><p style="font-size:12.5px">하와이 해산열은 북서쪽으로 뻗다가 약 4700만 년 전의 자리에서 북쪽으로 꺾여 <b>엠퍼러 해산열</b>로 이어진다. 그 무렵 태평양판의 이동 방향이 바뀌었기 때문으로 설명한다(열점 자체도 움직였다는 연구가 있다).</p></section>`
        : `<section class="card"><h3>섭입대가 긴 판이 빠르다</h3><canvas id="graph" class="gr" width="560" height="340"></canvas><p style="font-size:12.5px">판마다 둘레 가운데 섭입대가 차지하는 비율과 판의 속도를 그렸다. 섭입대가 긴 판(하늘색)은 빠르고, 거의 없는 판(주황)은 느리다. 잡아당기는 힘이 가장 크다는 근거이다. Forsyth와 Uyeda(1975)가 보인 경향을 나타낸 <b>어림값</b>이다.</p></section>`}
      ${stagesCard()}
      ${VAR.force === "hot" ? `<section class="card"><h3>열점의 특징</h3><ul><li>판의 경계가 아니라 <b>판 내부</b>의 화산 활동이다.</li><li>플룸은 거의 제자리에 있으므로 화산섬의 줄은 <b>판이 움직인 자취</b>이다.</li><li>열점에서 멀수록 섬이 <b>오래되고 낮다</b>.</li><li>하와이 말고도 옐로스톤(대륙 내부), 아이슬란드(해령과 겹친 열점) 등이 있다.</li></ul></section>`
        : `<section class="card"><h3>세 가지 힘</h3><table class="cmp"><tr><th>힘</th><th>생기는 곳</th><th>원인</th></tr><tr><td>해령에서 밀어내는 힘</td><td>해령</td><td>높은 해령에서 판이 중력으로 미끄러져 내려감</td></tr><tr><td>섭입하는 판이 잡아당기는 힘</td><td>해구·섭입대</td><td>식어서 밀도가 커진 판이 가라앉음 (<b>가장 큼</b>)</td></tr><tr><td>맨틀 대류</td><td>판의 밑면</td><td>연약권의 흐름이 판을 끎</td></tr></table></section>`}${selCard}`,
    bind: () => { bindVar("force"); bindRate(VAR.force === "hot" ? "hot" : "force"); if (VAR.force !== "hot") { fcSync(); $("panel").querySelectorAll("[data-fc]").forEach((b) => (b.onclick = () => { FC.on[b.dataset.fc] = !FC.on[b.dataset.fc]; fcSync(); })); } } },
};
{ const h = location.hash.slice(1), v = QS.get("v"); if (v && VAR[h] !== undefined) VAR[h] = v; }
