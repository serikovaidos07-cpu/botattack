// Generates index.html and compositions/*.html. Run: node build/gen.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { VO } from "./words.js";

const W = 1080, H = 1920, LEAD = 0.3, GAP = 0.8;
const GSAP = `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>`;

// Voice start times (global); scene hosts begin LEAD before their voice.
const voStart = [];
let t = LEAD;
for (const v of VO) { voStart.push(+t.toFixed(2)); t += v.dur + GAP; }
const hostStart = voStart.map((s) => +(s - LEAD).toFixed(2));
const TOTAL = +(voStart[6] + VO[6].dur + 1.3).toFixed(2);
const hostDur = hostStart.map((s, i) => +((i < 6 ? hostStart[i + 1] : TOTAL) - s).toFixed(2));

const FONTS = `
@font-face{font-family:"Inter Display";src:url("assets/fonts/InterDisplay-Black.otf");font-weight:900}
@font-face{font-family:"InterK";src:url("assets/fonts/Inter-Bold.otf");font-weight:700}
@font-face{font-family:"InterK";src:url("assets/fonts/Inter-Medium.otf");font-weight:500}`;

const BASE = `
#root{position:absolute;inset:0;font-family:"InterK",sans-serif;color:var(--ink)}
.col{position:absolute;left:120px;width:760px;top:300px;height:760px}
.panel{position:absolute;inset:0}
.kick{font:700 30px "InterK";letter-spacing:.14em;color:var(--amber);text-transform:uppercase}
.kick.red{color:var(--red)} .kick.green{color:var(--green)}
.h{font:900 92px/1.0 "Inter Display";letter-spacing:-.02em;text-transform:uppercase;margin-top:18px}
.h.xl{font-size:124px}
.p{font:500 44px/1.2 "InterK";color:var(--muted);margin-top:28px}
svg circle,svg rect{transform-box:fill-box;transform-origin:center}
.amber{color:var(--amber)} .red{color:var(--red)} .green{color:var(--green)}
.row{display:flex;align-items:center;gap:26px;margin-top:30px}
.ico{flex:none;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 38px "Inter Display";color:#0d0c0a}
.ico.x{background:var(--red)} .ico.v{background:var(--green)} .ico.n{background:var(--amber)}
.rt{font:700 42px/1.15 "InterK"}
.chips{display:flex;flex-wrap:wrap;gap:18px;margin-top:40px}
.chip{padding:18px 30px;border-radius:999px;border:3px solid var(--amber);font:700 40px "InterK"}
.chip.g{border-color:var(--green)}
.big{font:900 200px/0.9 "Inter Display";letter-spacing:-.03em}
.card{border-radius:28px;padding:30px 34px;margin-top:26px;background:rgba(255,255,255,.05);border:2px solid rgba(255,255,255,.1)}
`;

const VARS = `:root{--ink:#f4efe6;--muted:#a59c8d;--amber:#f2a93b;--red:#ef4b3f;--green:#6cc57a;--bg:#0d0c0a}`;

// Generic animation driver: reads data-* attributes (times are voice-local; +LEAD).
const DRIVER = (id) => `
const tl = gsap.timeline({ paused: true });
const L = ${LEAD}, R = document.querySelector('[data-composition-id="${id}"]');
R.querySelectorAll("[data-at]").forEach(el => {
  const at = +el.dataset.at + L;
  tl.fromTo(el, { opacity: 0, y: 46, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }, at);
});
R.querySelectorAll("[data-pop]").forEach(el => {
  const at = +el.dataset.pop + L;
  tl.fromTo(el, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at);
});
R.querySelectorAll("[data-out]").forEach(el => {
  const at = +el.dataset.out + L;
  tl.to(el, { opacity: 0, y: -40, filter: "blur(8px)", duration: 0.35, ease: "power2.in" }, at - 0.35);
  tl.set(el, { visibility: "hidden" }, at);
});
R.querySelectorAll("[data-draw]").forEach(el => {
  const at = +el.dataset.draw + L, len = el.getTotalLength();
  tl.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: +(el.dataset.len || 1.2), ease: "power2.inOut" }, at);
});
R.querySelectorAll("[data-shrink]").forEach(el => {
  const [a, d] = el.dataset.shrink.split(",").map(Number);
  tl.fromTo(el, { scaleX: 1 }, { scaleX: 0.08, duration: d, ease: "power1.in" }, a + L);
});
tl.to({}, { duration: ${0} }, 0);
window.__timelines["${id}"] = tl;`;

const x = '<div class="ico x">✕</div>', v = '<div class="ico v">✓</div>';
const n = (k) => `<div class="ico n">${k}</div>`;

const SCENES = [
  // 1 — hook
  `<div class="col">
    <div class="panel" data-out="0.9"><div class="kick">Егер...</div><div class="h xl">Әлемде<br><span class="red">аштық</span><br>басталса?</div></div>
    <div class="panel" data-out="7.25">
      <svg data-at="1.44" width="760" height="420" viewBox="0 0 760 420" style="margin-top:10px">
        ${[0, 1, 2].map((i) => `<rect x="20" y="${30 + i * 130}" width="720" height="110" rx="8" fill="none" stroke="#3a352d" stroke-width="4"/><line x1="10" y1="${140 + i * 130}" x2="750" y2="${140 + i * 130}" stroke="#a59c8d" stroke-width="8" stroke-linecap="round"/>`).join("")}
      </svg>
      <div class="h" data-at="3.4">Сөрелер <span class="amber">бос.</span></div>
      <div style="display:flex;gap:30px;margin-top:30px">
        <div class="rt red" data-pop="4.4">НАН ЖОҚ</div><div class="rt red" data-pop="5.44">ҰН ЖОҚ</div><div class="rt red" data-pop="6.32">СУ ЖОҚ</div>
      </div>
    </div>
    <div class="panel">
      <div class="kick" data-at="7.35">Ойлап көріңіз</div>
      <div class="h xl" data-at="7.6">Әлемде<br><span class="red">аштық</span><br>басталса...</div>
      <div class="p" data-at="9.88" style="color:var(--ink)">сіз не істер едіңіз?</div>
      <div class="p amber" data-at="11.35">↓ Соңына дейін қараңыз — бұл өміріңізді сақтауы мүмкін</div>
    </div>
  </div>`,
  // 2 — signs
  `<div class="col">
    <div class="panel" data-out="8.9">
      <div class="kick" data-at="0.07">01 · Белгілер</div>
      <div class="h" data-at="0.2" style="font-size:76px">Аштық бір күнде басталмайды</div>
      <div class="row" data-at="1.49">${n(1)}<div class="rt">Бағалар күрт өседі</div>
        <svg width="150" height="70" viewBox="0 0 150 70"><path data-draw="1.6" data-len="1" d="M5 62 L45 52 L80 40 L110 22 L145 6" fill="none" stroke="#ef4b3f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="row" data-at="3.08">${n(2)}<div class="rt">Жеткізу тоқтайды</div></div>
      <div class="row" data-at="4.66">${n(3)}<div class="rt">Дүкендерде ұзын кезек</div></div>
      <div class="row" data-at="6.5">${n(4)}<div class="rt red">Адамдар дүрбелеңге түседі</div></div>
    </div>
    <div class="panel" style="top:120px">
      <div class="p" data-at="8.95" style="color:var(--ink)">Белгілерді байқасаңыз —</div>
      <div class="h xl amber" data-at="9.79">Уақыт бар.</div>
      <div class="h" data-at="10.44">Бірақ көп емес.</div>
      <div data-at="10.44" style="margin-top:40px;height:22px;border-radius:11px;background:#2a2620;overflow:hidden">
        <div data-shrink="10.5,0.9" style="height:100%;background:var(--red);transform-origin:left center"></div></div>
    </div>
  </div>`,
  // 3 — what to do
  `<div class="col">
    <div class="kick green" data-at="0">02 · Не істеу керек</div>
    <div class="panel" style="top:70px" data-out="3.9">
      <div style="display:flex;align-items:flex-end;gap:30px" data-at="0.1"><div class="big green">1</div><div class="h" style="margin-bottom:14px">Сабыр<br>сақтау</div></div>
      <div class="p" data-at="1.89">Үрейленген адам қате шешім қабылдайды.</div>
    </div>
    <div class="panel" style="top:70px" data-out="12.42">
      <div style="display:flex;align-items:flex-end;gap:30px" data-at="3.96"><div class="big green">2</div><div class="h" style="margin-bottom:14px">Су</div></div>
      <div style="display:flex;gap:24px;margin-top:20px">
        <div class="card" style="flex:1" data-at="5.74"><div class="kick">Тамақсыз</div><div class="h">3 апта</div></div>
        <div class="card" style="flex:1;border-color:var(--red)" data-at="7.72"><div class="kick red">Сусыз</div><div class="h red">3 күн</div></div>
      </div>
      <div class="card" data-at="9.8" style="display:flex;align-items:center;gap:28px"><div class="h amber" style="margin:0">3 л</div><div class="rt">әр адамға<br>күніне</div></div>
    </div>
    <div class="panel" style="top:70px" data-out="22.37">
      <div style="display:flex;align-items:flex-end;gap:30px" data-at="12.48"><div class="big green">3</div><div class="h" style="margin-bottom:14px;font-size:72px">Ұзақ<br>сақталатын азық</div></div>
      <div class="chips">${[["күріш", 14.6], ["жарма", 15.18], ["бұршақ", 15.72], ["жасымық", 16.36], ["макарон", 17.08], ["консерві", 17.66], ["тұз", 18.44], ["бал", 18.86], ["өсімдік майы", 19.36]].map(([w, a]) => `<div class="chip" data-pop="${a}">${w}</div>`).join("")}</div>
      <div class="rt green" data-at="20.52" style="margin-top:36px;font-size:50px">Кемінде 1 айлық қор</div>
    </div>
    <div class="panel" style="top:70px">
      <div style="display:flex;align-items:flex-end;gap:30px" data-at="22.4"><div class="big green">4</div><div class="h" style="margin-bottom:14px">Қажетті<br>заттар</div></div>
      <div class="chips">${[["дәрі-дәрмек", 23.16], ["қолма-қол ақша", 24], ["фонарь", 24.8], ["от жағатын құрал", 25.84]].map(([w, a]) => `<div class="chip g" data-pop="${a}">${w}</div>`).join("")}</div>
    </div>
  </div>`,
  // 4 — what not to do
  `<div class="col">
    <div class="kick red" data-at="0.14">03 · Не істемеу керек</div>
    <div class="h red" data-pop="1.48" style="font-size:84px">Болмайды!</div>
    ${[["Қорыңызбен ешкімге мақтанбаңыз", 2.4], ["Тобыр мен төбелеске бармаңыз", 4.52], ["Белгісіз саңырауқұлақ пен жабайы өсімдікті жемеңіз", 7.0], ["Шикі суды ішпеңіз — қайнатыңыз", 11.8], ["Қорды бірінші аптада жеп қоймаңыз", 15.24]].map(([w, a]) => `<div class="row" data-at="${a}">${x}<div class="rt">${w}</div></div>`).join("")}
  </div>`,
  // 5 — where
  `<div class="col">
    <div class="kick" data-at="0">04 · Қайда бару керек</div>
    <div class="panel" style="top:60px" data-out="14.42">
      <div class="card" style="border-color:var(--red)" data-at="1.4">
        <div style="display:flex;justify-content:space-between;align-items:flex-end">
          <div><div class="kick red">Қауіпті</div><div class="h" style="font-size:64px">Үлкен қалалар</div></div>
          <svg width="190" height="120" viewBox="0 0 190 120">${[[0, 60], [30, 100], [62, 40], [92, 115], [128, 70], [158, 90]].map(([bx, bh]) => `<rect x="${bx}" y="${120 - bh}" width="26" height="${bh}" fill="#ef4b3f" opacity=".85"/>`).join("")}</svg>
        </div>
        <div class="p" data-at="4.69" style="margin-top:14px;font-size:38px">Тамақ бірінші болып таусылады</div>
      </div>
      <div class="card" style="border-color:var(--green)" data-at="6.96">
        <div style="display:flex;justify-content:space-between;align-items:flex-end">
          <div><div class="kick green">Қауіпсіз</div><div class="h" style="font-size:64px">Ауыл</div></div>
          <svg width="190" height="120" viewBox="0 0 190 120"><path d="M20 70 L60 35 L100 70 Z" fill="#6cc57a"/><rect x="30" y="70" width="60" height="40" fill="#6cc57a"/><path d="M110 110 Q140 95 185 110" stroke="#4fa3e0" stroke-width="7" fill="none"/>${[0, 1, 2, 3].map((i) => `<line x1="${120 + i * 16}" y1="88" x2="${120 + i * 16}" y2="62" stroke="#f2a93b" stroke-width="5"/>`).join("")}</svg>
        </div>
        <div class="p" style="margin-top:14px;font-size:38px" data-at="7.97">Су көзі · егістік · мал</div>
      </div>
      <div class="rt amber" data-at="10.88" style="margin-top:30px">→ Ауылдағы туыстармен алдын ала келісіңіз</div>
    </div>
    <div class="panel" style="top:60px">
      <div class="h red" data-at="14.48" style="font-size:72px">Аулақ болыңыз</div>
      ${[["Қақтығыс аймақтары", 14.6], ["Бейтаныс лагерьлер", 15.64], ["Сенімсіз адамдар", 17.0]].map(([w, a]) => `<div class="row" data-at="${a}">${x}<div class="rt">${w}</div></div>`).join("")}
      <div class="h green" data-at="19.32" style="font-size:60px;margin-top:50px">Қадағалаңыз</div>
      ${[["Ресми көмек пункттері", 19.5], ["Қызыл Жарты Ай хабарламалары", 20.8]].map(([w, a]) => `<div class="row" data-at="${a}">${v}<div class="rt">${w}</div></div>`).join("")}
    </div>
  </div>`,
  // 6 — long term
  `<div class="col">
    <div class="kick green" data-at="0">05 · Ұзақ мерзім</div>
    <div class="panel" style="top:60px" data-out="9.0">
      <div class="h" data-at="1.15" style="font-size:72px">Жеңетін — <span class="green">өнім өсіре</span> алатын адам</div>
      <div class="chips">${[["картоп", 3.0, "#c9a56a"], ["пияз", 3.44, "#d98a5b"], ["сәбіз", 3.84, "#f08a2c"], ["бұршақ", 4.16, "#7fbf5a"]].map(([w, a, c]) => `<div class="chip g" data-pop="${a}" style="display:flex;align-items:center;gap:14px"><span style="width:22px;height:22px;border-radius:50%;background:${c}"></span>${w}</div>`).join("")}</div>
      <div class="card" data-at="6.43"><div class="rt">Тауық <span class="amber">→ жұмыртқа</span></div></div>
      <div class="card" data-at="6.88"><div class="rt">Ешкі <span class="amber">→ сүт</span></div></div>
    </div>
    <div class="panel" style="top:60px">
      <div class="h xl" data-at="9.8">Жалғыз<br><span class="amber">қалмаңыз</span></div>
      <svg width="760" height="260" viewBox="0 0 760 260" style="margin-top:20px">
        ${[[80, 130, 300, 60], [300, 60, 520, 150], [520, 150, 680, 70], [80, 130, 260, 220], [260, 220, 520, 150], [300, 60, 260, 220]].map(([a, b, c, d], i) => `<path data-draw="${(10.7 + i * 0.18).toFixed(2)}" data-len="0.5" d="M${a} ${b} L${c} ${d}" stroke="#f2a93b" stroke-width="4" opacity=".7"/>`).join("")}
        ${[[80, 130], [300, 60], [520, 150], [680, 70], [260, 220]].map(([cx, cy], i) => `<circle data-pop="${(10.68 + i * 0.15).toFixed(2)}" cx="${cx}" cy="${cy}" r="26" fill="#f4efe6"/>`).join("")}
      </svg>
      <div class="p" data-at="12.44" style="color:var(--ink)">Аман қалғандар — бір-біріне көмектескендер.</div>
    </div>
  </div>`,
  // 7 — close
  `<div class="col">
    <div class="kick" data-at="0.07">06 · Қорытынды</div>
    <div class="h xl" data-at="2.19" style="margin-top:40px;font-size:96px">Дайын адам<br><span class="amber">қорықпайды.</span></div>
    <div class="rt" data-at="3.78" style="margin-top:50px;font-size:52px">Бүгін-ақ шағын қор жасаңыз.</div>
    <div class="row" data-at="5.56"><div class="ico n">↗</div><div class="rt amber" style="font-size:52px">Жақындарыңызбен бөлісіңіз</div></div>
  </div>`,
];

const scenePage = (id, body) => `<!doctype html>
<html><head>${GSAP}</head><body>
<template>
  <style>${FONTS}${VARS}${BASE.replaceAll("#root", `#${id}-root`)}</style>
  <div id="${id}-root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
    ${body}
  </div>
  <script>${DRIVER(id)}</script>
</template>
</body></html>`;

mkdirSync("compositions", { recursive: true });
SCENES.forEach((b, i) => writeFileSync(`compositions/s${i + 1}.html`, scenePage(`s${i + 1}`, b)));

// Captions: groups of up to 4 words, broken at punctuation.
const groups = [];
VO.forEach((vo, i) => {
  let cur = [];
  const flush = () => { if (cur.length) groups.push(cur); cur = []; };
  for (const w of vo.words) {
    if (w.text === "—") { flush(); continue; }
    cur.push({ text: w.text.replace(/\.\.\.$/, "…"), start: +(w.start + voStart[i]).toFixed(3), end: +(w.end + voStart[i]).toFixed(3) });
    if (/[.,?!:…]$/.test(w.text) || cur.length >= 4) flush();
  }
  flush();
});
let wid = 0;
const capHtml = groups.map((g, gi) => `<div class="cg" id="cg${gi}" data-s="${g[0].start}" data-e="${g.at(-1).end}">${g.map((w) => `<span class="cw" id="cw${wid++}" data-s="${w.start}" data-e="${w.end}">${w.text}</span>`).join(" ")}</div>`).join("\n");
writeFileSync("compositions/captions.html", `<!doctype html>
<html><head>${GSAP}</head><body>
<template>
  <style>${FONTS}${VARS}
  #cap-root{position:absolute;inset:0}
  .cg{position:absolute;left:120px;width:660px;top:1090px;height:150px;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;column-gap:16px;text-align:center;font:700 46px/1.15 "InterK";color:#f4efe6;opacity:0;overflow:visible;text-shadow:0 4px 18px rgba(0,0,0,.8)}
  .cw{display:inline-block}
  </style>
  <div id="cap-root" data-composition-id="captions" data-width="${W}" data-height="${H}">
${capHtml}
  </div>
  <script>
  const tl = gsap.timeline({ paused: true });
  const gs = [...document.querySelectorAll("#cap-root .cg")];
  gs.forEach((g, i) => {
    const s = +g.dataset.s, nxt = gs[i + 1] ? +gs[i + 1].dataset.s : s + 99;
    const e = Math.min(+g.dataset.e + 0.25, nxt);
    tl.fromTo(g, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, Math.max(0.1, s));
    tl.to(g, { opacity: 0, duration: 0.1, ease: "power2.in" }, e - 0.1);
    tl.set(g, { opacity: 0, visibility: "hidden" }, e);
    g.querySelectorAll(".cw").forEach(w => {
      tl.to(w, { color: "#f2a93b", duration: 0.06 }, +w.dataset.s);
      tl.to(w, { color: "#f4efe6", duration: 0.1 }, +w.dataset.e);
    });
  });
  window.__timelines["captions"] = tl;
  </script>
</template>
</body></html>`);

// Root
const hosts = SCENES.map((_, i) => `      <div id="s${i + 1}" class="clip" data-composition-id="s${i + 1}" data-composition-src="compositions/s${i + 1}.html" data-start="${hostStart[i]}" data-duration="${hostDur[i]}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`).join("\n");
const vos = VO.map((v, i) => `      <audio id="vo${i + 1}" class="clip" src="assets/vo/vo${i + 1}.mp3" data-start="${voStart[i]}" data-duration="${v.dur}" data-track-index="3" data-volume="1"></audio>`).join("\n");
const sfx = hostStart.slice(1).map((s, i) => `      <audio id="wh${i + 1}" class="clip" src="assets/sfx/whoosh${(i % 2) + 1}.mp3" data-start="${Math.max(0, s - 0.15).toFixed(2)}" data-duration="1" data-track-index="4" data-volume="0.35"></audio>`).join("\n");

writeFileSync("index.html", `<!doctype html>
<html lang="kk">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    ${GSAP}
    <style>
      ${VARS}
      *{margin:0;padding:0;box-sizing:border-box}
      html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--bg)}
      #root{position:relative;width:100%;height:100%;overflow:hidden}
      #bg{position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 35%,#1c1914 0%,#0d0c0a 60%,#060505 100%)}
      #glow{position:absolute;left:-200px;top:300px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(242,169,59,.16),rgba(242,169,59,0) 65%)}
      #glow2{position:absolute;right:-300px;top:900px;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,rgba(239,75,63,.10),rgba(239,75,63,0) 65%)}
      #prog{position:absolute;left:0;top:0;height:8px;width:100%;background:var(--amber);transform-origin:left center;opacity:.85}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      <div id="bg"></div><div id="glow"></div><div id="glow2"></div><div id="prog"></div>
${hosts}
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="2" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>
${vos}
${sfx}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#glow", { x: 0, y: 0 }, { x: 420, y: 260, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
      tl.fromTo("#glow2", { x: 0, y: 0 }, { x: -380, y: -420, duration: ${TOTAL}, ease: "sine.inOut" }, 0);
      tl.fromTo("#prog", { scaleX: 0 }, { scaleX: 1, duration: ${TOTAL}, ease: "none" }, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>`);
console.log({ voStart, hostStart, hostDur, TOTAL, groups: groups.length });
