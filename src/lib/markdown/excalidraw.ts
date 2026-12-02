/**
 * excalidraw - one Excalidraw scene, drawn at build time as one inline SVG.
 *
 * A scene is the app's own `.excalidraw` file (it opens and saves at
 * excalidraw.com unchanged). Strokes come from roughjs, the library the app
 * draws with, seeded from each element's `seed`, so a file always yields the
 * same SVG.
 *
 * The SVG names no colour and no typeface, so one SVG serves both themes and
 * any future face:
 *   - every colour must be a palette entry below. It becomes a role class:
 *     `s-<role>` sets `color` on an element's group (strokes and text draw in
 *     currentColor), `f-<role>` fills a shape and `h-<role>` strokes its
 *     hachure. prose.css maps the roles to site tokens;
 *   - labels inherit the page font. The advance table below is used only to
 *     size the canvas around free text, never to place a glyph.
 *
 * Anything that cannot be drawn faithfully (a colour outside the palette, an
 * image, freehand) throws a SceneError naming the file and the element: a
 * diagram never silently loses a part.
 *
 * Every scene draws on one canvas, CANVAS_WIDTH wide, with its drawing
 * centred on it, so every diagram scales by the same factor in a column
 * narrower than that (a phone's) and a label is one size in all of them.
 *
 * Deliberate departures from the app: arrowheads are half its size, a
 * diamond's vertices sit on exact halves (the app nudges them 1px), text
 * sits centred on its line box by cap height instead of the app's font
 * metrics, and a curved line is drawn once, smooth through its exact points,
 * its ends bent like the rest of it (see `spline`). The geometry otherwise
 * follows the app's renderer.
 */
import rough from "roughjs";
import type { Drawable, Op, Options, ResolvedOptions } from "roughjs/bin/core";

export type Role = "ink" | "muted" | "accent" | "ok" | "warn" | "danger";
/** `canvas` is the page itself: a white fill in the app, an opaque cover on the site. */
export type FillRole = Exclude<Role, "ink"> | "canvas";

/** Stroke and text colours: the app's stroke picks, plus its mid gray. */
export const STROKE_ROLES: Readonly<Record<string, Role>> = {
  "#1e1e1e": "ink",
  "#868e96": "muted",
  "#1971c2": "accent",
  "#2f9e44": "ok",
  "#f08c00": "warn",
  "#e03131": "danger",
};

/**
 * Fill colours: the app's background picks, plus its light gray and its
 * white. The tints are see-through; white is the page's own colour, so a
 * shape filled with it covers whatever is drawn behind it.
 */
export const FILL_ROLES: Readonly<Record<string, FillRole>> = {
  "#e9ecef": "muted",
  "#a5d8ff": "accent",
  "#b2f2bb": "ok",
  "#ffec99": "warn",
  "#ffc9c9": "danger",
  "#ffffff": "canvas",
};

/** The one canvas width every scene draws on (CSS px at natural size). */
export const CANVAS_WIDTH = 384;

interface SceneElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
  strokeColor: string;
  backgroundColor: string;
  fillStyle: string;
  strokeWidth: number;
  strokeStyle: string;
  roughness: number;
  opacity: number;
  roundness: { type: number; value?: number } | null;
  seed: number;
  isDeleted?: boolean;
  points?: [number, number][];
  startArrowhead?: string | null;
  endArrowhead?: string | null;
  elbowed?: boolean;
  text?: string;
  fontSize?: number;
  textAlign?: string;
  verticalAlign?: string;
  containerId?: string | null;
  lineHeight?: number;
}

export class SceneError extends Error {
  constructor(file: string, message: string, el?: { type: string; id: string }) {
    super(`[scenes] ${file}${el ? ` (${el.type} "${el.id}")` : ""}: ${message}`);
    this.name = "SceneError";
  }
}

const DRAWN = new Set(["rectangle", "ellipse", "diamond", "line", "arrow", "text"]);
/** Frames only group things in the app; their contents draw as usual. */
const IGNORED = new Set(["frame", "magicframe"]);
const FILL_STYLES = new Set(["solid", "hachure", "cross-hatch", "zigzag"]);
const STROKE_STYLES = new Set(["solid", "dashed", "dotted"]);
/** size along the shaft and half-angle (degrees), half the app's sizes */
const HEADS: Readonly<Record<string, { size: number; angle: number }>> = {
  arrow: { size: 12.5, angle: 20 },
  bar: { size: 7.5, angle: 90 },
  triangle: { size: 7.5, angle: 25 },
  triangle_outline: { size: 7.5, angle: 25 },
  dot: { size: 7.5, angle: 0 },
  circle: { size: 7.5, angle: 0 },
  circle_outline: { size: 7.5, angle: 0 },
  diamond: { size: 6, angle: 25 },
  diamond_outline: { size: 6, angle: 25 },
};
/** Bound text keeps this far from its container's edge (the app's value). */
const TEXT_PADDING = 5;
/** Half a cap height, in em: puts a line's capitals on its line box's centre. */
const HALF_CAP = 0.355;
/** Room past the ink for antialiasing. The canvas hugs what is drawn (every
 *  rough control point, half a stroke out), so a label or a box at its edge
 *  lines up with the prose beside the figure when it fills the column. */
const BLEED = 0.5;

/* Geist advances (1/1000 em) for printable ASCII, from code point 32. */
const ASCII_ADVANCE = [
  250, 213, 346, 478, 629, 802, 620, 178, 274, 274, 430, 558, 201, 419, 201, 480, 663, 384, 619, 613, 615, 626, 593, 524,
  604, 593, 297, 297, 544, 540, 544, 559, 906, 668, 680, 703, 694, 603, 590, 700, 713, 270, 597, 640, 580, 877, 743, 739,
  650, 733, 672, 640, 552, 689, 667, 945, 606, 576, 544, 347, 455, 347, 426, 557, 248, 551, 595, 546, 595, 561, 395, 594,
  581, 244, 260, 590, 267, 877, 581, 573, 595, 595, 379, 520, 392, 575, 536, 819, 585, 537, 537, 389, 264, 389, 523,
];
const OTHER_ADVANCE: Readonly<Record<string, number>> = {
  "→": 1075, "←": 1075, "·": 201, "≤": 590, "≥": 590, "×": 502, "…": 571, "—": 907, "–": 591, "’": 203, "“": 368, "”": 368,
};

function advance(line: string, size: number): number {
  let em = 0;
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    em += code >= 32 && code < 127 ? ASCII_ADVANCE[code - 32] : (OTHER_ADVANCE[ch] ?? 600);
  }
  return (em / 1000) * size;
}

const gen = rough.generator();
const num = (n: number) => String(Math.round(n * 100) / 100);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lower = (c: unknown) => (typeof c === "string" ? c.toLowerCase() : "");
const transparent = (c: unknown) => lower(c) === "transparent" || c === "";

type Point = [number, number];

function rotate([x, y]: Point, [cx, cy]: Point, rad: number): Point {
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [(x - cx) * cos - (y - cy) * sin + cx, (x - cx) * sin + (y - cy) * cos + cy];
}

/* ---- validation ----------------------------------------------------- */

function check(file: string, el: SceneElement): void {
  const fail = (message: string): never => {
    throw new SceneError(file, message, el);
  };
  if (!DRAWN.has(el.type)) {
    fail(`"${el.type}" elements are not supported; draw it with rectangles, ellipses, diamonds, lines, arrows and text`);
  }
  if (![el.x, el.y, el.width, el.height].every(Number.isFinite)) fail("x, y, width and height must be numbers");
  if (!transparent(el.strokeColor) && !STROKE_ROLES[lower(el.strokeColor)]) {
    fail(`stroke colour ${el.strokeColor} is not in the palette (${Object.keys(STROKE_ROLES).join(", ")})`);
  }
  if (!STROKE_STYLES.has(el.strokeStyle)) fail(`stroke style "${el.strokeStyle}" is not solid, dashed or dotted`);
  if (!(el.strokeWidth > 0)) fail("strokeWidth must be a positive number");
  if (fills(el)) {
    if (!FILL_ROLES[lower(el.backgroundColor)]) {
      fail(`background colour ${el.backgroundColor} is not in the palette (transparent, ${Object.keys(FILL_ROLES).join(", ")})`);
    }
    if (!FILL_STYLES.has(el.fillStyle)) fail(`fill style "${el.fillStyle}" is not solid, hachure or cross-hatch`);
    if (FILL_ROLES[lower(el.backgroundColor)] === "canvas" && el.fillStyle !== "solid") {
      fail("a white fill only covers what is behind it; give it fill style solid");
    }
  }
  if (el.type === "line" || el.type === "arrow") {
    const ok = Array.isArray(el.points) && el.points.length >= 2 &&
      el.points.every((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (!ok) fail("a line or arrow needs at least two [x, y] points");
  }
  if (el.type === "arrow") {
    for (const head of [el.startArrowhead, el.endArrowhead]) {
      if (head != null && !HEADS[head]) fail(`arrowhead "${head}" is not supported (${Object.keys(HEADS).join(", ")} or none)`);
    }
  }
  if (el.type === "text") {
    if (typeof el.text !== "string") fail("text has no string `text`");
    if (!(Number(el.fontSize) > 0)) fail("text needs a positive fontSize");
  }
}

/** Does this element draw its background? (Arrows and open lines never do.) */
function fills(el: SceneElement): boolean {
  if (transparent(el.backgroundColor)) return false;
  if (el.type === "rectangle" || el.type === "ellipse" || el.type === "diamond") return true;
  return el.type === "line" && isLoop(el.points ?? []);
}

function isLoop(points: Point[]): boolean {
  if (points.length < 3) return false;
  const [a, b] = [points[0], points[points.length - 1]];
  return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 8;
}

/* ---- rough geometry (after the app's element/shape.ts) ----------------- */

function roughness(el: SceneElement): number {
  const max = Math.max(el.width, el.height);
  const min = Math.min(el.width, el.height);
  const linear = el.type === "line" || el.type === "arrow";
  if ((min >= 20 && max >= 50) || min >= 15 || (linear && max >= 50)) return el.roughness;
  return Math.min(el.roughness / (max < 10 ? 3 : 2), 2.5);
}

function options(el: SceneElement, continuous: boolean): Options {
  const solid = el.strokeStyle === "solid";
  const o: Options = {
    seed: el.seed,
    roughness: roughness(el),
    // non-solid strokes draw once, so they are a touch wider to read as solid ones
    strokeWidth: solid ? el.strokeWidth : el.strokeWidth + 0.5,
    disableMultiStroke: !solid,
    fillWeight: el.strokeWidth / 2,
    hachureGap: el.strokeWidth * 4,
    preserveVertices: continuous || el.roughness < 2,
    // colour is applied by role; these only switch the stroke and fill on and off
    stroke: transparent(el.strokeColor) ? "none" : "currentColor",
  };
  if (fills(el)) {
    o.fill = "currentColor";
    o.fillStyle = el.fillStyle;
  }
  if (el.type === "ellipse") o.curveFitting = 1;
  return o;
}

function cornerRadius(side: number, el: SceneElement): number {
  if (el.roundness?.type === 1 || el.roundness?.type === 2) return side * 0.25;
  if (el.roundness?.type === 3) {
    const fixed = el.roundness.value ?? 32;
    return side <= fixed / 0.25 ? side * 0.25 : fixed;
  }
  return 0;
}

function shape(el: SceneElement): Drawable {
  const { width: w, height: h } = el;
  if (el.type === "rectangle") {
    if (!el.roundness) return gen.rectangle(0, 0, w, h, options(el, false));
    const r = cornerRadius(Math.min(w, h), el);
    return gen.path(
      `M ${r} 0 L ${w - r} 0 Q ${w} 0, ${w} ${r} L ${w} ${h - r} Q ${w} ${h}, ${w - r} ${h} ` +
        `L ${r} ${h} Q 0 ${h}, 0 ${h - r} L 0 ${r} Q 0 0, ${r} 0`,
      options(el, true),
    );
  }
  if (el.type === "diamond") {
    const [tx, ty, rx, ry, bx, by, lx, ly] = [w / 2, 0, w, h / 2, w / 2, h, 0, h / 2];
    if (!el.roundness) return gen.polygon([[tx, ty], [rx, ry], [bx, by], [lx, ly]], options(el, false));
    const v = cornerRadius(Math.abs(tx - lx), el);
    const hz = cornerRadius(Math.abs(ry - ty), el);
    return gen.path(
      `M ${tx + v} ${ty + hz} L ${rx - v} ${ry - hz} C ${rx} ${ry}, ${rx} ${ry}, ${rx - v} ${ry + hz} ` +
        `L ${bx + v} ${by - hz} C ${bx} ${by}, ${bx} ${by}, ${bx - v} ${by - hz} ` +
        `L ${lx + v} ${ly + hz} C ${lx} ${ly}, ${lx} ${ly}, ${lx + v} ${ly - hz} ` +
        `L ${tx - v} ${ty + hz} C ${tx} ${ty}, ${tx} ${ty}, ${tx + v} ${ty + hz}`,
      options(el, true),
    );
  }
  return gen.ellipse(w / 2, h / 2, w, h, options(el, false));
}

const horizontal = (a: Point, b: Point) => {
  const [x, y] = [a[0] - b[0], a[1] - b[1]];
  return x > Math.abs(y) || x <= -Math.abs(y);
};

/** The app's elbow path: straight runs joined by quadratic corners. */
function elbowPath(points: Point[], radius: number): string {
  const sub: Point[] = [];
  for (let i = 1; i < points.length - 1; i += 1) {
    const [prev, p, next] = [points[i - 1], points[i], points[i + 1]];
    const corner = Math.min(radius, Math.hypot(next[0] - p[0], next[1] - p[1]) / 2, Math.hypot(prev[0] - p[0], prev[1] - p[1]) / 2);
    if (horizontal(p, prev)) sub.push([prev[0] < p[0] ? p[0] - corner : p[0] + corner, p[1]]);
    else sub.push([p[0], prev[1] < p[1] ? p[1] - corner : p[1] + corner]);
    sub.push(p);
    if (horizontal(next, p)) sub.push([next[0] < p[0] ? p[0] - corner : p[0] + corner, p[1]]);
    else sub.push([p[0], next[1] < p[1] ? p[1] - corner : p[1] + corner]);
  }
  const d = [`M ${points[0][0]} ${points[0][1]}`];
  for (let i = 0; i < sub.length; i += 3) {
    d.push(`L ${sub[i][0]} ${sub[i][1]}`, `Q ${sub[i + 1][0]} ${sub[i + 1][1]}, ${sub[i + 2][0]} ${sub[i + 2][1]}`);
  }
  const last = points[points.length - 1];
  d.push(`L ${last[0]} ${last[1]}`);
  return d.join(" ");
}

/**
 * A curved line: the app's curve (a Catmull-Rom spline through every point, at
 * its tension) without the app's jitter, stroked once. The app nudges each
 * point at random before fitting, which makes dense points (an arc around a
 * ring) lumpy and lifts the ends off their points, and it doubles each end
 * point, which straightens the curve into its ends. Here the curve passes
 * through every point exactly, and each end carries on the bend of the three
 * points nearest it, so an arc stays round to its tip.
 */
function spline(points: Point[], o: Options): Drawable {
  const n = points.length;
  /** the point before `a` on the curve through a, b, c */
  const before = (a: Point, b: Point, c: Point): Point => [3 * a[0] - 3 * b[0] + c[0], 3 * a[1] - 3 * b[1] + c[1]];
  const p = n > 2
    ? [before(points[0], points[1], points[2]), ...points, before(points[n - 1], points[n - 2], points[n - 3])]
    : [points[0], ...points, points[n - 1]];
  const ops: Op[] = [{ op: "move", data: [p[1][0], p[1][1]] }];
  for (let i = 1; i + 2 < p.length; i += 1) {
    const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    ops.push({
      op: "bcurveTo",
      data: [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]],
    });
  }
  return { shape: "curve", options: o as ResolvedOptions, sets: [{ type: "path", ops }] };
}

function linear(el: SceneElement): Drawable {
  const points = el.points as Point[];
  if (el.type === "arrow" && el.elbowed) return gen.path(elbowPath(points, 16), options(el, true));
  const o = options(el, false);
  if (!el.roundness) return o.fill ? gen.polygon(points, o) : gen.linearPath(points, o);
  // a filled loop keeps the app's curve, whose fill roughjs draws
  return o.fill ? gen.curve(points, o) : spline(points, o);
}

/** Where an arrowhead sits and which way it points, from the drawn curve. */
function headPoints(el: SceneElement, body: Drawable, end: "start" | "end", head: string): number[] | null {
  const ops: Op[] = (body.sets.find((s) => s.type === "path") ?? body.sets[0])?.ops ?? [];
  const points = el.points as Point[];
  const index = end === "start" ? 1 : ops.length - 1;
  let tip: Point;
  let toward: Point;
  const op = ops[index];
  const prev = ops[index - 1];
  if (op?.op === "bcurveTo" && op.data.length === 6 && prev) {
    const p3: Point = [op.data[4], op.data[5]];
    const p2: Point = [op.data[2], op.data[3]];
    const p1: Point = [op.data[0], op.data[1]];
    const p0: Point = prev.op === "move" ? [prev.data[0], prev.data[1]] : prev.op === "bcurveTo" ? [prev.data[4], prev.data[5]] : [0, 0];
    // a point 30% back along the last curve gives the direction the shaft arrives from
    const at = (t: number, i: 0 | 1) =>
      (1 - t) ** 3 * p3[i] + 3 * t * (1 - t) ** 2 * p2[i] + 3 * t ** 2 * (1 - t) * p1[i] + p0[i] * t ** 3;
    tip = end === "start" ? p0 : p3;
    toward = [at(0.3, 0), at(0.3, 1)];
  } else {
    const n = points.length;
    tip = end === "start" ? points[0] : points[n - 1];
    toward = end === "start" ? points[1] : points[n - 2];
  }
  const distance = Math.hypot(tip[0] - toward[0], tip[1] - toward[1]);
  if (!distance) return null;
  const [nx, ny] = [(tip[0] - toward[0]) / distance, (tip[1] - toward[1]) / distance];
  const [c, p] = end === "end" ? [points[points.length - 1], points[points.length - 2]] : [points[0], points[1]];
  const segment = Math.hypot(c[0] - p[0], c[1] - p[1]);
  const { size, angle } = HEADS[head];
  const length = Math.min(size, segment * (head.startsWith("diamond") ? 0.25 : 0.5));
  const back: Point = [tip[0] - nx * length, tip[1] - ny * length];
  if (head === "dot" || head === "circle" || head === "circle_outline") {
    return [tip[0], tip[1], Math.hypot(back[0] - tip[0], back[1] - tip[1]) + el.strokeWidth - 2];
  }
  const a = rotate(back, tip, (-angle * Math.PI) / 180);
  const b = rotate(back, tip, (angle * Math.PI) / 180);
  if (head.startsWith("diamond")) {
    const far: Point = [tip[0] - nx * length * 2, tip[1] - ny * length * 2];
    return [tip[0], tip[1], a[0], a[1], far[0], far[1], b[0], b[1]];
  }
  return [tip[0], tip[1], a[0], a[1], b[0], b[1]];
}

/** Arrowheads stay solid whatever the shaft's dash, and barely wobble. */
function heads(el: SceneElement, body: Drawable, ink: Point[]): string {
  let out = "";
  for (const end of ["start", "end"] as const) {
    const head = end === "start" ? el.startArrowhead : el.endArrowhead;
    if (head == null) continue;
    const pts = headPoints(el, body, end, head);
    if (!pts) continue;
    const base = options(el, false);
    delete base.fill;
    const rough = Math.min(1, base.roughness ?? 0);
    if (head === "dot" || head === "circle" || head === "circle_outline") {
      const d = gen.circle(pts[0], pts[1], pts[2], { ...base, roughness: Math.min(0.5, rough), fill: "currentColor", fillStyle: "solid" });
      out += sets(d, el, head === "circle_outline" ? "canvas" : "stroke", ink, "");
    } else if (head.startsWith("triangle") || head.startsWith("diamond")) {
      const poly: Point[] = [];
      for (let i = 0; i < pts.length; i += 2) poly.push([pts[i], pts[i + 1]]);
      poly.push([pts[0], pts[1]]);
      const d = gen.polygon(poly, { ...base, roughness: rough, fill: "currentColor", fillStyle: "solid" });
      out += sets(d, el, head.endsWith("_outline") ? "canvas" : "stroke", ink, "");
    } else {
      const o = { ...base, roughness: rough };
      const dash = el.strokeStyle === "dotted" ? `1.5 ${6 + el.strokeWidth - 2}` : "";
      out += sets(gen.line(pts[2], pts[3], pts[0], pts[1], o), el, null, ink, dash);
      out += sets(gen.line(pts[4], pts[5], pts[0], pts[1], o), el, null, ink, dash);
    }
  }
  return out;
}

function dashArray(el: SceneElement): string {
  if (el.strokeStyle === "dashed") return `8 ${8 + el.strokeWidth}`;
  if (el.strokeStyle === "dotted") return `1.5 ${6 + el.strokeWidth}`;
  return "";
}

/**
 * A drawable's op sets as SVG paths. Strokes draw in currentColor (the group's
 * role); a fill takes the element's fill role, or the stroke colour for a
 * solid arrowhead, or the canvas for an outlined one.
 */
function sets(d: Drawable, el: SceneElement, fill: "stroke" | "canvas" | null, ink: Point[], dash = dashArray(el)): string {
  const role = fill ? null : FILL_ROLES[lower(el.backgroundColor)];
  let out = "";
  for (const set of d.sets) {
    // a Bezier stays inside its control points, so they bound the ink
    for (const op of set.ops) for (let i = 0; i < op.data.length; i += 2) ink.push([op.data[i], op.data[i + 1]]);
    const path = gen.opsToPath(set, 2);
    if (set.type === "path") {
      out += `<path d="${path}" stroke="currentColor" stroke-width="${num(d.options.strokeWidth)}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    } else if (set.type === "fillPath") {
      if (fill === "stroke") out += `<path d="${path}" fill="currentColor"/>`;
      else if (fill === "canvas") out += `<path class="f-canvas" d="${path}"/>`;
      else if (role) out += `<path class="f-${role}" d="${path}"/>`;
    } else if (set.type === "fillSketch" && role) {
      out += `<path class="h-${role}" d="${path}" stroke-width="${num(d.options.fillWeight)}"/>`;
    }
  }
  return out;
}

/* ---- text ------------------------------------------------------------ */

interface Placed {
  /** anchor x, top of the first line box, line box height, text-anchor */
  x: number;
  top: number;
  lh: number;
  anchor: "start" | "middle" | "end";
  lines: string[];
  size: number;
}

/** The middle of an arrow, where the app puts its label. */
function midpoint(el: SceneElement): Point {
  const p = el.points as Point[];
  const n = p.length;
  if (n % 2 === 1) return [el.x + p[(n - 1) / 2][0], el.y + p[(n - 1) / 2][1]];
  const [a, b] = [p[n / 2 - 1], p[n / 2]];
  return [el.x + (a[0] + b[0]) / 2, el.y + (a[1] + b[1]) / 2];
}

function place(t: SceneElement, container: SceneElement | undefined): Placed {
  const size = Number(t.fontSize);
  const lh = size * (t.lineHeight ?? 1.25);
  const lines = (t.text as string).split("\n");
  const height = lines.length * lh;
  const anchor = t.textAlign === "left" ? "start" : t.textAlign === "right" ? "end" : "middle";
  if (container && (container.type === "arrow" || container.type === "line")) {
    const [x, y] = midpoint(container);
    return { x, top: y - height / 2, lh, anchor: "middle", lines, size };
  }
  if (container) {
    // the app's inset: wider for an ellipse or a diamond, whose corners hold no text
    let [ox, oy] = [TEXT_PADDING, TEXT_PADDING];
    if (container.type === "ellipse") {
      ox += (container.width / 2) * (1 - Math.SQRT2 / 2);
      oy += (container.height / 2) * (1 - Math.SQRT2 / 2);
    } else if (container.type === "diamond") {
      ox += container.width / 4;
      oy += container.height / 4;
    }
    const x = anchor === "start" ? container.x + ox : anchor === "end" ? container.x + container.width - ox : container.x + container.width / 2;
    const top = t.verticalAlign === "top" ? container.y + oy
      : t.verticalAlign === "bottom" ? container.y + container.height - oy - height
      : container.y + container.height / 2 - height / 2;
    return { x, top, lh, anchor, lines, size };
  }
  const x = anchor === "start" ? t.x : anchor === "end" ? t.x + t.width : t.x + t.width / 2;
  return { x, top: t.y, lh, anchor, lines, size };
}

/** The box a placed text covers, measured in the page face. */
function textBox(p: Placed): [number, number, number, number] {
  const width = Math.max(...p.lines.map((l) => advance(l, p.size)));
  const left = p.anchor === "start" ? p.x : p.anchor === "end" ? p.x - width : p.x - width / 2;
  return [left, p.top, width, p.lines.length * p.lh];
}

function drawText(p: Placed): string {
  const anchor = p.anchor === "start" ? "" : ` text-anchor="${p.anchor}"`;
  let out = "";
  p.lines.forEach((line, i) => {
    if (!line) return;
    const baseline = p.top + i * p.lh + p.lh / 2 + HALF_CAP * p.size;
    out += `<text x="${num(p.x)}" y="${num(baseline)}"${anchor}>${esc(line)}</text>`;
  });
  return out ? `<g font-size="${num(p.size)}" fill="currentColor">${out}</g>` : "";
}

/* ---- scene ----------------------------------------------------------- */

export interface RenderedScene {
  svg: string;
  width: number;
  height: number;
}

/**
 * @param source the `.excalidraw` file's text
 * @param file   its path, for error messages
 * @param label  the accessible description (the Markdown alt text)
 * @param id     unique on the page; prefixes the SVG's internal ids
 */
export function renderScene(source: string, file: string, label: string, id: string): RenderedScene {
  let scene: { type?: unknown; elements?: unknown };
  try {
    scene = JSON.parse(source);
  } catch (error) {
    throw new SceneError(file, `not valid JSON (${(error as Error).message})`);
  }
  if (scene?.type !== "excalidraw" || !Array.isArray(scene.elements)) {
    throw new SceneError(file, 'not an Excalidraw scene (expected { "type": "excalidraw", "elements": [...] })');
  }
  const elements = (scene.elements as SceneElement[]).filter((el) => el && !el.isDeleted && !IGNORED.has(el.type));
  const byId = new Map(elements.map((el) => [el.id, el]));
  for (const el of elements) check(file, el);
  const labels = new Map<string, Placed>();
  for (const el of elements) {
    // text whose container is gone draws where it stands, as the app does
    if (el.type === "text" && el.containerId && byId.has(el.containerId)) labels.set(el.containerId, place(el, byId.get(el.containerId)));
  }

  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = ([x, y]: Point, margin: number) => {
    minX = Math.min(minX, x - margin);
    minY = Math.min(minY, y - margin);
    maxX = Math.max(maxX, x + margin);
    maxY = Math.max(maxY, y + margin);
  };

  const defs: string[] = [];
  const body: string[] = [];
  elements.forEach((el, index) => {
    const angle = el.angle ?? 0;
    const role = transparent(el.strokeColor) ? null : STROKE_ROLES[lower(el.strokeColor)];
    const attrs = (center: Point, translate: Point | null) => {
      const t = [
        translate ? `translate(${num(translate[0])} ${num(translate[1])})` : "",
        angle ? `rotate(${num((angle * 180) / Math.PI)} ${num(center[0])} ${num(center[1])})` : "",
      ].filter(Boolean).join(" ");
      return `${role ? ` class="s-${role}"` : ""}${t ? ` transform="${t}"` : ""}` +
        `${el.opacity < 100 ? ` opacity="${num(el.opacity / 100)}"` : ""}`;
    };
    /** a point in the element's own frame, placed in the scene */
    const at = (p: Point, center: Point): Point => {
      const [x, y] = rotate(p, center, angle);
      return [el.x + x, el.y + y];
    };

    if (el.type === "text") {
      const container = el.containerId ? byId.get(el.containerId) : undefined;
      const placed = container ? (labels.get(container.id) as Placed) : place(el, undefined);
      const [left, top, w, h] = textBox(placed);
      if (!container || container.type === "arrow" || container.type === "line") {
        for (const corner of [[left, top], [left + w, top], [left, top + h], [left + w, top + h]] as Point[]) {
          grow(rotate(corner, [left + w / 2, top + h / 2], angle), BLEED);
        }
      }
      const text = drawText(placed);
      if (text) body.push(`<g${attrs([left + w / 2, top + h / 2], null)}>${text}</g>`);
      return;
    }

    if (el.type === "line" || el.type === "arrow") {
      const points = el.points as Point[];
      const xs = points.map((p) => p[0]);
      const ys = points.map((p) => p[1]);
      const center: Point = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      const ink: Point[] = [];
      const drawable = linear(el);
      let shaft = sets(drawable, el, null, ink);
      const label = labels.get(el.id);
      if (label && shaft) {
        // the label sits on the line; cut the line away beneath it
        const [left, top, w, h] = textBox(label);
        const mask = `${id}-m${index}`;
        defs.push(
          `<mask id="${mask}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19998" height="19998">` +
            `<rect x="-9999" y="-9999" width="19998" height="19998" fill="white"/>` +
            `<rect x="${num(left - el.x - 4)}" y="${num(top - el.y - 2)}" width="${num(w + 8)}" height="${num(h + 4)}" rx="4" fill="black"/>` +
            `</mask>`,
        );
        shaft = `<g mask="url(#${mask})">${shaft}</g>`;
      }
      const head = el.type === "arrow" ? heads(el, drawable, ink) : "";
      for (const p of ink) grow(at(p, center), el.strokeWidth / 2 + BLEED);
      body.push(`<g${attrs(center, [el.x, el.y])}>${shaft}${head}</g>`);
      return;
    }

    const center: Point = [el.width / 2, el.height / 2];
    const ink: Point[] = [];
    const drawn = sets(shape(el), el, null, ink);
    for (const p of ink) grow(at(p, center), el.strokeWidth / 2 + BLEED);
    body.push(`<g${attrs(center, [el.x, el.y])}>${drawn}</g>`);
  });

  if (!Number.isFinite(minX)) throw new SceneError(file, "the scene draws nothing");
  if (maxX - minX > CANVAS_WIDTH) {
    throw new SceneError(file, `the drawing is ${num(maxX - minX)} wide; every scene is drawn on a ${CANVAS_WIDTH}-wide canvas`);
  }
  // the canvas is always CANVAS_WIDTH wide, the drawing centred on it; height hugs the ink
  const x = (minX + maxX) / 2 - CANVAS_WIDTH / 2;
  const y = Math.floor(minY);
  const width = CANVAS_WIDTH;
  const height = Math.ceil(maxY) - y;
  const svg =
    `<svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="${num(x)} ${y} ${width} ${height}"` +
    `width="${width}" height="${height}" role="img" aria-label="${esc(label)}" fill="none" ` +
    `stroke-linecap="round" stroke-linejoin="round">` +
    (defs.length ? `<defs>${defs.join("")}</defs>` : "") +
    body.join("") +
    `</svg>`;
  return { svg, width, height };
}
