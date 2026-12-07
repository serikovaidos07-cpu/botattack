// Generates index.html + compositions/*.html. Run from project root: node build/gen.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { fig, portrait, truck, crate, rng } from "./art.mjs";

const W = 1080, H = 1920, TOTAL = 120;
const GSAP = `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>`;
const SC = [[0, 10], [10, 12], [22, 13], [35, 13], [48, 14], [62, 13], [75, 13], [88, 14], [102, 18]];
// Narration segments: [srcStart, srcEnd, placeAt]
const SEG = [[0, 5.47, 0.6], [5.47, 15.53, 10.3], [15.53, 26.54, 22.3], [26.54, 38.52, 35.4], [38.52, 61.5, 48.3], [61.5, 63.53, 72.0], [63.53, 76.8, 75.3], [76.8, 81.46, 90.5], [81.46, 91.17, 103.0]];
const g = (t) => { const s = SEG.find(([a, b]) => t >= a - 0.01 && t <= b + 0.01); return +(s[2] + t - s[0]).toFixed(3); };

const FONTS = `@font-face{font-family:"Inter Display";src:url("assets/fonts/InterDisplay-Black.otf");font-weight:900}
@font-face{font-family:"InterK";src:url("assets/fonts/Inter-Bold.otf");font-weight:700}`;

// ---------- reusable backdrops ----------
const defs = `<defs>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e33"/><stop offset="1" stop-color="#0d0f12"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a14"/><stop offset=".6" stop-color="#0f1c2e"/><stop offset="1" stop-color="#1b2a3c"/></linearGradient>
<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5a8a"/><stop offset=".45" stop-color="#f2a65a"/><stop offset=".7" stop-color="#ffd59a"/><stop offset="1" stop-color="#f6e2b8"/></linearGradient>
<linearGradient id="dry" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a35a"/><stop offset=".5" stop-color="#e8c27e"/><stop offset="1" stop-color="#8a5f34"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d0"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
<radialGradient id="side" cx=".2" cy=".35" r=".9"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
</defs>`;

function aisle(full, seed = 1) {
  const r = rng(seed), cols = ["#e0442f", "#f2b632", "#3f8fd2", "#6cc57a", "#efe6d2", "#c24f8a", "#f08a24"];
  let prods = "";
  for (let row = 0; row < 5; row++) {
    let x = 160;
    while (x < 900) {
      const w = 34 + r() * 40, h = 60 + r() * 60;
      prods += `<rect x="${x.toFixed(0)}" y="${(470 + row * 160 + 140 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="4" fill="${cols[Math.floor(r() * cols.length)]}"/>`;
      x += w + 6;
    }
  }
  return `<rect width="1080" height="1920" fill="#14171b"/>
  <path d="M0 0 L140 330 L140 1300 L0 1920Z" fill="#1d2228"/><path d="M1080 0 L940 330 L940 1300 L1080 1920Z" fill="#1d2228"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${300 + i * 0}" y="${60 + i * 70}" width="480" height="14" rx="7" fill="#eaf4ff" opacity="${0.9 - i * 0.18}"/>`).join("")}
  <rect x="140" y="440" width="800" height="860" fill="#22272e"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="140" y="${610 + i * 160}" width="800" height="14" fill="#9aa3ad"/>`).join("")}
  <g class="prods" ${full ? "" : 'opacity="0"'}>${prods}</g>
  <path d="M140 1300 L940 1300 L1080 1920 L0 1920Z" fill="url(#floor)"/>
  <path d="M540 1300 L520 1920 M540 1300 L560 1920" stroke="#3a4048" stroke-width="3"/>`;
}

function city(seed = 3) {
  const r = rng(seed); let b = "", win = "";
  for (let layer = 0; layer < 3; layer++) {
    let x = -40;
    while (x < 1100) {
      const w = 90 + r() * 120, h = 500 + r() * 700 - layer * 160, y = 1500 - layer * 120 - h;
      const c = ["#0c1420", "#111b2a", "#18253a"][layer];
      b += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 600).toFixed(0)}" fill="${c}"/>`;
      if (layer > 0) for (let wy = y + 30; wy < 1600; wy += 46) for (let wx = x + 14; wx < x + w - 20; wx += 30) if (r() > 0.45) win += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="14" height="22" fill="#ffd27a" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
      x += w + 8;
    }
  }
  return `<rect width="1080" height="1920" fill="url(#night)"/>${b}<g class="wins">${win}</g>`;
}

// ---------- scenes: each is a list of shots ----------
// Shot: { d, cam: [s0,x0,y0,s1,x1,y1], origin, body, js } ; times inside a shot are scene-local.
const KW = (t, text, cls = "") => `<div class="kw ${cls}" data-at="${t}">${text}</div>`;

const scenes = [];

// S1 — hook
scenes.push({ grade: "cold", kw: KW(5.6, "АЗЫҚ<br><span class='red'>ТАУСЫЛСА?</span>"), shots: [
  { d: 4.4, cam: [1, 0, 0, 1.9, 0, -330], ease: "power2.in", origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}${aisle(true)}
      ${fig("vol", 230, 1480, 0.85, { skin: "#a87a5c", attr: 'opacity=".55"' })}${fig("vol", 880, 1520, 0.9, { attr: 'opacity=".5"' })}
      ${fig("man", 540, 1560, 1.05, { expr: "calm", attr: 'id="s1-man"' })}</svg>
      <div class="title" data-out="2.6"><span>WHAT IF THE ENTIRE WORLD</span><br><span class="red">RAN OUT OF FOOD?</span></div>`,
    js: `tl.to("#s1-sh0 .prods rect", { opacity: 0, y: "+=30", duration: 0.25, stagger: { each: 0.006, from: "edges" } }, 1.6);` },
  { d: 5.6, cam: [1.25, 0, 60, 1.05, 0, 0], ease: "power3.out", origin: "540px 900px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#0c0e12"/>
      <rect x="0" y="0" width="1080" height="1920" fill="#1d2228" opacity=".6"/>
      ${portrait("man", 540, 900, 250, "shock")}<rect width="1080" height="1920" fill="url(#side)"/></svg>` },
]});

// S2 — first signs
scenes.push({ grade: "cold", kw: KW(0.8, "БОС<br><span class='red'>СӨРЕЛЕР</span>"), shots: [
  { d: 4.2, cam: [1.05, 40, 0, 1.15, -40, -40], origin: "540px 1200px",
    body: `<svg viewBox="0 0 1080 1920">${defs}${aisle(false)}
      <g data-move="0,4.2,90,0">${fig("mother", 380, 1560, 1, { expr: "worried", arms: [null, [30, 190]] })}${fig("child", 520, 1570, 1, { expr: "worried", arms: [[-30, 150], null] })}</g>
      ${fig("vol", 860, 1520, 0.9, { expr: "worried", attr: 'opacity=".7"' })}</svg>` },
  { d: 3.6, cam: [1, 0, 0, 1.12, 0, -30], origin: "540px 900px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#171a1f"/>
      <rect x="0" y="1250" width="1080" height="670" fill="#2a2420"/><rect x="0" y="1230" width="1080" height="30" fill="#4a3a2c"/>
      ${portrait("keeper", 540, 860, 230, "worried")}<rect x="0" y="1250" width="1080" height="670" fill="#2a2420"/>
      <rect x="120" y="1300" width="240" height="140" rx="10" fill="#1a1d22"/><text x="240" y="1385" fill="#e0442f" font-family="InterK" font-size="44" text-anchor="middle">0 ₸</text>
      <rect width="1080" height="1920" fill="url(#side)"/></svg>` },
  { d: 4.2, cam: [1.1, -30, 0, 1.0, 30, 0], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#14171b"/>
      ${portrait("mother", 400, 760, 190, "worried")}${portrait("child", 760, 1150, 140, "worried")}
      <rect width="1080" height="1920" fill="url(#side)"/></svg>` },
]});

// S3 — the world stops
scenes.push({ grade: "cold", kw: KW(1.0, "ӘЛЕМ<br><span class='red'>ТОҚТАДЫ</span>"), shots: [
  { d: 5, cam: [1.15, 0, 0, 1.0, 0, -80], origin: "540px 900px",
    body: `<svg viewBox="0 0 1080 1920">${defs}${city()}
      <g transform="translate(180 760)"><rect width="720" height="420" rx="12" fill="#06090f" stroke="#2c3a4f" stroke-width="8"/>
        <rect x="20" y="20" width="680" height="300" fill="#111a28"/>
        <rect x="20" y="20" width="250" height="56" fill="#e0442f" data-pop="1.6"/><text x="40" y="60" font-family="InterK" font-size="32" fill="#fff" data-pop="1.6">BREAKING NEWS</text>
        <text x="40" y="190" font-family="Inter Display" font-size="66" fill="#fff" data-at="2">GLOBAL FOOD</text><text x="40" y="270" font-family="Inter Display" font-size="66" fill="#ffd27a" data-at="2.2">SHORTAGE</text>
        <rect x="20" y="330" width="680" height="70" fill="#e0442f"/>
        <svg x="20" y="330" width="680" height="70"><text class="ticker" x="680" y="48" font-family="InterK" font-size="36" fill="#fff">MARKETS EMPTY · RESTAURANTS CLOSED · SUPPLY CHAINS HALTED · </text></svg></g></svg>`,
    js: `tl.to("#s3-sh0 .wins rect", { opacity: 0.04, duration: 0.2, stagger: { each: 0.004, from: "end" } }, 0.5);
         tl.fromTo("#s3-sh0 .ticker", { attr: { x: 680 } }, { attr: { x: -900 }, duration: 5, ease: "none" }, 0);` },
  { d: 4, cam: [1, 0, 0, 1.12, -30, 0], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#0f141c"/>
      <rect x="60" y="520" width="960" height="900" fill="#2a2f38"/><rect x="60" y="460" width="960" height="90" fill="#7a2a22"/>
      <text x="540" y="525" font-family="Inter Display" font-size="56" fill="#f3e6d0" text-anchor="middle">RESTAURANT</text>
      <rect x="120" y="600" width="840" height="700" fill="#ffcf8a" opacity=".25"/>
      <g data-shutter="0.3"><rect x="120" y="600" width="840" height="700" fill="#5c636e"/>${Array.from({ length: 14 }, (_, i) => `<rect x="120" y="${600 + i * 50}" width="840" height="6" fill="#3e444d"/>`).join("")}</g>
      <g data-pop="1.6" transform="translate(540 960) rotate(-6)"><rect x="-230" y="-80" width="460" height="160" rx="12" fill="#e0442f"/><text x="0" y="30" font-family="Inter Display" font-size="96" fill="#fff" text-anchor="middle">CLOSED</text></g>
      <rect x="0" y="1420" width="1080" height="500" fill="#1a1e24"/></svg>` },
  { d: 4, cam: [1.05, 60, 0, 1.05, -60, 0], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#night)"/>
      <path d="M0 1050 L1080 900 L1080 1500 L0 1700Z" fill="#20252c"/>
      ${[0, 1, 2].map((i) => truck(-60 + i * 380, 1360 - i * 70, 0.75 - i * 0.08) + `<circle class="hz" cx="${-60 + i * 380 + 330 * (0.75 - i * 0.08)}" cy="${1360 - i * 70 - 60}" r="14" fill="#ff9a1f"/>`).join("")}</svg>`,
    js: `tl.fromTo("#s3-sh2 .hz", { opacity: 1 }, { opacity: 0.1, duration: 0.35, repeat: 10, yoyo: true, ease: "steps(1)" }, 0.3);` },
]});

// S4 — family life
const table = (people) => `<rect width="1080" height="1920" fill="#120f0d"/><path d="M290 0 L790 0 L1080 1300 L0 1300Z" fill="url(#lamp)"/>
  <path d="M540 0 L540 300" stroke="#222" stroke-width="6"/><path d="M440 360 Q540 260 640 360Z" fill="#3b2a1d"/><ellipse cx="540" cy="362" rx="40" ry="12" fill="#ffe3a8"/>
  ${people}
  <rect x="0" y="1240" width="1080" height="680" fill="#5a3b25"/><rect x="0" y="1220" width="1080" height="40" fill="#e9dcc4"/>
  ${[[300, 1300], [600, 1320], [860, 1300]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="120" ry="36" fill="#f1ece2"/><ellipse cx="${x}" cy="${y}" rx="80" ry="22" fill="#ddd6c8"/>`).join("")}
  <circle cx="610" cy="1318" r="8" fill="#c9a46a"/><circle cx="590" cy="1322" r="5" fill="#c9a46a"/>`;
scenes.push({ grade: "warmdim", kw: KW(9.0, "<span class='red'>ТАПШЫЛЫҚ</span>"), shots: [
  { d: 8.6, cam: [1, 0, 0, 1.35, 0, -60], origin: "540px 1000px", ease: "sine.inOut",
    body: `<svg viewBox="0 0 1080 1920">${defs}${table(fig("man", 860, 1500, 1, { expr: "calm", arms: [[-70, 40], null] }) + fig("mother", 300, 1560, 1, { expr: "worried" }) + fig("child", 600, 1480, 1.05, { expr: "worried" }))}</svg>` },
  { d: 4.4, cam: [1.1, 0, 0, 1.25, 0, -40], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#120f0d"/><path d="M290 0 L790 0 L1080 1300 L0 1300Z" fill="url(#lamp)"/>
      ${portrait("child", 540, 820, 230, "worried")}
      <rect x="0" y="1300" width="1080" height="620" fill="#5a3b25"/><ellipse cx="540" cy="1420" rx="300" ry="80" fill="#f1ece2"/><ellipse cx="540" cy="1420" rx="200" ry="50" fill="#ddd6c8"/></svg>` },
]});

// S5 — global consequences
scenes.push({ grade: "cold", kw: KW(0.5, "ЖАҺАНДЫҚ<br><span class='red'>ДАҒДАРЫС</span>"), shots: [
  { d: 4.7, cam: [0.9, 0, 0, 1.1, 0, 0], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#060a12"/>
      <circle cx="540" cy="1000" r="400" fill="#0f2238"/><g stroke="#2d4d70" stroke-width="2" fill="none">${[-300, -150, 0, 150, 300].map((d) => `<ellipse cx="540" cy="1000" rx="${Math.sqrt(400 ** 2 - d * d).toFixed(0)}" ry="60" transform="translate(0 ${d})"/>`).join("")}${[100, 220, 330].map((rx) => `<ellipse cx="540" cy="1000" rx="${rx}" ry="400"/>`).join("")}</g>
      <path d="M380 800 q60 -40 120 0 t100 40 q-40 80 -120 60z M600 1050 q80 -20 120 40 q-20 90 -100 80z M330 1050 q40 0 60 60 q-40 40 -70 0z" fill="#29476a"/>
      ${Array.from({ length: 16 }, (_, i) => { const r = rng(40 + i); const a = r() * 6.28, d = r() * 330; return `<circle data-pop="${(0.6 + i * 0.18).toFixed(2)}" cx="${(540 + Math.cos(a) * d).toFixed(0)}" cy="${(1000 + Math.sin(a) * d * 0.95).toFixed(0)}" r="${(12 + r() * 14).toFixed(0)}" fill="#e0442f" opacity=".85"/>`; }).join("")}
      <path data-draw="0.8" d="M300 900 Q540 650 780 950" stroke="#ffd27a" stroke-width="5" fill="none" stroke-dasharray="14 12"/></svg>` },
  { d: 4.7, cam: [1.2, 0, 0, 1.0, 0, 40], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dry)"/><circle cx="780" cy="520" r="260" fill="url(#sun)"/>
      <rect x="0" y="1000" width="1080" height="920" fill="#9a6b3c"/>
      ${Array.from({ length: 40 }, (_, i) => { const r = rng(90 + i); const x = r() * 1080, y = 1040 + r() * 860; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(r() * 80 - 40).toFixed(0)} ${(r() * 40).toFixed(0)} l${(r() * 60 - 30).toFixed(0)} ${(r() * 40).toFixed(0)}" stroke="#5e3d1f" stroke-width="5" fill="none"/>`; }).join("")}
      ${Array.from({ length: 14 }, (_, i) => `<path d="M${60 + i * 72} 1060 q10 -80 -20 -140" stroke="#6b5130" stroke-width="7" fill="none"/>`).join("")}</svg>` },
  { d: 4.6, cam: [1.0, 0, 120, 1.25, 0, -40], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#2a3340"/><rect y="1150" width="1080" height="770" fill="#3a3f46"/>
      <path d="M160 900 L540 640 L920 900Z" fill="#e8e2d6"/><rect x="160" y="900" width="760" height="300" fill="#d8d0c0"/>
      <text x="540" y="860" font-family="Inter Display" font-size="64" fill="#e0442f" text-anchor="middle">FOOD AID</text>
      ${Array.from({ length: 9 }, (_, i) => { const kinds = ["vol", "man", "mother", "vol", "child", "vol", "keeper", "vol", "vol"]; return fig(kinds[i], 120 + i * 100, 1500 + (i % 2) * 40, 0.55 + (i % 3) * 0.04, { expr: "worried", body: undefined, skin: "#b48a6c" }); }).join("")}</svg>` },
]});

// S6 — human emotions
scenes.push({ grade: "neutral", kw: KW(9.8, "БІР-БІРІНЕ<br><span class='amber'>КӨМЕК</span>"), shots: [
  { d: 4.4, cam: [1.1, 0, 0, 1.2, -20, -30], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#1f2228"/><rect y="1400" width="1080" height="520" fill="#2d2a27"/>
      ${fig("keeper", 700, 1580, 1, { expr: "smile", arms: [[-80, 0], null] })}
      <g data-move="0,4.4,40,0">${fig("man", 360, 1600, 1, { expr: "smile", arms: [[-10, 120], [50, 120]] })}<rect x="300" y="1150" width="200" height="140" rx="8" fill="#a8743f"/><rect x="300" y="1190" width="200" height="10" fill="#7d5428"/></g></svg>` },
  { d: 4.2, cam: [1.25, 0, 0, 1.35, 0, -20], origin: "540px 1150px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#1b1d22"/><circle cx="540" cy="900" r="520" fill="#ffcf8a" opacity=".08"/>
      ${fig("child", 600, 1560, 1.15, { expr: "calm" })}${fig("mother", 430, 1600, 1, { expr: "smile", arms: [[150, 140], [120, 200]] })}</svg>` },
  { d: 4.4, cam: [1.0, 80, 0, 1.0, -80, 0], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#232830"/><rect y="1380" width="1080" height="540" fill="#30343a"/>
      ${[0, 1, 2, 3].map((i) => fig("vol", 140 + i * 260, 1560, 0.85, { expr: "smile", arms: [[60, 110], [60, 110]], skin: ["#b98a68", "#d9a988", "#8c6248", "#c79572"][i] })).join("")}
      <g data-move="0.2,4,780,0"><rect x="90" y="1170" width="130" height="100" rx="6" fill="#a8743f"/></g></svg>` },
]});

// S7 — the search for solutions
scenes.push({ grade: "warm", kw: KW(0.6, "ЖАҢА<br><span class='green'>ШЕШІМДЕР</span>"), shots: [
  { d: 4.4, cam: [1.1, 0, 0, 1.0, 0, 30], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dawn)"/><circle cx="300" cy="820" r="300" fill="url(#sun)"/>
      <rect y="1050" width="1080" height="870" fill="#5d4024"/>
      ${Array.from({ length: 6 }, (_, row) => Array.from({ length: 9 }, (_, i) => `<path class="sprout" d="M${60 + i * 120 + row * 10} ${1120 + row * 140} q-6 -40 10 -70 M${60 + i * 120 + row * 10} ${1120 + row * 140 - 40} q20 -10 30 -30 M${60 + i * 120 + row * 10} ${1120 + row * 140 - 30} q-20 -10 -30 -26" stroke="#6cc57a" stroke-width="${6 + row}" fill="none" stroke-linecap="round"/>`).join("")).join("")}
      ${fig("vol", 760, 1520, 1, { expr: "smile", skin: "#b07a55", attr: "" })}<path d="M680 960 L840 960 L800 920 L720 920Z" fill="#d8b25a"/></svg>`,
    js: `tl.fromTo("#s7-sh0 .sprout", { scaleY: 0, transformOrigin: "50% 100%", transformBox: "fill-box" }, { scaleY: 1, duration: 0.8, stagger: { each: 0.03, from: "start" }, ease: "back.out(2)" }, 0.3);` },
  { d: 4.2, cam: [1.0, 0, 0, 1.15, 0, -20], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#0e1218"/>
      <rect x="380" y="560" width="520" height="30" fill="#b06cff" data-at="0.2"/><path d="M400 590 L880 590 L960 1200 L320 1200Z" fill="#b06cff" opacity=".18" data-at="0.4"/>
      ${[0, 1, 2].map((i) => `<g transform="translate(${470 + i * 150} 1200)"><rect x="-40" y="-60" width="80" height="60" fill="#6b4a32"/><path class="sprout" d="M0 -60 q-8 -80 10 -140 M2 -120 q40 -10 60 -50 M0 -100 q-40 -10 -60 -40" stroke="#6cc57a" stroke-width="10" fill="none" stroke-linecap="round"/></g>`).join("")}
      <rect x="0" y="1200" width="1080" height="40" fill="#d0d6de"/><rect x="0" y="1240" width="1080" height="680" fill="#1c222a"/>
      ${fig("vol", 230, 1600, 1, { expr: "smile", skin: "#d9a988", hair: "#6a4a2a" }).replace("#e8732c", "#f2f2f2")}
      <g transform="translate(560 1400)"><rect width="380" height="230" rx="10" fill="#0b1220" stroke="#3a4a60" stroke-width="5"/>${[60, 110, 90, 160, 200].map((h, i) => `<rect data-pop="${(1.2 + i * 0.25).toFixed(2)}" x="${30 + i * 66}" y="${210 - h}" width="44" height="${h}" fill="#6cc57a"/>`).join("")}</g></svg>`,
    js: `tl.fromTo("#s7-sh1 .sprout", { scaleY: 0.2, transformOrigin: "50% 100%", transformBox: "fill-box" }, { scaleY: 1, duration: 3.5, ease: "sine.out" }, 0.2);` },
  { d: 4.4, cam: [1.15, -20, 0, 1.0, 20, 0], origin: "540px 1100px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dawn)"/>
      ${[[0, 700, 160], [170, 820, 120], [300, 600, 200], [520, 760, 140], [680, 640, 180], [880, 780, 200]].map(([x, h, w]) => `<rect x="${x}" y="${1150 - h}" width="${w}" height="${h}" fill="#8a6a6a" opacity=".55"/>`).join("")}
      <rect y="1150" width="1080" height="770" fill="#7a6f66"/><rect y="1130" width="1080" height="30" fill="#5b524b"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${60 + i * 260}" y="1640" width="220" height="90" fill="#6b4a32"/><g data-pop="${(0.6 + i * 0.5).toFixed(2)}">${[0, 1, 2].map((j) => `<circle cx="${100 + i * 260 + j * 70}" cy="1620" r="34" fill="#6cc57a"/>`).join("")}</g>`).join("")}
      ${fig("mother", 360, 1600, 0.95, { expr: "smile", arms: [null, [40, 160]] })}${fig("child", 560, 1610, 1, { expr: "smile", arms: [[-20, 120], null] })}</svg>` },
]});

// S8 — hope returns
scenes.push({ grade: "warm", kw: KW(1.0, "ҮМІТ<br><span class='amber'>ОРАЛДЫ</span>"), shots: [
  { d: 4.5, cam: [1.0, 0, 0, 1.1, 0, -20], origin: "540px 1200px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dawn)"/><circle cx="760" cy="980" r="320" fill="url(#sun)"/>
      <path class="hills" d="M-200 1150 Q100 980 400 1130 T1000 1110 T1600 1120 L1600 1920 L-200 1920Z" fill="#6f8a4e"/>
      <rect y="1380" width="1080" height="260" fill="#3a3d42"/><g class="dash">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 180}" y="1500" width="100" height="14" fill="#f2e6c4"/>`).join("")}</g>
      ${truck(260, 1560, 1, "#f2efe6")}</svg>`,
    js: `tl.fromTo("#s8-sh0 .dash", { x: 0 }, { x: -720, duration: 4.5, ease: "none" }, 0);
         tl.fromTo("#s8-sh0 .wheel", { rotation: 0 }, { rotation: 1440, duration: 4.5, ease: "none", transformOrigin: "50% 50%", transformBox: "fill-box" }, 0);
         tl.fromTo("#s8-sh0 .hills", { x: 0 }, { x: -260, duration: 4.5, ease: "none" }, 0);` },
  { d: 4.5, cam: [1.1, 0, 0, 1.2, 0, -20], origin: "540px 1200px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#f2d7a6"/><path d="M60 560 L1020 560 L960 700 L120 700Z" fill="#3f7a4e"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${120 + i * 105}" y="560" width="52" height="140" fill="#f5efe2"/>`).join("")}
      <rect x="80" y="1500" width="920" height="420" fill="#7a5233"/>
      ${["tomato", "carrot", "cabbage", "apple", "potato", "tomato"].map((v, i) => crate(110 + (i % 3) * 300, 1250 + Math.floor(i / 3) * 250, v, 1.1, `data-pop="${(0.4 + i * 0.45).toFixed(2)}"`)).join("")}</svg>` },
  { d: 5, cam: [1.15, 0, 0, 1.3, 0, -60], origin: "540px 1000px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="#3a2a1e"/><circle cx="540" cy="800" r="600" fill="#ffcf8a" opacity=".18"/>
      ${fig("keeper", 820, 1600, 1, { expr: "smile", arms: [[-90, 60], null] })}
      ${fig("mother", 330, 1600, 1, { expr: "smile", arms: [null, [80, 70]] })}${fig("child", 520, 1610, 1, { expr: "smile", arms: [null, [40, 60]] })}
      <g data-move="0.4,1.6,-120,0"><ellipse cx="700" cy="1150" rx="80" ry="28" fill="#f1ece2"/><path d="M620 1150 Q700 1230 780 1150Z" fill="#e9e1d0"/><ellipse cx="700" cy="1150" rx="64" ry="18" fill="#e0a04a"/>
        ${[0, 1, 2].map((i) => `<path class="steam" d="M${675 + i * 25} 1120 q-15 -40 0 -80 q15 -40 0 -80" stroke="#fff" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>`).join("")}</g></svg>`,
    js: `tl.fromTo("#s8-sh2 .steam", { y: 0, opacity: 0.6 }, { y: -40, opacity: 0, duration: 1.6, repeat: 2, ease: "sine.out", stagger: 0.3 }, 0.2);` },
]});

// S9 — final message
scenes.push({ grade: "golden", kw: "", shots: [
  { d: 8, cam: [1.25, 0, 0, 1.4, 0, -30], origin: "540px 1150px",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dawn)"/><circle cx="540" cy="900" r="500" fill="url(#sun)"/>
      <rect y="1380" width="1080" height="540" fill="#7a5a3a"/>
      ${fig("child", 380, 1600, 1.2, { expr: "smile", arms: [null, [70, 90]] })}${fig("child", 700, 1600, 1.15, { expr: "smile", body: "#e0442f", arms: [[-70, 90], null] })}
      <g data-move="1.0,2.0,140,0"><path d="M440 1240 q40 -30 80 0 q-40 30 -80 0z" fill="#c98a3c"/></g><path d="M400 1240 q30 -26 60 0 q-30 26 -60 0z" fill="#c98a3c"/></svg>` },
  { d: 10, cam: [1.7, 0, -120, 1.0, 0, 0], origin: "540px 1150px", ease: "sine.inOut",
    body: `<svg viewBox="0 0 1080 1920">${defs}<rect width="1080" height="1920" fill="url(#dawn)"/><circle cx="540" cy="760" r="520" fill="url(#sun)"/>
      <path d="M0 520 Q540 640 1080 520" stroke="#3a2a1e" stroke-width="3" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<circle data-pop="${(0.3 + i * 0.12).toFixed(2)}" cx="${45 + i * 90}" cy="${520 + Math.sin((i / 11) * Math.PI) * 110}" r="12" fill="#fff2c2"/>`).join("")}
      ${["vol", "keeper", "man", "vol", "mother", "vol", "vol", "child", "child", "vol"].map((k, i) => fig(k, 90 + i * 100, 1360 + (i % 2) * 18, 0.55, { expr: "smile", skin: ["#b98a68", "#d9a988", "#8c6248", "#c79572"][i % 4], body: k === "child" && i === 8 ? "#e0442f" : undefined })).join("")}
      <rect x="20" y="1240" width="1040" height="40" fill="#efe6d2"/><rect x="40" y="1280" width="1000" height="200" fill="#6b4a2f"/>
      ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${100 + i * 110}" cy="1250" rx="34" ry="10" fill="#fff"/><circle cx="${100 + i * 110}" cy="1244" r="12" fill="${["#e0442f", "#6cc57a", "#f2b632"][i % 3]}"/>`).join("")}
      <rect y="1480" width="1080" height="440" fill="#5a4330"/></svg>` },
]});

// ---------- writers ----------
const GRADE = { cold: "rgba(8,22,45,.30)", warmdim: "rgba(60,25,0,.12)", neutral: "rgba(0,0,0,.08)", warm: "rgba(255,150,50,.06)", golden: "rgba(255,170,60,.08)" };

const DRIVER = `
R.querySelectorAll("[data-at]").forEach(el => tl.fromTo(el, { opacity: 0, y: 40, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }, +el.dataset.at));
R.querySelectorAll("[data-pop]").forEach(el => tl.fromTo(el, { opacity: 0, scale: 0.3, transformOrigin: "50% 50%", transformBox: "fill-box" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)" }, +el.dataset.pop));
R.querySelectorAll("[data-out]").forEach(el => { tl.to(el, { opacity: 0, duration: 0.35 }, +el.dataset.out - 0.35); });
R.querySelectorAll("[data-draw]").forEach(el => { const len = el.getTotalLength(); tl.fromTo(el, { strokeDashoffset: len, strokeDasharray: len }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, +el.dataset.draw); });
R.querySelectorAll("[data-move]").forEach(el => { const [a, d, dx, dy] = el.dataset.move.split(",").map(Number); tl.fromTo(el, { x: 0, y: 0 }, { x: dx, y: dy, duration: d, ease: "sine.inOut" }, a); });
R.querySelectorAll("[data-shutter]").forEach(el => tl.fromTo(el, { scaleY: 0, transformOrigin: "50% 0%", transformBox: "fill-box" }, { scaleY: 1, duration: 1.2, ease: "power2.inOut" }, +el.dataset.shutter));
`;

mkdirSync("compositions", { recursive: true });
scenes.forEach((sc, i) => {
  const id = `s${i + 1}`, [, dur] = SC[i];
  let t = 0;
  const shots = sc.shots.map((sh, k) => {
    const s = t; t += sh.d;
    // shift shot-relative data times to scene-local
    const body = sh.body.replace(/data-(at|pop|out|draw|shutter)="([\d.]+)"/g, (m, a, v) => `data-${a}="${(+v + s).toFixed(2)}"`)
      .replace(/data-move="([\d.]+),/g, (m, v) => `data-move="${(+v + s).toFixed(2)},`);
    const uniq = (h) => h.replace(/(id="|url\(#)(floor|night|dawn|dry|lamp|sun|side)\b/g, (m, p, n) => `${p}${n}-${id}-${k}`);
    return { s, d: sh.d, sh, html: uniq( `<div class="shot" id="${id}-sh${k}"><div class="cam" style="transform-origin:${sh.origin}">${body}</div></div>`) };
  });
  const shotJs = shots.map(({ s, d, sh }, k) => {
    const [s0, x0, y0, s1, x1, y1] = sh.cam;
    const js = (sh.js || "").replace(/(\}, )([\d.]+)\);/g, (m, p, v) => `${p}${(+v + s).toFixed(2)});`);
    return `tl.set("#${id}-sh${k}", { opacity: 1 }, ${s.toFixed(2)});
      ${k < shots.length - 1 ? `tl.set("#${id}-sh${k}", { opacity: 0 }, ${(s + d).toFixed(2)});` : ""}
      tl.fromTo("#${id}-sh${k} .cam", { scale: ${s0}, x: ${x0}, y: ${y0} }, { scale: ${s1}, x: ${x1}, y: ${y1}, duration: ${d}, ease: "${sh.ease || "sine.inOut"}" }, ${s.toFixed(2)});
      ${k > 0 ? `tl.fromTo("#${id}-flash", { opacity: 0.55 }, { opacity: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, ${s.toFixed(2)});` : ""}
      ${js}`;
  }).join("\n");
  const kw = sc.kw.replace(/data-at="([\d.]+)"/, (m, v) => `data-at="${v}" data-kwout="${Math.min(+v + 3.2, dur - 0.2).toFixed(2)}"`);
  writeFileSync(`compositions/${id}.html`, `<!doctype html><html><head>${GSAP}</head><body><template>
<style>${FONTS}
#${id}-root{position:absolute;inset:0;overflow:hidden;background:#000;font-family:"InterK"}
#${id}-root .shot{position:absolute;inset:0;opacity:0;overflow:hidden}
#${id}-root .cam{position:absolute;inset:0}
#${id}-root svg{position:absolute;inset:0;width:100%;height:100%}
#${id}-root .grade{position:absolute;inset:0;background:${GRADE[sc.grade]}}
#${id}-root .vig{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 45%,rgba(0,0,0,0) 45%,rgba(0,0,0,.75) 100%)}
#${id}-root .flash{position:absolute;inset:0;background:#fff;opacity:0}
#${id}-root .kw,#${id}-root .title{position:absolute;left:120px;width:740px;top:300px;font:900 118px/0.95 "Inter Display";color:#fff;text-transform:uppercase;letter-spacing:-.02em;text-shadow:0 8px 40px rgba(0,0,0,.85)}
#${id}-root .title{font-size:84px;top:330px}
#${id}-root .red{color:#ff5a46} #${id}-root .amber{color:#ffc24a} #${id}-root .green{color:#7fe08a}
</style>
<div id="${id}-root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
${shots.map((x) => x.html).join("\n")}
<div class="grade"></div><div class="vig"></div><div class="flash" id="${id}-flash"></div>
${kw}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const R = document.getElementById("${id}-root");
${shotJs}
${DRIVER}
R.querySelectorAll("[data-kwout]").forEach(el => tl.to(el, { opacity: 0, scale: 1.08, duration: 0.4, ease: "power2.in" }, +el.dataset.kwout));
window.__timelines["${id}"] = tl;
</script></template></body></html>`);
});

// ---------- captions ----------
const CL = [
  [0.07, 5.40, "Елестетіп көріңізші, егер бүкіл әлемде азық-түлік таусылып қалса не болады?"],
  [5.47, 9.00, "Алғашында адамдар бұл жағдайдың қаншалықты қауіпті екенін түсінбейді."],
  [9.05, 11.26, "Адамдар әдеттегідей дүкендерге барады,"],
  [11.27, 15.50, "бірақ дүкен сөрелері біртіндеп босап, азық-түлік табу қиындай түседі."],
  [15.56, 19.31, "Көп ұзамай бұл жағдай бір ғана қалада емес, бүкіл әлемде байқалады."],
  [19.31, 21.80, "Мейрамханалар жабылады, базарлар босап қалады,"],
  [21.80, 26.50, "азық-түлік тасымалы тоқтап, көптеген елдер қиын жағдайға тап болады."],
  [26.57, 30.49, "Ал енді ең қиын жағдайды елестетіп көріңіз: кешкі ас уақыты."],
  [30.56, 34.38, "Бір отбасы дастарқан басында отыр, бірақ үстелде бұрынғыдай тамақ жоқ."],
  [34.47, 38.50, "Анасы баласына алаңдап қарайды, әкесі отбасын сабырға шақырады."],
  [38.55, 41.50, "Өйткені азық-түлік тапшылығы тек дүкендерге әсер етпейді,"],
  [41.50, 47.50, "ол бүкіл экономикаға, ауыл шаруашылығына және миллиондаған адамның өміріне әсер етеді."],
  [47.57, 52.57, "Мұндай кезде азық-түлікті адамдарға әділ әрі қауіпсіз жеткізу өте маңызды."],
  [52.57, 55.14, "Кейбір елдерде жағдай қиындай түседі,"],
  [55.23, 61.45, "гуманитарлық көмектің және мемлекеттердің бірлесіп әрекет етуінің маңызы артады."],
  [61.52, 63.50, "Бірақ адамзаттың бір үлкен артықшылығы бар — бір-біріне көмектесу."],
  [63.56, 67.00, "Фермерлер егін егеді, ғалымдар жаңа технологияларды дамытады,"],
  [67.12, 71.41, "еріктілер азық-түлік таратады, қалаларда жаңа бақтар пайда болады,"],
  [71.48, 76.59, "елдер бір-біріне қолдау көрсетеді. Біртіндеп азық-түлік жеткізу жүйелері қалпына келеді."],
  [77.02, 81.42, "Балалар дастарқан басында қайтадан күледі, адамдар бір-бірімен тамақ бөліседі."],
  [81.49, 86.88, "Бұл бізге маңызды нәрсені еске салады: тамақ жай ғана күнделікті қажеттілік емес,"],
  [86.95, 91.13, "тамақ — өмірдің негізі. Сондықтан қолымыздағы әрбір нанның қадірін білейік."],
];
const words = [];
CL.forEach(([a, b, text]) => {
  const ws = text.split(" ").filter((w) => w !== "—");
  const tot = ws.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  ws.forEach((w) => { const s = a + ((b - a) * acc) / tot; acc += w.length + 1; const e = a + ((b - a) * acc) / tot; words.push({ text: w, start: g(s), end: g(e) }); });
});
const groups = []; let cur = [];
words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; if (/[.,?!:]$/.test(w.text) || cur.length >= 4 || !nx || nx.start - w.end > 0.3) { groups.push(cur); cur = []; } });
let wid = 0;
writeFileSync("compositions/captions.html", `<!doctype html><html><head>${GSAP}</head><body><template>
<style>${FONTS}
#cap-root{position:absolute;inset:0}
.cg{position:absolute;left:120px;width:660px;top:1080px;height:160px;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;column-gap:14px;font:700 48px/1.18 "InterK";color:#fff;opacity:0;text-shadow:0 3px 14px rgba(0,0,0,.95),0 0 4px rgba(0,0,0,.9)}
.cw{display:inline-block}
</style>
<div id="cap-root" data-composition-id="captions" data-width="${W}" data-height="${H}">
${groups.map((gr, gi) => `<div class="cg" id="cg${gi}" data-s="${gr[0].start}" data-e="${gr.at(-1).end}">${gr.map((w) => `<span class="cw" id="cw${wid++}" data-s="${w.start}" data-e="${w.end}">${w.text}</span>`).join(" ")}</div>`).join("\n")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const gs = [...document.querySelectorAll("#cap-root .cg")];
gs.forEach((g, i) => {
  const s = +g.dataset.s, nxt = gs[i + 1] ? +gs[i + 1].dataset.s : s + 99;
  const e = Math.min(+g.dataset.e + 0.3, nxt);
  tl.fromTo(g, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, Math.max(0.1, s));
  tl.to(g, { opacity: 0, duration: 0.1 }, e - 0.1);
  tl.set(g, { opacity: 0, visibility: "hidden" }, e);
  g.querySelectorAll(".cw").forEach(w => { tl.to(w, { color: "#ffc24a", scale: 1.06, duration: 0.06 }, +w.dataset.s); tl.to(w, { color: "#ffffff", scale: 1, duration: 0.1 }, +w.dataset.e); });
});
window.__timelines["captions"] = tl;
</script></template></body></html>`);

// ---------- final text overlay (root) + index ----------
const hosts = SC.map(([s, d], i) => `<div id="s${i + 1}" class="clip" data-composition-id="s${i + 1}" data-composition-src="compositions/s${i + 1}.html" data-start="${s}" data-duration="${d}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`).join("\n      ");
const vo = SEG.map(([a, b, at], i) => `<audio id="vo${i + 1}" class="clip" src="assets/vo/seg/n${i + 1}.mp3" data-start="${at}" data-duration="${(b - a).toFixed(2)}" data-track-index="3"></audio>`).join("\n      ");
const wh = SC.slice(1).map(([s], i) => `<audio id="wh${i + 1}" class="clip" src="assets/sfx/whoosh${(i % 2) + 1}.mp3" data-start="${(s - 0.2).toFixed(2)}" data-duration="1" data-track-index="4" data-volume="0.4"></audio>`).join("\n      ");
writeFileSync("index.html", `<!doctype html>
<html lang="kk"><head><meta charset="UTF-8"/><meta name="viewport" content="width=${W}, height=${H}"/>${GSAP}
<style>${FONTS}
*{margin:0;padding:0;box-sizing:border-box} html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
#root{position:relative;width:100%;height:100%;overflow:hidden}
#final{position:absolute;left:120px;width:740px;top:330px;font:900 104px/0.98 "Inter Display";color:#fff;text-transform:uppercase;letter-spacing:-.02em;text-shadow:0 8px 40px rgba(0,0,0,.6)}
#final .l2{color:#ffc24a;font-size:150px;margin-top:24px}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      ${hosts}
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="2" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>
      <div id="final" class="clip" data-start="112.8" data-duration="7.2" data-track-index="5"><div id="f1">Food is not just a resource.</div><div id="f2" class="l2">It is life.</div></div>
      ${vo}
      <audio id="bed" class="clip" src="assets/bed.mp3" data-start="0" data-duration="120" data-track-index="6" data-volume="0.32"></audio>
      <audio id="boom" class="clip" src="assets/sfx/boom.mp3" data-start="4.35" data-duration="6" data-track-index="7" data-volume="0.8"></audio>
      ${wh}
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.fromTo("#f1", { opacity: 0, y: 40, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out" }, 113.0);
tl.fromTo("#f2", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.0, ease: "power3.out" }, 114.6);
window.__timelines["main"] = tl;
</script></body></html>`);
console.log("ok", groups.length, "caption groups");
