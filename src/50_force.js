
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
