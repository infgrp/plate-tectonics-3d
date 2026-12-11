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
