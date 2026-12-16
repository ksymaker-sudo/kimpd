const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const work = (id) => WORKS.find((w) => w.id === id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const time = (s) => (s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60 ? (s % 60) + "초" : ""}`.trim() : `${s}초`);

/* 영상 열기 */
const dlg = $("player"), vid = $("pVideo"); let now = null, list = WORKS;
function show(id) {
  const w = work(id); now = id;
  vid.poster = `media/${id}.jpg`; vid.src = `media/${id}.mp4`;
  $("pTitle").textContent = w.title; $("pMeta").textContent = `${KINDS[w.kind]}, ${time(w.sec)}`; $("pDesc").textContent = w.desc;
  dlg.querySelector(".pl").classList.toggle("wide", w.wide);
  if (!dlg.open) dlg.showModal();
  stage.pause(); vid.play().catch(() => {});
}
const step = (d) => { const i = list.findIndex((w) => w.id === now); show(list[(i + d + list.length) % list.length].id); };
$("pPrev").onclick = () => step(-1); $("pNext").onclick = () => step(1); $("pClose").onclick = () => dlg.close();
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", () => { vid.pause(); vid.removeAttribute("src"); vid.load(); if (!calm) stage.play().catch(() => {}); });
const playBtn = (id, eager) => { const w = work(id), b = el("button", { type: "button", className: "play" }, el("img", { src: `media/${id}.jpg`, alt: "", loading: eager ? "eager" : "lazy", width: w.wide ? 1280 : 540, height: w.wide ? 720 : 960 })); b.setAttribute("aria-label", `${w.title} 재생`); b.onclick = () => show(id); return b; };

/* 첫 화면 */
const stage = $("stage"), line = $("line"); let cur = -1, timer;
function pick(i, auto) {
  cur = i; const [id, text] = LINES[i];
  line.classList.remove("on"); line.textContent = text; void line.offsetWidth; line.classList.add("on");
  stage.poster = `media/${id}.jpg`; stage.src = `media/${id}_loop.mp4`; stage.setAttribute("aria-label", work(id).title + " 장면");
  if (!calm) stage.play().catch(() => {});
  [...$("picker").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  clearTimeout(timer); if (auto && !calm) timer = setTimeout(() => (dlg.open || document.hidden ? pick(cur, true) : pick((cur + 1) % LINES.length, true)), 6000);
}
LINES.forEach(([id, text], i) => { const b = el("button", { type: "button" }); b.style.backgroundImage = `url(media/${id}.jpg)`; b.setAttribute("aria-label", text); b.onclick = () => pick(i, false); $("picker").append(b); });
$("stageBtn").onclick = () => { list = WORKS; show(LINES[cur][0]); };
pick(0, true);

/* 대표작 */
CASES.forEach((c) => { const w = work(c.id);
  $("caseList").append(el("article", { className: "case" }, playBtn(c.id),
    el("div", {}, el("h3", { textContent: c.head }), el("p", { className: "kind", textContent: c.kind }), el("p", { className: "source" }, el("mark", { textContent: c.src })),
      el("dl", {}, ...[...c.rows, ["영상", `${w.title}, ${time(w.sec)}`]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v })))), ...(c.cuts ? [el("div", { className: "cutrow" }, ...c.cuts.map((f, i) => { const b = el("button", { type: "button", className: "shot" }, el("img", { src: `img/${f}.jpg`, alt: `${w.title} 장면 ${i + 1}`, loading: "lazy", width: 540, height: 960 })); b.dataset.full = `img/${f}.jpg`; return b; }))] : [])))); });

/* 전체 영상 */
const cards = WORKS.map((w) => { const a = el("article", { className: "card" + (w.wide ? " wide" : "") }, playBtn(w.id), el("h3", { textContent: w.title }), el("p", { className: "meta", textContent: time(w.sec) })); a.dataset.kind = w.kind; return a; });
$("grid").append(...cards);
const filters = [["all", "전체"], ...Object.entries(KINDS)].map(([k, t]) => { const n = k === "all" ? WORKS.length : WORKS.filter((w) => w.kind === k).length, b = el("button", { type: "button", textContent: `${t} ${n}` }); b.setAttribute("aria-pressed", k === "all");
  b.onclick = () => { list = k === "all" ? WORKS : WORKS.filter((w) => w.kind === k); cards.forEach((c) => (c.hidden = k !== "all" && c.dataset.kind !== k)); filters.forEach((f) => f.setAttribute("aria-pressed", f === b)); }; return b; });
$("filter").append(...filters);

/* 단계마다 쓰는 AI */
STACK.forEach(([k, t, v]) => $("stack").append(el("div", {}, el("dt", { textContent: k }), el("dd", {}, el("b", { textContent: t }), v))));

/* 그림 크게 보기 */
const zoom = $("zoom");
document.querySelectorAll("[data-full]").forEach((b) => { const im = b.querySelector("img"); b.setAttribute("aria-label", `${im.alt}, 크게 보기`); b.onclick = () => { $("zImg").src = b.dataset.full; $("zImg").alt = im.alt; $("zImg").classList.toggle("tall", im.naturalHeight > im.naturalWidth); zoom.showModal(); }; });
$("zClose").onclick = () => zoom.close(); zoom.addEventListener("click", (e) => { if (e.target !== $("zImg")) zoom.close(); });
document.querySelectorAll("[data-play]").forEach((b) => (b.onclick = () => { list = WORKS; show(b.dataset.play); }));

/* AI 순환: 한 바퀴 돌며 다음 도구로 넘어간다 */
const AI = [
  ["claude", "svg", "Claude", "기획과 개발", "기획과 대본을 잡고, 사이트와 편집 작업을 코드로 만듭니다.", [0, 3, 4, 5, 6]],
  ["gpt", "svg", "GPT", "이미지와 앱", "인물과 장소의 기준 이미지를 만들고, Codex로 앱을 개발합니다.", [2, 5]],
  ["gemini", "svg", "Gemini", "자료와 시안", "자료를 찾아 정리하고, 배경과 제품 시안을 빠르게 뽑습니다.", [0, 2]],
  ["newtake", "svg", "뉴테이크 AI", "장면 설계", "인물, 장소, 목소리를 장면에 연결해 드라마 컷을 만듭니다.", [1]],
  ["higgsfield", "png", "힉스필드", "영상 생성", "카메라 움직임이 필요한 광고와 영상 컷을 만듭니다.", [1, 2]],
  ["suno", "png", "Suno AI", "음악", "뮤직비디오 노래와 배경음악을 만들어 편집으로 넘깁니다.", [1, 3]],
];
const USES = [["기획과 대본", "컷 대본, 방송 원고, 광고 문구"], ["영상 제작", "드라마, 정보 영상, 광고"], ["디자인", "방송 화면, 배너, 광고 소재"], ["편집", "자막, 모션그래픽, 합성"], ["사이트 개발", "포트폴리오, 자사몰 이벤트 페이지"], ["앱 개발", "자사몰 앱 화면, 라이브 운영 도우미"], ["보안 점검", "공개 전 개인정보와 코드 확인"]];
const ring = $("ring"), useEls = USES.map(([t, v]) => { const n = el("li", {}, el("b", { textContent: t }), el("span", { textContent: v })); $("uses").append(n); return n; });
const stops = AI.map(([id, ext, name], i) => { const r = (i / AI.length) * 2 * Math.PI - Math.PI / 2, b = el("button", { type: "button", className: "stop" }, el("img", { src: `img/ai/${id}.${ext}`, alt: "", width: 64, height: 64 }), el("span", { textContent: name })); b.style.left = 50 + 38 * Math.cos(r) + "%"; b.style.top = 50 + 38 * Math.sin(r) + "%"; if (i === 1 || i === 5) b.classList.add("up"); b.onclick = () => { held = true; $("hub").setAttribute("aria-live", "polite"); goAI(i); }; ring.append(b); return b; });
let ai = -1, held = false, seen = false;
function goAI(i) {
  const back = i === 0 && ai === AI.length - 1; ai = i; const [, , name, step, text, u] = AI[i];
  stops.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); useEls.forEach((n, k) => n.classList.toggle("on", u.includes(k)));
  $("hStep").textContent = step; $("hName").textContent = name; $("hDo").textContent = text;
  if (back) { $("run").style.strokeDashoffset = 0; setTimeout(() => { if (ai === 0) { $("run").classList.add("cut"); $("run").style.strokeDashoffset = 100; void $("run").getBoundingClientRect(); $("run").classList.remove("cut"); } }, 900); }
  else $("run").style.strokeDashoffset = 100 - (i / AI.length) * 100;
}
goAI(0);
if (!calm) { new IntersectionObserver((e) => (seen = e[0].isIntersecting), { threshold: 0.4 }).observe(ring); setInterval(() => { if (seen && !held && !document.hidden && !ring.matches(":hover")) goAI((ai + 1) % AI.length); }, 3200); }

/* 방송 달력: 칸 하나가 방송한 하루 */
const wall = $("wall"), NC = 20, NR = Math.ceil(DAYS.length / NC), WD = "일월화수목금토"; let di = DAYS.length - 4, dTimer = 0;
const dText = (d) => { const m = +d.slice(0, 2), n = +d.slice(2); return `${m}월 ${n}일 ${WD[new Date(2026, m - 1, n).getDay()]}요일`; };
const at = new Map(DAYS.map((d, i) => [d[0], i])), cells = [];
for (let m = 1; m <= 12; m++) {
  const row = el("div", { className: "mon" }, el("span", { className: "mon-n", textContent: `${m}월` })), cs = el("div", { className: "cells" });
  for (let n = 1; n <= new Date(2026, m, 0).getDate(); n++) {
    const k = String(m).padStart(2, "0") + String(n).padStart(2, "0"), i = at.get(k);
    if (i === undefined) { cs.append(el("i")); continue; }
    const b = el("button", { type: "button" }); b.setAttribute("aria-label", `${dText(k)} 방송 보기`);
    b.style.backgroundPosition = `${((i % NC) / (NC - 1)) * 100}% ${(Math.floor(i / NC) / (NR - 1)) * 100}%`;
    b.onclick = () => { stopYear(); goDay(i); }; cells[i] = b; cs.append(b);
  }
  row.append(cs); wall.append(row);
}
function goDay(i) {
  cells[di].classList.remove("on"); di = (i + DAYS.length) % DAYS.length; cells[di].classList.add("on");
  const [k, t] = DAYS[di]; $("dImg").src = `live/${k}.jpg`; $("dImg").alt = `${dText(k)} 방송 화면`;
  $("dDate").textContent = dText(k); $("dTime").textContent = t.map(([h, m]) => `${h} 시작, ${m}분`).join(" / ");
  new Image().src = `live/${DAYS[(di + 1) % DAYS.length][0]}.jpg`;
}
function stopYear() { clearInterval(dTimer); dTimer = 0; $("dPlay").textContent = "1년 이어 보기"; $("dPlay").setAttribute("aria-pressed", false); }
$("dPrev").onclick = () => { stopYear(); goDay(di - 1); }; $("dNext").onclick = () => { stopYear(); goDay(di + 1); };
$("dPlay").onclick = () => { if (dTimer) return stopYear(); if (di >= DAYS.length - 4) goDay(0); $("dPlay").textContent = "멈추기"; $("dPlay").setAttribute("aria-pressed", true); dTimer = setInterval(() => { if (di === DAYS.length - 1) stopYear(); else goDay(di + 1); }, 420); };
goDay(di);
