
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
