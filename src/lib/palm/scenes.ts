// Where the palms stand on the homepage. Each scene is drawn at the measured size of its slot, in px, so
// a tree is never stretched; the measurements that keep the palms off the text come from the page.

import { palm, ridge, rng, type PalmOpts } from "./generate";
import type { PalmTune } from "./tune";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** the tree-shape settings, laid over one placement's own sizes */
function shaped(t: PalmTune, o: PalmOpts, scale: { nf: number; nl: number; nuts: number }): PalmOpts {
  return {
    ...o,
    fl: o.fl * t.crown,
    nf: Math.max(8, Math.round(t.fronds * scale.nf)),
    nl: Math.max(4, Math.round(scale.nl * t.leaflets)),
    nuts: Math.round(t.nuts * scale.nuts),
    droop: t.droop,
    glint: t.shine && (o.glint ?? true),
    lean: (o.lean ?? 0) + t.lean,
    dead: t.dead && !!o.dead,
  };
}

export interface HeroBox {
  /** the card's inner gutter on the right, where the trunk stands clear of the text */
  pad: number;
  /** the text's right edge and its top and bottom, in the card's px */
  textRight: number;
  textTop: number;
  textBottom: number;
}

type P = [number, number];
const cubic = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};

/** A trunk that rises straight up the gutter past the text, then bends in to carry the crown inside the
 * card: the crown as far in as the text allows, trunk and fronds kept 10px clear of every line. */
function bentTrunk(W: number, H: number, box: HeroBox, bx: number, cy: number, fl: number, w: number) {
  const base: P = [bx, H + 6];
  const clear = box.textRight + 10;
  const inner = W - fl * 1.04 - 6;
  const outer = W - box.pad * 0.95;
  for (let cx = Math.min(inner, outer); cx <= outer; cx += 2) {
    // the hanging fronds reach about fl to the side and 0.95 fl below the crown
    if (cy + fl * 0.95 > box.textTop - 10 && cx - fl < clear) continue;
    const c1: P = [bx, H - (H - cy) * 0.5];
    const c2: P = [bx, cy + Math.max(fl * 0.4, (box.textTop - cy) * 0.45)];
    let ok = true;
    for (let i = 0; i <= 48 && ok; i++) {
      const p = cubic(base, c1, c2, [cx, cy], i / 48);
      if (p[1] > box.textTop - 12 && p[1] < box.textBottom + 12 && p[0] - w < clear) ok = false;
    }
    if (ok) return { c1, c2, top: [cx, cy] as P };
  }
  return null;
}

/** The hero: one tall palm up the right-hand gutter, its crown in the hour's sky at the top corner, and a
 * second palm beyond the corner whose lower fronds hang into the card. */
export function heroScene(W: number, H: number, box: HeroBox, t: PalmTune): string {
  const fl = clamp(H * 0.1, 52, 86);
  const bx = W - box.pad * 0.42;
  // the crown clears the header's row (64px), whose controls float over the card's top corners
  const top = 66 + fl * 0.5 + (1 - t.height) * H * 0.9;
  const h = H + 6 - top;
  // the crown sits over the gutter's inner edge: lean just enough to reach it from the base
  const lean = (Math.asin(clamp((W - box.pad * 0.95 - bx) / h, -0.2, 0.2)) * 180) / Math.PI;
  let s = "";
  if (t.companion) {
    s += palm(
      shaped(t, { seed: 41 + t.seed * 7, x: W + fl * 0.8, y: H + 10, h: H * 1.06, lean: -4, w: clamp(H * 0.011, 6, 9), fl: fl * 0.94, amp: 0.8, dead: false, peek: 2 }, { nf: 0.92, nl: 22, nuts: 0.55 }),
    );
  }
  const w = clamp(box.pad * 0.24, 6, 10);
  const path = t.heroCrown === "inside" ? bentTrunk(W, H, box, bx, top, fl * t.crown, w) : null;
  s += palm(
    shaped(t, { seed: 11 + t.seed * 7, x: bx, y: H + 6, h, lean, bow: 0.012, w, fl, dead: true, path: path ?? undefined, tag: "main", peek: 2 }, { nf: 1, nl: 26, nuts: 1 }),
  );
  return s;
}

/** The Pollachi card: a grove before the line of the Ghats, standing on the map's top edge. ground is the
 * y of the map's top; the trees stand a little behind it so the map hides their feet. */
export function groveScene(W: number, ground: number, room: number, t: PalmTune): string {
  const r = rng(7 + t.seed * 13);
  const n = Math.round(t.grovePalms);
  const back = 1 - t.haze * 0.5;
  let s = "";
  if (t.ridge) s += ridge(W, ground, room * 0.5, 7 + t.seed, 0.3) + ridge(W, ground, room * 0.3, 19 + t.seed, 0.5);
  const tall = room * 0.98;
  const trees: { x: number; front: boolean; i: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = W * (0.08 + (0.84 * (i + 0.5)) / n) + (r() - 0.5) * (W / n) * 0.35;
    trees.push({ x, front: n < 3 || i % 2 === 1, i });
  }
  const draw = (tr: { x: number; front: boolean; i: number }) => {
    const k = tr.front ? 0.8 + r() * 0.2 : 0.56 + r() * 0.14;
    const fl = clamp(tall * k * 0.34, 24, 72);
    const h = Math.max(30, (tall * k - fl * 0.5) * t.height);
    return palm(
      shaped(
        t,
        {
          seed: 300 + tr.i * 17 + t.seed * 31,
          x: tr.x,
          y: ground + 4,
          h,
          lean: (r() - 0.5) * 10,
          w: clamp(h * 0.03, 3, 6),
          fl,
          stroke: fl < 34,
          lws: 0.8,
          amp: tr.front ? 1 : 0.6,
          dead: tr.front && r() < 0.5,
        },
        { nf: tr.front ? 0.8 : 0.66, nl: tr.front ? 18 : 13, nuts: tr.front ? 0.6 : 0.3 },
      ),
    );
  };
  s += `<g opacity="${back.toFixed(2)}">${trees.filter((x) => !x.front).map(draw).join("")}</g>`;
  s += trees.filter((x) => x.front).map(draw).join("");
  return s;
}

/** The end of the page: a treeline along the foot of the page, a hazed row behind a nearer one. foot is the
 * room at the bottom kept for a floating bar: the trees are sized to the height above it, and their trunks
 * run on down through it to stand on the page's bottom edge. */
export function endScene(W: number, H: number, t: PalmTune, foot = 0): string {
  const r = rng(99 + t.seed * 13);
  const G = H - foot;
  const back = 1 - t.haze * 0.55;
  const nb = Math.max(3, Math.round((W / 96) * t.endDensity));
  const nfr = Math.max(3, Math.round((W / 84) * t.endDensity));
  let s = "";
  if (t.ridge) s += ridge(W, H + 2, G * 0.36, 51 + t.seed, 0.4);
  const tree = (i: number, x: number, front: boolean) => {
    const hk = front ? 0.48 + r() * 0.42 : 0.62 + r() * 0.32;
    const fl = clamp(G * (front ? 0.24 : 0.21) + r() * 6, 20, 48);
    const h = Math.max(24, (G * hk - fl * 0.4) * t.height);
    return palm(
      shaped(
        t,
        {
          seed: (front ? 500 : 400) + i + t.seed * 41,
          x,
          y: H + 4,
          h: h + foot,
          lean: (r() - 0.5) * (front ? 12 : 10),
          w: clamp(h * 0.032, 2.6, 4.6),
          fl,
          stroke: true,
          // too small to catch the eye, and hundreds of them: the sun is for the big crowns
          glint: false,
          lws: front ? 0.9 : 0.8,
          amp: front ? 1 : 0.6,
          dead: front && r() < 0.3,
        },
        { nf: front ? 0.62 : 0.54, nl: front ? 10 : 9, nuts: front ? 0.45 : 0.3 },
      ),
    );
  };
  let b = "";
  for (let i = 0; i < nb; i++) b += tree(i, ((i + 0.5) * W) / nb + (r() - 0.5) * (W / nb) * 0.9, false);
  s += `<g opacity="${back.toFixed(2)}">${b}</g>`;
  for (let i = 0; i < nfr; i++) s += tree(i, ((i + 0.5) * W) / nfr + (r() - 0.5) * (W / nfr) * 0.9, true);
  return s;
}
