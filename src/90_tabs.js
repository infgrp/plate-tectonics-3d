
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
const scaleNote = `<p style="font-size:12.5px">가로 1칸은 약 100 km이다. 지표의 높낮이는 알아보기 쉽게 수십 배 과장했다. 색과 모양은 실제 단면을 단순화한 모형이다.</p>`;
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
      ${lg([[COL.oc, "해양 지각"], [COL.cc, "대륙 지각"], [COL.lm, "암석권의 맨틀"], [COL.as1, "연약권"], [COL.mag, "마그마"]])}${scaleNote}</section>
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
      ${lg([[COL.oc, "해양 지각"], [COL.cc, "대륙 지각"], [COL.lm, "암석권의 맨틀"], [COL.as1, "연약권"], [COL.mag, "마그마"], ["#7fd4ff", "빠져나온 물"]])}${EQLG}${scaleNote}</section>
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
