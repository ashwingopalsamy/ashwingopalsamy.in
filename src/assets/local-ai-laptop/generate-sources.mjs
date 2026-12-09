// Writes the local-AI laptop post's figures: <id>.wide.svg, <id>.compact.svg and <id>.data.json here for
// the inline-figures plugin, plus public/blog/local-ai-laptop/<id>.svg for the .md mirror.
// Run: node src/assets/local-ai-laptop/generate-sources.mjs
// Every figure is complete as a static SVG; src/scripts/post-figures.ts only adds to it (it finds
// the data-* hooks written here). The alt text must equal the post's alt text.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(HERE, "../../../public/blog/local-ai-laptop");

const INK = "var(--ink,#1a1a1a)";
const GHOST = "var(--ghost,#6b6e70)";
const FAINT = "var(--edge-soft,#e8e8e8)";
const CANVAS = "var(--canvas,#ffffff)";

const r = (n) => Math.round(n * 100) / 100;
const text = (x, y, s, { size = 13, fill = INK, anchor = "start", weight = 400 } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="inherit">${s}</text>`;
const halo = (s) => s.replace("<text", `<text stroke="${CANVAS}" stroke-width="3" paint-order="stroke" stroke-linejoin="round"`);
const tag = (s, attrs) => s.replace("<text", `<text ${attrs}`);

function svg(id, layout, w, h, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" data-layout="${layout}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-${layout}-t ${id}-${layout}-d" font-family="ui-sans-serif, system-ui, sans-serif"><title id="${id}-${layout}-t">${title}</title><desc id="${id}-${layout}-d"></desc>${body}</svg>\n`;
}

function emit(id, title, alt, wide, compact) {
  writeFileSync(join(HERE, `${id}.wide.svg`), svg(id, "wide", wide.w, wide.h, title, wide.body));
  writeFileSync(join(HERE, `${id}.compact.svg`), svg(id, "compact", compact.w, compact.h, title, compact.body));
  writeFileSync(join(HERE, `${id}.data.json`), `${JSON.stringify({ id, title, alt }, null, 2)}\n`);
  copyFileSync(join(HERE, `${id}.wide.svg`), join(PUBLIC, `${id}.svg`));
}

mkdirSync(PUBLIC, { recursive: true });

const pill = (x, y, w, h, extra) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(w, 3))}" height="${h}" rx="${h / 2}" ${extra}/>`;

// ---- 1. fit: what fits in memory
const TIERS = [24, 36, 48, 64, 128];
const USABLE = 0.7;
const usable = (t) => r(t * USABLE);
const MODELS = [
  ["Llama 3.1 8B", "Llama 3.1 8B", 4.9, "4.9 GB"],
  ["Qwen3 14B", "Qwen3 14B", 9.3, "9.3 GB"],
  ["Qwen3.5 27B", "Qwen3.5 27B", 17, "about 17 GB"],
  ["Qwen 4 35B-A3B", "Qwen 4", 36, "36 GB"],
  ["Llama 3.3 70B", "Llama 3.3 70B", 43, "about 43 GB"],
  ["gpt-oss-120b", "gpt-oss-120b", 65, "about 65 GB"],
  ["Qwen3.5 122B-A10B", "Qwen3.5 122B", 70, "70 GB"],
];
const MINE_TIER = 24;
const needOf = (size) => TIERS.find((t) => size <= usable(t));
const stateOf = (size, tier) => (size > usable(tier) ? "out" : size > 0.9 * usable(tier) ? "tight" : "fit");

function fit(w, compact) {
  const hdr = 14;
  const top = 32;
  const rowH = compact ? 40 : 30;
  const x0 = compact ? 0 : 170;
  const x1 = compact ? 360 : 520;
  const s = (x1 - x0) / 128;
  const bodyEnd = top + MODELS.length * rowH;
  const axisY = bodyEnd + 2;
  const nameSize = 13;
  let b = "";
  // the selected tier's band, then every tier line with its label
  b += `<rect data-limit-band x="${x0}" y="${top - 6}" width="${r(usable(MINE_TIER) * s)}" height="${r(bodyEnd - top + 6)}" fill="${FAINT}"/>`;
  b += text(0, hdr, "Mac memory, GB", { fill: GHOST, size: 12 });
  for (const t of TIERS) {
    const x = x0 + usable(t) * s;
    const on = t === MINE_TIER;
    b += `<line data-tier-line="${t}" x1="${r(x)}" x2="${r(x)}" y1="${hdr + 6}" y2="${axisY}" stroke="${on ? INK : GHOST}" stroke-width="${on ? 1.5 : 1}"${on ? "" : ' stroke-dasharray="2 4" opacity="0.6"'}/>`;
    b += text(x, hdr, String(t), { size: 12, anchor: "middle", fill: on ? INK : GHOST, weight: on ? 600 : 400 }).replace("<text", `<text data-tier-label="${t}"`);
  }
  MODELS.forEach(([name, short, size, sizeLabel], i) => {
    const y = top + i * rowH;
    const st = stateOf(size, MINE_TIER);
    const need = needOf(size);
    const barLen = size * s;
    const fillOf = st === "out" ? GHOST : INK;
    const opOf = st === "out" ? 0.45 : st === "tight" ? 0.6 : 1;
    const nameFill = st === "out" ? GHOST : INK;
    b += `<g data-fit-row="${short}" data-size="${size}" data-name="${short}" data-state="${st}">`;
    const nameY = compact ? y + 12 : y + 15;
    const barY = compact ? y + 20 : y + 6;
    const barH = compact ? 8 : 10;
    b += tag(text(0, nameY, name, { size: nameSize, fill: nameFill, weight: 500 }), "data-name-text");
    b += pill(x0, barY, barLen, barH, `data-bar fill="${fillOf}" opacity="${opOf}"`);
    const lab = halo(text(x0 + Math.max(barLen, 3) + 8, barY + barH - 0.5, sizeLabel, { size: 12, fill: GHOST }));
    b += lab;
    b += compact
      ? text(w, nameY, `needs ${need} GB`, { size: 12, fill: GHOST, anchor: "end" })
      : text(w, nameY, `${need} GB`, { fill: GHOST, anchor: "end" });
    b += "</g>";
  });
  if (!compact) b += text(w, hdr, "Smallest Mac", { size: 12, fill: GHOST, anchor: "end" });
  // axis
  b += `<line x1="${x0}" x2="${x1}" y1="${axisY}" y2="${axisY}" stroke="${GHOST}" stroke-width="1"/>`;
  [0, 32, 64, 96, 128].forEach((g, i) => {
    const x = x0 + g * s;
    b += text(x, axisY + 16, i === 4 ? "128 GB" : String(g), { size: 11, fill: GHOST, anchor: i === 0 ? "start" : i === 4 ? "end" : "middle" });
  });
  b += text(compact ? 180 : (x0 + x1) / 2, axisY + 32, "Model download size, 4-bit", { size: 11, fill: GHOST, anchor: "middle" });
  // chooser: one cell per Mac
  const cy = axisY + 48;
  const cw = (compact ? 360 : 640) / TIERS.length;
  const ch = 62;
  TIERS.forEach((t, i) => {
    const on = t === MINE_TIER;
    const cx = i * cw + cw / 2;
    b += `<g data-choice="${t}" data-usable="${usable(t)}"><rect x="${r(i * cw)}" y="${cy}" width="${r(cw)}" height="${ch}" fill="transparent"/>`;
    b += tag(text(cx, cy + 22, `${t} GB`, { size: 14, anchor: "middle", fill: on ? INK : GHOST, weight: on ? 600 : 400 }), "data-choice-label");
    b += text(cx, cy + 40, `${usable(t)} usable`, { size: 12, anchor: "middle", fill: GHOST });
    b += text(cx, cy + 56, t === MINE_TIER ? "mine" : "", { size: 12, anchor: "middle", fill: GHOST });
    b += "</g>";
  });
  return { w, h: cy + ch, body: b };
}

emit(
  "fit",
  "What fits in memory",
  "Usable model memory on Macs with 24, 36, 48, 64 and 128 GB, with common 4-bit models placed by size. On 24 GB, models up to about 14B fit. Qwen 4 at 36 GB needs a 64 GB Mac. gpt-oss-120b and Qwen3.5-122B need 128 GB.",
  fit(640, false),
  fit(360, true),
);

// ---- 2. speed is bandwidth
const CHIPS = [
  ["M4 Pro", 273, true],
  ["M5 Pro", 307, false],
  ["M5 Max, 32-core GPU", 460, false],
  ["M5 Max, 40-core GPU", 614, false],
];
const SIZES = [
  [5, "8B"],
  [9, "14B"],
  [17, "27B"],
  [36, "Qwen 4"],
];
const tokens = (bw, gb) => Math.round((0.67 * bw) / gb);
const STATIC_GB = 9;

function speed(w, compact) {
  const top = compact ? 28 : 32;
  const rowH = compact ? 56 : 40;
  const x0 = compact ? 0 : 190;
  const barMax = compact ? 230 : 280;
  const sc = barMax / 614;
  let b = "";
  if (compact) {
    b += tag(text(0, 12, `Memory bandwidth, and estimated tokens a second for a ${STATIC_GB} GB model`, { size: 12, fill: GHOST }), "data-speed-head");
  } else {
    b += text(x0, 14, "Memory bandwidth", { size: 12, fill: GHOST });
    b += tag(text(w, 14, `Estimated tokens a second, ${STATIC_GB} GB model`, { size: 12, fill: GHOST, anchor: "end" }), "data-speed-head");
  }
  CHIPS.forEach(([name, bw, mine], i) => {
    const y = top + i * rowH;
    const mineTag = mine ? `<tspan font-weight="400" fill="${GHOST}"> mine</tspan>` : "";
    const nameEl = `<text x="0" y="${y + (compact ? 14 : 19)}" font-size="14" fill="${INK}" font-weight="500" font-family="inherit">${name}${mineTag}</text>`;
    b += `<g data-chip="${name}" data-bw="${bw}">${nameEl}`;
    const barY = compact ? y + 24 : y + 8;
    const barH = compact ? 10 : 12;
    b += pill(x0, barY, bw * sc, barH, `fill="${INK}"`);
    b += text(x0 + bw * sc + 8, barY + barH - 1, `${bw} GB/s`, { size: 12, fill: GHOST });
    b += tag(text(w, y + (compact ? 14 : 19), `${tokens(bw, STATIC_GB)} tokens/s`, { size: 14, weight: 500, anchor: "end" }), "data-tok");
    b += "</g>";
  });
  const cy = top + CHIPS.length * rowH + (compact ? 10 : 12);
  const cw = compact ? 90 : 112;
  const cx0 = compact ? 0 : 190;
  const ch = 52;
  if (!compact) b += text(0, cy + 22, "Model size, 4-bit", { size: 12, fill: GHOST });
  else b += text(0, cy + 2, "Model size, 4-bit", { size: 12, fill: GHOST });
  const cy2 = compact ? cy + 10 : cy;
  SIZES.forEach(([gb, label], i) => {
    const on = gb === STATIC_GB;
    const mx = cx0 + i * cw + cw / 2;
    b += `<g data-choice="${gb}" data-label="${label}"><rect x="${cx0 + i * cw}" y="${cy2}" width="${cw}" height="${ch}" fill="transparent"/>`;
    b += tag(text(mx, cy2 + 22, `${gb} GB`, { size: 14, anchor: "middle", fill: on ? INK : GHOST, weight: on ? 600 : 400 }), "data-choice-label");
    b += text(mx, cy2 + 40, label, { size: 12, anchor: "middle", fill: GHOST });
    b += "</g>";
  });
  return { w, h: cy2 + ch, body: b };
}

emit(
  "speed",
  "Speed is bandwidth",
  "Memory bandwidth and the estimated writing speed of a 9 GB model. M4 Pro: 273 GB/s, about 20 tokens a second. M5 Pro: 307, about 23. M5 Max with 32 GPU cores: 460, about 34. M5 Max with 40 GPU cores: 614, about 46.",
  speed(640, false),
  speed(360, true),
);

// ---- 3. dense against mixture of experts
const LIT_EXPERT = 9; // which of the 24 experts is lit in the static picture

function experts(w, compact) {
  const pitch = compact ? 14 : 16;
  const cell = compact ? 10 : 12;
  const perExpert = 5;
  const nExperts = 24;
  const perRow = compact ? 4 : 3;
  const gx = compact ? 12 : 16;
  const gy = compact ? 8 : 10;
  const stripW = perExpert * pitch - (pitch - cell);
  const moeW = perRow * stripW + (perRow - 1) * gx;
  const moeRows = nExperts / perRow;
  const moeH = moeRows * cell + (moeRows - 1) * (pitch - cell + gy);
  const denseCols = 10;
  const denseRows = 7;
  const denseW = denseCols * pitch - (pitch - cell);
  const denseH = denseRows * pitch - (pitch - cell);
  const cellEl = (x, y, lit, extra = "") =>
    `<rect ${extra} x="${r(x)}" y="${r(y)}" width="${cell}" height="${cell}" rx="2" fill="${lit ? INK : GHOST}" opacity="${lit ? 1 : 0.3}"/>`;
  let b = "";
  const dx = compact ? 0 : 0;
  const mx = compact ? 0 : w - moeW - 20;
  const dy = compact ? 4 : 4;
  const moeTop = compact ? dy + denseH + 18 + 38 + 22 : dy;
  // dense
  b += `<g data-panel="dense" data-say="Dense: every one of the 70 billion weights is read for each token."><rect x="${dx - 4}" y="0" width="${(compact ? w : denseW + 40) + 8}" height="${dy + denseH + 18 + 38}" fill="transparent"/>`;
  for (let i = 0; i < 70; i += 1) b += cellEl(dx + (i % denseCols) * pitch, dy + Math.floor(i / denseCols) * pitch, true, 'data-cell="dense"');
  const dl = dy + denseH + 22;
  b += text(dx, dl + 4, "Dense 70B", { size: 14, weight: 500 });
  b += tag(text(dx, dl + 24, "reads 70B per token", { size: 13, fill: GHOST }), "data-dense-note");
  b += "</g>";
  // mixture of experts
  const moeBox = compact
    ? `<rect x="-4" y="${moeTop - 4}" width="${w + 8}" height="${moeH + 8 + 18 + 38}" fill="transparent"/>`
    : `<rect x="${mx - 8}" y="0" width="${moeW + 16}" height="${dy + moeH + 18 + 38}" fill="transparent"/>`;
  b += `<g data-panel="moe" data-say="Mixture of experts: only a few of the 120 billion weights are read for each token.">${moeBox}`;
  for (let e = 0; e < nExperts; e += 1) {
    const ex = mx + (e % perRow) * (stripW + gx);
    const ey = moeTop + Math.floor(e / perRow) * (pitch + gy);
    const lit = e === LIT_EXPERT;
    b += `<g data-expert="${e}">`;
    for (let c = 0; c < perExpert; c += 1) b += cellEl(ex + c * pitch, ey, lit, 'data-cell="moe"');
    b += "</g>";
  }
  const ml = moeTop + moeH + 22;
  b += text(mx, ml + 4, "Mixture of experts, 120B", { size: 14, weight: 500 });
  b += text(mx, ml + 24, "reads about 5B per token", { size: 13, fill: GHOST });
  b += "</g>";
  const h = compact ? ml + 24 + 8 : Math.max(dl + 24, ml + 24) + 8;
  return { w, h, body: b };
}

emit(
  "experts",
  "Dense and mixture of experts",
  "A dense 70B model reads all 70 billion weights for every token. A mixture-of-experts model with 120 billion weights reads about 5 billion per token, so it writes faster even though it is larger.",
  experts(640, false),
  experts(360, true),
);

// ---- 4. hours for my runs
const RUNS = [
  ["Llama 3.1 8B", "Llama 3.1 8B", 11, 4],
  ["Qwen3 14B", "Qwen3 14B", 23, 8],
  ["Gemma 4 12B", "Gemma 4 12B", 20, 7],
  ["Qwen3 14B paper run (MLX)", "Qwen3 14B paper run (MLX)", 62, 25],
];

function runs(w, compact) {
  const top = compact ? 34 : 38;
  const rowH = compact ? 72 : 56;
  const x0 = compact ? 0 : 200;
  const sc = (compact ? 190 : 290) / 62;
  let b = "";
  // legend
  const lg = (x, filled, label) =>
    (filled ? pill(x, 4, 18, 10, `fill="${INK}"`) : pill(x + 0.75, 4.75, 16.5, 8.5, `fill="none" stroke="${INK}" stroke-width="1.5"`)) +
    text(x + 26, 13.5, label, { size: 12, fill: GHOST });
  b += lg(x0, true, "M4 Pro, measured") + lg(x0 + (compact ? 150 : 170), false, "M5 Max, estimate");
  RUNS.forEach(([name, short, hrs, est], i) => {
    const y = top + i * rowH;
    const say = `${name}: ${hrs} hours measured on my M4 Pro, about ${est} estimated on an M5 Max.`;
    b += `<g data-row="${short}" data-say="${say}"><rect x="0" y="${y - 6}" width="${w}" height="${rowH - 4}" fill="transparent"/>`;
    const nameY = compact ? y + 12 : y + 20;
    b += text(0, nameY, name, { size: 14, weight: 500 });
    const m = compact ? y + 22 : y + 4;
    const e = compact ? y + 40 : y + 24;
    const bh = compact ? 10 : 14;
    b += `<g data-run-bars>` + pill(x0, m, hrs * sc, bh, `data-bar fill="${INK}"`);
    b += pill(x0 + 0.75, e + 0.75, Math.max(est * sc - 1.5, 3), bh - 1.5, `data-bar fill="none" stroke="${INK}" stroke-width="1.5"`) + "</g>";
    b += `<g data-run-labels>` + text(x0 + hrs * sc + 8, m + bh - 1, `${hrs} hours`, { size: 13 });
    b += text(x0 + est * sc + 8, e + bh - 1, `about ${est} hours, estimate`, { size: 13, fill: GHOST }) + "</g>";
    b += "</g>";
  });
  return { w, h: top + RUNS.length * rowH - 12, body: b };
}

emit(
  "runs",
  "Hours for my runs, M4 Pro and M5 Max",
  "Hours for my runs on an M4 Pro against estimates for an M5 Max. Llama 3.1 8B: 11 to about 4. Qwen3 14B: 23 to about 8. Gemma 4 12B: 20 to about 7. The Qwen3 14B paper run: 62 to about 25.",
  runs(640, false),
  runs(360, true),
);
