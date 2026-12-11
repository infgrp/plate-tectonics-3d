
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
