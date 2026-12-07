// SVG drawing helpers: consistent characters and props.
// Deterministic pseudo-random.
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const C = {
  skinM: "#c79572", skinF: "#d9a988", skinK: "#e0b08f", skinO: "#c99a7c",
  jacket: "#222a35", coat: "#cdb291", blue: "#2f6fb8", apron: "#3d6a4b",
  hairM: "#1b1411", hairF: "#4a2c1d", hairK: "#2a1b12", hairO: "#e4e1dc",
};

const face = (cx, cy, r, expr, skin) => {
  const ey = cy - r * 0.05, ex = r * 0.38, er = r * 0.09;
  const brow = {
    shock: (s) => `M${cx + s * ex - r * 0.2} ${ey - r * 0.36} Q${cx + s * ex} ${ey - r * 0.5} ${cx + s * ex + r * 0.2} ${ey - r * 0.36}`,
    worried: (s) => `M${cx + s * ex - s * r * 0.2} ${ey - r * 0.38} L${cx + s * ex + s * r * 0.2} ${ey - r * 0.26}`,
    calm: (s) => `M${cx + s * ex - r * 0.18} ${ey - r * 0.3} L${cx + s * ex + r * 0.18} ${ey - r * 0.3}`,
    smile: (s) => `M${cx + s * ex - r * 0.18} ${ey - r * 0.32} Q${cx + s * ex} ${ey - r * 0.4} ${cx + s * ex + r * 0.18} ${ey - r * 0.32}`,
  }[expr];
  const my = cy + r * 0.45;
  const mouth = {
    shock: `<ellipse cx="${cx}" cy="${my}" rx="${r * 0.12}" ry="${r * 0.16}" fill="#3a1a14"/>`,
    worried: `<path d="M${cx - r * 0.2} ${my + 4} Q${cx} ${my - r * 0.1} ${cx + r * 0.2} ${my + 4}" stroke="#5a2a22" stroke-width="${r * 0.06}" fill="none" stroke-linecap="round"/>`,
    calm: `<path d="M${cx - r * 0.18} ${my} L${cx + r * 0.18} ${my}" stroke="#5a2a22" stroke-width="${r * 0.06}" stroke-linecap="round"/>`,
    smile: `<path d="M${cx - r * 0.25} ${my - 4} Q${cx} ${my + r * 0.22} ${cx + r * 0.25} ${my - 4}" stroke="#5a2a22" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round"/>`,
  }[expr];
  return [-1, 1].map((s) => `<ellipse cx="${cx + s * ex}" cy="${ey}" rx="${er}" ry="${er * 1.15}" fill="#1a1412"/><circle cx="${cx + s * ex + er * 0.35}" cy="${ey - er * 0.35}" r="${er * 0.3}" fill="#fff" opacity=".85"/><path d="${brow(s)}" stroke="#2a1a12" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round"/>`).join("") +
    `<ellipse cx="${cx - r * 0.55}" cy="${cy + r * 0.25}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#e07a6a" opacity=".25"/><ellipse cx="${cx + r * 0.55}" cy="${cy + r * 0.25}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#e07a6a" opacity=".25"/>` + mouth;
};

// Full figure. kind: man | mother | child | keeper | vol. Origin at feet center.
export function fig(kind, x, y, s = 1, o = {}) {
  const expr = o.expr || "calm";
  const P = {
    man: { h: 560, w: 170, skin: C.skinM, body: C.jacket, leg: "#2b2f38", hair: C.hairM },
    mother: { h: 530, w: 165, skin: C.skinF, body: C.coat, leg: "#3a3230", hair: C.hairF },
    child: { h: 330, w: 120, skin: C.skinK, body: o.body || C.blue, leg: "#283548", hair: C.hairK },
    keeper: { h: 520, w: 175, skin: C.skinO, body: "#e9e4da", leg: "#3a3a40", hair: C.hairO },
    vol: { h: 540, w: 165, skin: o.skin || "#b98a68", body: "#e8732c", leg: "#2b2f38", hair: o.hair || "#20160f" },
  }[kind];
  const { h, w } = P, hr = kind === "child" ? 50 : 52;
  const headY = -h + hr, sh = -h + hr * 2 + 8, hip = -h * 0.42, coatEnd = kind === "mother" ? -h * 0.2 : hip;
  const arm = (side) => {
    const ax = side * (w / 2 - 6);
    const up = o.arms && o.arms[side < 0 ? 0 : 1];
    const end = up ? `${ax + side * (up[0] || 0)} ${sh + (up[1] || 0)}` : `${ax + side * 14} ${hip + 30}`;
    return `<path d="M${ax} ${sh + 20} L${end}" stroke="${P.body}" stroke-width="${w * 0.22}" stroke-linecap="round"/><circle cx="${end.split(" ")[0]}" cy="${end.split(" ")[1]}" r="${w * 0.1}" fill="${P.skin}"/>`;
  };
  let hair = "";
  if (kind === "man") hair = `<path d="M${-hr} ${headY - 8} Q${-hr} ${headY - hr * 1.25} ${0} ${headY - hr * 1.12} Q${hr} ${headY - hr * 1.25} ${hr} ${headY - 10} Q${hr * 0.5} ${headY - hr * 0.6} ${-hr} ${headY - 8}Z" fill="${P.hair}"/>`;
  if (kind === "mother") hair = `<circle cx="${hr * 0.55}" cy="${headY - hr * 0.95}" r="${hr * 0.42}" fill="${P.hair}"/><path d="M${-hr * 1.05} ${headY + 10} Q${-hr * 1.1} ${headY - hr * 1.2} 0 ${headY - hr * 1.1} Q${hr * 1.1} ${headY - hr * 1.2} ${hr * 1.05} ${headY + 10} Q${hr * 0.3} ${headY - hr * 0.7} ${-hr * 1.05} ${headY + 10}Z" fill="${P.hair}"/>`;
  if (kind === "child") hair = `<path d="M${-hr} ${headY} Q${-hr} ${headY - hr * 1.2} 0 ${headY - hr * 1.15} Q${hr} ${headY - hr * 1.2} ${hr} ${headY} Q0 ${headY - hr * 0.5} ${-hr} ${headY}Z" fill="${P.hair}"/>`;
  if (kind === "keeper") hair = `<path d="M${-hr} ${headY} Q${-hr * 1.05} ${headY - hr * 0.9} ${-hr * 0.3} ${headY - hr * 0.95} M${hr} ${headY} Q${hr * 1.05} ${headY - hr * 0.9} ${hr * 0.3} ${headY - hr * 0.95}" stroke="${P.hair}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  if (kind === "vol") hair = `<path d="M${-hr} ${headY - 6} Q0 ${headY - hr * 1.5} ${hr} ${headY - 6} Q0 ${headY - hr * 0.7} ${-hr} ${headY - 6}Z" fill="${P.hair}"/>`;
  const extra = kind === "keeper"
    ? `<rect x="${-w * 0.36}" y="${sh + 30}" width="${w * 0.72}" height="${-hip - (-sh) + 40}" rx="14" fill="${C.apron}"/><path d="M${-hr * 0.35} ${headY + hr * 0.3} Q0 ${headY + hr * 0.15} ${hr * 0.35} ${headY + hr * 0.3}" stroke="#d8d4cc" stroke-width="9" fill="none" stroke-linecap="round"/><g stroke="#2a2a2a" stroke-width="4" fill="none"><circle cx="${-hr * 0.38}" cy="${headY - 2}" r="${hr * 0.2}"/><circle cx="${hr * 0.38}" cy="${headY - 2}" r="${hr * 0.2}"/><path d="M${-hr * 0.18} ${headY - 2} L${hr * 0.18} ${headY - 2}"/></g>`
    : kind === "man" ? `<path d="M${-w * 0.18} ${sh + 4} L0 ${sh + 60} L${w * 0.18} ${sh + 4}" stroke="#151a22" stroke-width="8" fill="none"/><line x1="0" y1="${sh + 60}" x2="0" y2="${hip}" stroke="#151a22" stroke-width="5"/>`
    : kind === "mother" ? `<line x1="${-6}" y1="${sh + 40}" x2="${-6}" y2="${coatEnd}" stroke="#b39674" stroke-width="5"/><path d="M${-w * 0.2} ${coatEnd} L${w * 0.2} ${coatEnd}" stroke="#b39674" stroke-width="6"/>`
    : kind === "child" ? `<path d="M${-w * 0.42} ${sh + 70} L${w * 0.42} ${sh + 70}" stroke="#ffffff" stroke-width="6" opacity=".6"/>`
    : `<rect x="${-w * 0.42}" y="${sh + 70}" width="${w * 0.84}" height="16" fill="#f4d23c"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" ${o.attr || ""}>
    <ellipse cx="0" cy="4" rx="${w * 0.6}" ry="14" fill="#000" opacity=".35"/>
    <rect x="${-w * 0.32}" y="${hip - 10}" width="${w * 0.28}" height="${-hip + 2}" rx="12" fill="${P.leg}"/>
    <rect x="${w * 0.04}" y="${hip - 10}" width="${w * 0.28}" height="${-hip + 2}" rx="12" fill="${P.leg}"/>
    <ellipse cx="${-w * 0.2}" cy="0" rx="${w * 0.2}" ry="10" fill="#141414"/><ellipse cx="${w * 0.2}" cy="0" rx="${w * 0.2}" ry="10" fill="#141414"/>
    ${arm(-1)}${arm(1)}
    <path d="M${-w / 2} ${sh + 30} Q${-w / 2} ${sh} ${-w * 0.3} ${sh} L${w * 0.3} ${sh} Q${w / 2} ${sh} ${w / 2} ${sh + 30} L${w / 2 + (kind === "mother" ? 14 : 0)} ${coatEnd} L${-w / 2 - (kind === "mother" ? 14 : 0)} ${coatEnd}Z" fill="${P.body}"/>
    ${extra}
    <rect x="${-hr * 0.3}" y="${headY + hr * 0.7}" width="${hr * 0.6}" height="${hr * 0.5}" fill="${P.skin}"/>
    <circle cx="0" cy="${headY}" r="${hr}" fill="${P.skin}"/>
    <path d="M${hr * 0.2} ${headY - hr} A${hr} ${hr} 0 0 1 ${hr} ${headY + 10}" stroke="#ffd9a0" stroke-width="5" fill="none" opacity="${o.rim ?? 0.35}"/>
    ${hair}${face(0, headY, hr, expr, P.skin)}
  </g>`;
}

// Large portrait (head and shoulders). kind as fig.
export function portrait(kind, cx, cy, r, expr = "shock") {
  const skin = { man: C.skinM, mother: C.skinF, child: C.skinK, keeper: C.skinO }[kind];
  const body = { man: C.jacket, mother: C.coat, child: C.blue, keeper: C.apron }[kind];
  const hairC = { man: C.hairM, mother: C.hairF, child: C.hairK, keeper: C.hairO }[kind];
  const hair = kind === "man"
    ? `<path d="M${cx - r * 1.02} ${cy - r * 0.1} Q${cx - r * 1.1} ${cy - r * 1.25} ${cx} ${cy - r * 1.15} Q${cx + r * 1.15} ${cy - r * 1.25} ${cx + r * 1.02} ${cy - r * 0.15} Q${cx + r * 0.55} ${cy - r * 0.75} ${cx - r * 1.02} ${cy - r * 0.1}Z" fill="${hairC}"/>`
    : kind === "mother" ? `<path d="M${cx - r * 1.1} ${cy + r * 0.6} Q${cx - r * 1.2} ${cy - r * 1.25} ${cx} ${cy - r * 1.15} Q${cx + r * 1.2} ${cy - r * 1.25} ${cx + r * 1.1} ${cy + r * 0.6} Q${cx + r * 0.9} ${cy - r * 0.6} ${cx} ${cy - r * 0.75} Q${cx - r * 0.9} ${cy - r * 0.6} ${cx - r * 1.1} ${cy + r * 0.6}Z" fill="${hairC}"/>`
    : `<path d="M${cx - r} ${cy - r * 0.1} Q${cx - r} ${cy - r * 1.2} ${cx} ${cy - r * 1.15} Q${cx + r} ${cy - r * 1.2} ${cx + r} ${cy - r * 0.1} Q${cx} ${cy - r * 0.6} ${cx - r} ${cy - r * 0.1}Z" fill="${hairC}"/>`;
  return `<g>
    <path d="M${cx - r * 2.1} ${cy + r * 3.2} Q${cx - r * 2} ${cy + r * 1.35} ${cx - r * 0.8} ${cy + r * 1.25} L${cx + r * 0.8} ${cy + r * 1.25} Q${cx + r * 2} ${cy + r * 1.35} ${cx + r * 2.1} ${cy + r * 3.2}Z" fill="${body}"/>
    ${kind === "man" ? `<path d="M${cx - r * 0.5} ${cy + r * 1.25} L${cx} ${cy + r * 2} L${cx + r * 0.5} ${cy + r * 1.25}" stroke="#141921" stroke-width="${r * 0.08}" fill="none"/>` : ""}
    <rect x="${cx - r * 0.35}" y="${cy + r * 0.6}" width="${r * 0.7}" height="${r * 0.75}" fill="${skin}"/>
    <ellipse cx="${cx - r * 0.98}" cy="${cy + r * 0.05}" rx="${r * 0.14}" ry="${r * 0.22}" fill="${skin}"/><ellipse cx="${cx + r * 0.98}" cy="${cy + r * 0.05}" rx="${r * 0.14}" ry="${r * 0.22}" fill="${skin}"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.12}" fill="${skin}"/>
    <path d="M${cx} ${cy + r * 0.05} L${cx - r * 0.08} ${cy + r * 0.3} L${cx + r * 0.06} ${cy + r * 0.32}" stroke="#a9765a" stroke-width="${r * 0.04}" fill="none" stroke-linecap="round"/>
    ${hair}${face(cx, cy, r, expr, skin)}
  </g>`;
}

export function truck(x, y, s = 1, color = "#d8d2c6", attr = "") {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${attr}>
    <rect x="0" y="-210" width="330" height="170" rx="8" fill="${color}"/>
    <path d="M330 -150 L410 -150 L450 -100 L450 -40 L330 -40Z" fill="#3b4a5c"/><path d="M345 -140 L400 -140 L430 -100 L345 -100Z" fill="#9fc4e0" opacity=".7"/>
    <rect x="20" y="-190" width="160" height="40" fill="#fff" opacity=".12"/>
    ${[70, 250, 390].map((wx) => `<g class="wheel" transform="translate(${wx} -30)"><circle r="34" fill="#16181c"/><circle r="14" fill="#777"/><rect x="-3" y="-30" width="6" height="22" fill="#999"/></g>`).join("")}
  </g>`;
}

export function crate(x, y, veg, s = 1, attr = "") {
  const r = rng(x * 7 + y);
  const cols = { tomato: "#e0442f", carrot: "#f08a24", cabbage: "#7fbf5a", apple: "#c8322a", potato: "#c9a46a" }[veg];
  const items = Array.from({ length: 9 }, (_, i) => `<circle cx="${30 + (i % 5) * 38 + (Math.floor(i / 5)) * 18}" cy="${-70 - Math.floor(i / 5) * 26 + r() * 6}" r="${20 + r() * 5}" fill="${cols}"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})" ${attr}><g class="veg">${items}</g><rect x="0" y="-70" width="220" height="70" rx="6" fill="#8a5a33"/><rect x="0" y="-48" width="220" height="8" fill="#6b4425"/></g>`;
}
