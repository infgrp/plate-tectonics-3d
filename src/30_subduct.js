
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
