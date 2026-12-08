// A coconut palm (Cocos nucifera), grown from a seed as SVG markup. The crown is modelled in 3D and
// projected: fronds leave the crown shaft on a golden-angle spiral, the youngest a pale spear standing
// straight up, the oldest hanging below the shaft; each frond is a midrib that bends under its own
// weight, carrying leaflets in pairs folded up into a shallow V and drooping at the tips. Fronds behind
// the trunk are drawn first and lit less. Colour is never baked in: every part carries a class and two
// numbers, --f (light, by depth and pitch) and --g (age, yellowing), and CSS turns those into the hour's
// colours. Motion is CSS too: each frond is a group that rotates about its base (--a, --du, --de).

export interface PalmOpts {
  seed: number;
  /** base of the trunk, in the viewBox's px */
  x: number;
  y: number;
  /** trunk height */
  h: number;
  /** lean of the trunk, in degrees, + to the right */
  lean?: number;
  /** sideways bow of the trunk, as a fraction of h */
  bow?: number;
  /** trunk width at the base */
  w: number;
  /** frond length */
  fl: number;
  /** fronds in the crown */
  nf?: number;
  /** leaflet pairs per frond */
  nl?: number;
  /** leaflet length, as a fraction of the frond */
  lr?: number;
  /** how far fronds and leaflets droop, 1 = as grown */
  droop?: number;
  nuts?: number;
  /** one old frond browning at the bottom of the crown */
  dead?: boolean;
  /** leaflets as strokes, for palms too small to show a blade */
  stroke?: boolean;
  /** leaflet stroke width, in stroke mode */
  lws?: number;
  /** midrib stroke width */
  rw?: number;
  /** sway amplitude, 1 = as grown, 0 = still */
  amp?: number;
  /** sway period scale, 1 = as grown, larger is slower */
  tempo?: number;
  /** the trunk drawn through these instead of by lean and bow: two control points and the top */
  path?: { c1: [number, number]; c2: [number, number]; top: [number, number] };
  /** names the tree in the markup (data-palm), for the page to find it */
  tag?: string;
  /** sun on the leaves: a sheen on the leaflets that face it, for CSS to show by day */
  glint?: boolean;
  /** how many of the nearest fronds hang in front of the nuts, so they hide and show as the crown sways; 0
   * or none keeps every nut in view */
  peek?: number;
}

type V3 = [number, number, number];
type V2 = [number, number];

const DEG = Math.PI / 180;
const GOLDEN = 137.508 * DEG;
const TILT = 0.12;
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** halfway between the sun (high, from the left and in front) and the eye: a leaflet whose blade faces this
 * mirrors the sun to the viewer */
const SUN_HALF: V3 = (() => {
  const l = Math.hypot(-0.4, 1, 0.5);
  const s: V3 = [-0.4 / l, 1 / l, 0.5 / l];
  const h: V3 = [s[0], s[1] + 0.12, s[2] + 1];
  const n = Math.hypot(h[0], h[1], h[2]);
  return [h[0] / n, h[1] / n, h[2] / n];
})();

/** mulberry32: small, fast, and the same tree for the same seed */
export function rng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const F = (n: number) => Math.round(n * 10) / 10;
const nrm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function palm(o: PalmOpts): string {
  const r = rng(o.seed);
  // the sun's marks draw on their own stream, so turning them on never changes the tree
  const rg = rng(o.seed ^ 0x9e3779b9);
  const bx = o.x;
  const by = o.y;
  const pth = o.path;
  const H = pth ? Math.hypot(pth.top[0] - bx, pth.top[1] - by) : o.h;
  // with a drawn path, the crown faces the way the trunk arrives at it
  const ln = pth ? Math.atan2(pth.top[0] - pth.c2[0], pth.c2[1] - pth.top[1]) : (o.lean ?? 0) * DEG;
  const tx = pth ? pth.top[0] : bx + Math.sin(ln) * H;
  const ty = pth ? pth.top[1] : by - Math.cos(ln) * H;
  const bow = (o.bow ?? 0) * H;
  const droop = o.droop ?? 1;
  const amp0 = o.amp ?? 1;
  const tempo = o.tempo ?? 1;

  // trunk: a cubic from the base to the crown, tapering, with the bole swelling at the foot
  const c1: V2 = pth ? pth.c1 : [bx + (tx - bx) * 0.2 + bow, by - H * 0.36];
  const c2: V2 = pth ? pth.c2 : [bx + (tx - bx) * 0.64 + bow * 0.7, by - H * 0.74];
  const bz = (t: number): V2 => {
    const u = 1 - t;
    return [
      u * u * u * bx + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * tx,
      u * u * u * by + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * ty,
    ];
  };
  const wB = o.w;
  const wT = o.w * 0.62;
  const at = (t: number) => {
    const p = bz(t);
    const a = bz(Math.max(0, t - 0.01));
    const b = bz(Math.min(1, t + 0.01));
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    let w = wT + (wB - wT) * Math.pow(1 - t, 1.4);
    if (t < 0.08) w += wB * 0.55 * Math.pow(1 - t / 0.08, 2);
    return { p, n: [-dy / l, dx / l] as V2, w: w / 2 };
  };
  const A: V2[] = [];
  const B: V2[] = [];
  const HL: V2[] = [];
  const HR: V2[] = [];
  for (let i = 0; i <= 32; i++) {
    const s = at(i / 32);
    A.push([s.p[0] + s.n[0] * s.w, s.p[1] + s.n[1] * s.w]);
    B.push([s.p[0] - s.n[0] * s.w, s.p[1] - s.n[1] * s.w]);
    HL.push([s.p[0] - s.n[0] * s.w * 0.9, s.p[1] - s.n[1] * s.w * 0.9]);
    HR.push([s.p[0] - s.n[0] * s.w * 0.2, s.p[1] - s.n[1] * s.w * 0.2]);
  }
  const poly = (L: V2[], M: V2[]) =>
    "M" + L.map((q) => F(q[0]) + " " + F(q[1])).join("L") + "L" + M.slice().reverse().map((q) => F(q[0]) + " " + F(q[1])).join("L") + "Z";

  // leaf scars: shallow arcs up the trunk, closer together where the palm grew slowly
  let rings = "";
  const rs = Math.max(3.5, H / 52);
  for (let t = 0.035; t < 0.975; t += (rs / H) * (0.7 + 0.6 * r())) {
    const s = at(t);
    rings += `M${F(s.p[0] + s.n[0] * s.w)} ${F(s.p[1] + s.n[1] * s.w)}Q${F(s.p[0])} ${F(s.p[1] - s.w * 0.5)} ${F(s.p[0] - s.n[0] * s.w)} ${F(s.p[1] - s.n[1] * s.w)}`;
  }

  // the crown, in 3D around the top of the trunk: x right, y up, z toward the viewer, seen from a little above
  const ct = Math.cos(TILT);
  const st = Math.sin(TILT);
  const P2 = (v: V3): V2 => [tx + v[0], ty - (v[1] * ct + v[2] * st)];
  const DZ = (v: V3) => v[2] * ct - v[1] * st;

  const items: { z: number; s: string }[] = [];
  // each frond's depth and where it reaches on the page, to find the ones that pass in front of the nuts
  const cover: { z: number; pts: V2[]; r: number }[] = [];
  const NF = Math.max(4, Math.round(o.nf ?? 24));
  const NL = Math.max(3, Math.round(o.nl ?? 20));
  const FL = o.fl;
  const sm = !!o.stroke;
  const az = r() * Math.PI * 2;

  for (let i = 0; i < NF; i++) {
    const a = i / (NF - 1);

    // the spear: the newest leaf, still furled, standing straight up out of the crown
    if (i === 0) {
      const p0 = P2([0, wT * 0.2, 0]);
      const p1 = P2([Math.sin(ln) * FL * 0.3 + (r() - 0.5) * 3, FL * 0.42, 0]);
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      const ww = Math.max(0.9, FL * 0.02);
      const mx = (p0[0] + p1[0]) / 2;
      const my = (p0[1] + p1[1]) / 2;
      items.push({
        z: -0.5,
        s: `<path class="lf" style="--f:1;--g:0" d="M${F(p0[0] + nx * ww)} ${F(p0[1] + ny * ww)}Q${F(mx + nx * ww)} ${F(my + ny * ww)} ${F(p1[0])} ${F(p1[1])}Q${F(mx - nx * ww)} ${F(my - ny * ww)} ${F(p0[0] - nx * ww)} ${F(p0[1] - ny * ww)}Z"/>`,
      });
      continue;
    }

    const dead = !!o.dead && i === NF - 1;
    const phi = az + i * GOLDEN + (r() - 0.5) * 0.3;
    const th0 = (dead ? -64 : 72 - 122 * Math.pow(a, 0.9) + (r() - 0.5) * 10) * DEG;
    const len = FL * (0.5 + 0.5 * Math.min(1, a * 1.7 + 0.1)) * (0.9 + 0.2 * r());
    const dro = (dead ? 18 : 26 + 64 * a) * DEG * (0.85 + 0.3 * r()) * droop;

    // the midrib, bending further down the further out it reaches
    const M = 14;
    const P: V3[] = [];
    const T: V3[] = [];
    let pos: V3 = [Math.cos(phi) * wT * 0.4, -a * wT * 1.4, Math.sin(phi) * wT * 0.4];
    for (let k = 0; k <= M; k++) {
      const th = Math.max(-100 * DEG, th0 - dro * Math.pow(k / M, 1.5));
      const d: V3 = [Math.cos(th) * Math.cos(phi), Math.sin(th), Math.cos(th) * Math.sin(phi)];
      P.push(pos);
      T.push(d);
      pos = [pos[0] + (d[0] * len) / M, pos[1] + (d[1] * len) / M, pos[2] + (d[2] * len) / M];
    }

    // leaflets in pairs, longest at mid-frond, folded up into a V and swept toward the tip
    const S: V3 = [-Math.sin(phi), 0, Math.cos(phi)];
    const s0 = 0.17;
    let d = "";
    // sheen in two sets that catch the light at different moments of the swing
    let ga = "";
    let gb = "";
    for (let j = 0; j < NL; j++) {
      const s = s0 + ((1 - s0) * (j + 0.5)) / NL;
      const kf = s * M;
      const k = Math.min(M - 1, Math.floor(kf));
      const fr = kf - k;
      const p: V3 = [
        P[k][0] + (P[k + 1][0] - P[k][0]) * fr,
        P[k][1] + (P[k + 1][1] - P[k][1]) * fr,
        P[k][2] + (P[k + 1][2] - P[k][2]) * fr,
      ];
      const Tt = nrm(T[k]);
      const Nn = nrm(cross(S, Tt));
      const u = (s - s0) / (1 - s0);
      const ll = len * (o.lr ?? 0.3) * Math.sin(Math.PI * (0.12 + 0.8 * u)) * (1 - 0.25 * u) * (0.9 + 0.2 * r());
      const v = (14 + 24 * u) * DEG;
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      for (const sg of [-1, 1]) {
        const D = nrm([
          S[0] * sg * cv - Nn[0] * sv + Tt[0] * 0.7,
          S[1] * sg * cv - Nn[1] * sv + Tt[1] * 0.7,
          S[2] * sg * cv - Nn[2] * sv + Tt[2] * 0.7,
        ]);
        const dr = (dead ? 0.95 : (0.15 + 0.45 * a + 0.35 * u) * droop) * (0.8 + 0.4 * r());
        const X = P2(p);
        const Y = P2([p[0] + D[0] * ll * 0.55, p[1] + D[1] * ll * 0.55 - ll * dr * 0.12, p[2] + D[2] * ll * 0.55]);
        const Z = P2([p[0] + D[0] * ll, p[1] + D[1] * ll - ll * dr, p[2] + D[2] * ll]);
        // the blade's face: it lies along its own length and the midrib's
        const face = o.glint && !dead ? Math.abs(dot(nrm(cross(D, Tt)), SUN_HALF)) : 0;
        const shine = face > 0.62 && rg() < 0.8;
        let seg = "";
        if (sm) {
          seg = `M${F(X[0])} ${F(X[1])}Q${F(Y[0])} ${F(Y[1])} ${F(Z[0])} ${F(Z[1])}`;
          d += seg;
        } else {
          const dx = Z[0] - X[0];
          const dy = Z[1] - X[1];
          const l = Math.hypot(dx, dy) || 1;
          const lw = Math.max(0.7, ll * 0.07) / 2;
          const nx = (-dy / l) * lw;
          const ny = (dx / l) * lw;
          d += `M${F(X[0] + nx)} ${F(X[1] + ny)}Q${F(Y[0] + nx * 0.7)} ${F(Y[1] + ny * 0.7)} ${F(Z[0])} ${F(Z[1])}Q${F(Y[0] - nx * 0.7)} ${F(Y[1] - ny * 0.7)} ${F(X[0] - nx)} ${F(X[1] - ny)}Z`;
          if (shine) {
            // a narrower strip down the blade's middle, from a fifth of the way out to the tip
            const sx = X[0] + dx * 0.2;
            const sy = X[1] + dy * 0.2;
            seg = `M${F(sx + nx * 0.5)} ${F(sy + ny * 0.5)}Q${F(Y[0] + nx * 0.4)} ${F(Y[1] + ny * 0.4)} ${F(Z[0])} ${F(Z[1])}Q${F(Y[0] - nx * 0.4)} ${F(Y[1] - ny * 0.4)} ${F(sx - nx * 0.5)} ${F(sy - ny * 0.5)}Z`;
          }
        }
        if (shine) {
          if (rg() < 0.5) ga += seg;
          else gb += seg;
        }
      }
    }

    const rach = "M" + P.map((q) => { const w = P2(q); return F(w[0]) + " " + F(w[1]); }).join("L");
    const z = DZ(P[M >> 1]);
    const o0 = P2(P[0]);
    const tip = P2(P[M]);
    cover.push({ z, pts: P.slice(3).map(P2), r: len * (o.lr ?? 0.3) * 0.6 });
    const f = Math.max(0, Math.min(1, 0.42 + 0.5 * (z / len) + 0.18 * Math.max(0, Math.sin(th0)) - 0.1 * a + (r() - 0.5) * 0.12));
    const g = Math.pow(a, 2.2) * 0.9;
    // older fronds hang longer and swing further; the delay follows the tip's x, so a gust crosses the crown
    const amp = amp0 * (0.5 + 2.6 * a) * (dead ? 1.3 : 1);
    const du = (3.6 + 2.4 * r()) * tempo;
    const de = -(tip[0] / 110 + r() * 2) * tempo;
    const lc = dead ? (sm ? "ds" : "dd") : sm ? "ls" : "lf";
    // only a frond in the light shines
    let sun = "";
    if (o.glint && f > 0.4 && (ga || gb)) {
      const sw = sm ? ` stroke-width="${F((o.lws ?? 1) * 0.9)}"` : "";
      const gc = sm ? "gl s" : "gl";
      if (ga) sun += `<path class="${gc}"${sw} d="${ga}"/>`;
      if (gb) sun += `<path class="${gc} b"${sw} d="${gb}"/>`;
    }
    items.push({
      z,
      s: `<g class="fr" style="transform-origin:${F(o0[0])}px ${F(o0[1])}px;--a:${F(amp)};--du:${F(du)}s;--de:${F(de)}s;--f:${f.toFixed(2)};--g:${g.toFixed(2)}"><path class="${lc}"${sm ? ` stroke-width="${o.lws ?? 1}"` : ""} d="${d}"/>${sun}<path class="${dead ? "rd" : "rc"}" stroke-width="${o.rw ?? 1.1}" d="${rach}"/></g>`,
    });
  }

  // the nuts: up to three bunches hanging from the leaf axils under the crown, turned toward the viewer and
  // drawn over the fronds so they read, or among the nearest (peek). Each is a group the page can shake or let fall; one
  // large enough to show it carries its brown cap (the calyx) and a light on its upper side.
  const nn = Math.max(0, Math.round(o.nuts ?? 7));
  if (nn) {
    const nr0 = Math.max(wT * 0.72, FL * 0.054);
    const bunches = Math.min(3, Math.max(1, Math.round(nn / 5)));
    const nuts: { z: number; s: string }[] = [];
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (let k = 0; k < nn; k++) {
      const b = k % bunches;
      const ang = Math.PI / 2 + (bunches === 1 ? 0 : (b / (bunches - 1) - 0.5) * 2) + (r() - 0.5) * 0.5;
      const rad = wT * 0.8 + nr0 * (0.5 + r() * 1.5);
      const v: V3 = [Math.cos(ang) * rad, -wT * 0.4 - nr0 * (0.5 + r() * 2.8), Math.sin(ang) * rad];
      const q = P2(v);
      const nr = nr0 * (0.88 + 0.24 * r());
      const ry = nr * 1.1;
      x0 = Math.min(x0, q[0] - nr);
      x1 = Math.max(x1, q[0] + nr);
      y0 = Math.min(y0, q[1] - ry);
      y1 = Math.max(y1, q[1] + ry);
      let s = `<ellipse class="nt" style="--v:${r().toFixed(2)}" cx="${F(q[0])}" cy="${F(q[1])}" rx="${F(nr)}" ry="${F(ry)}"/>`;
      if (nr >= 2.4) {
        s += `<ellipse class="ng" cx="${F(q[0] - nr * 0.3)}" cy="${F(q[1] - ry * 0.36)}" rx="${F(nr * 0.4)}" ry="${F(ry * 0.3)}"/>`;
        s += `<ellipse class="nc" cx="${F(q[0])}" cy="${F(q[1] - ry * 0.9)}" rx="${F(nr * 0.46)}" ry="${F(ry * 0.15)}"/>`;
      }
      nuts.push({ z: v[2], s: `<g class="nut">${s}</g>` });
    }
    nuts.sort((x, y) => x.z - y.z);
    // drawn over the fronds, or with the nearest few that cross the bunch in front of it
    let bz = Infinity;
    const peek = Math.max(0, Math.round(o.peek ?? 0));
    if (peek) {
      const over = cover
        .filter((c) => c.pts.some((p) => p[0] > x0 - c.r && p[0] < x1 + c.r && p[1] > y0 - c.r && p[1] < y1 + c.r))
        .sort((x, y) => y.z - x.z);
      if (over.length) bz = Math.max(-0.25, over.length > peek ? (over[peek - 1].z + over[peek].z) / 2 : over[over.length - 1].z - 0.01);
    }
    items.push({
      z: bz,
      s: `<g class="nb" style="transform-origin:${F(tx)}px ${F(ty)}px">${nuts.map((n) => n.s).join("")}</g>`,
    });
  }

  items.push({
    z: -1,
    s: `<path class="tk" d="${poly(A, B)}"/><path class="th" d="${poly(HL, HR)}"/><path class="tg" stroke-width="${F(Math.max(0.45, o.w * 0.08))}" d="${rings}"/><ellipse class="cs" cx="${F(tx)}" cy="${F(ty + wT * 0.35)}" rx="${F(wT * 1.1)}" ry="${F(wT * 0.95)}"/>`,
  });
  items.sort((x, y) => x.z - y.z);
  const lean = (8 + r() * 4) * tempo;
  const leanDe = r() * 6 * tempo;
  return `<g class="tr"${o.tag ? ` data-palm="${o.tag}"` : ""} style="transform-origin:${F(bx)}px ${F(by)}px;--lu:${F(lean)}s;--ld:-${F(leanDe)}s">${items.map((i) => i.s).join("")}</g>`;
}

/** a hill line, the Anaimalai hills seen across the groves: peaks sharp, valleys rounded, up to amp above base */
export function ridge(W: number, base: number, amp: number, seed: number, opacity: number, depth = 300): string {
  const r = rng(seed);
  const a1 = r() * 6;
  const a2 = r() * 6;
  const a3 = r() * 6;
  let d = `M0 ${base}`;
  for (let x = 0; x <= W + 6; x += 6) {
    const q = x / W;
    const y = base - amp * (0.42 + 0.3 * (1 - Math.abs(Math.cos(q * 2.3 + a1))) + 0.16 * Math.sin(q * 7.3 + a2) + 0.07 * (1 - Math.abs(Math.cos(q * 19 + a3))));
    d += `L${x} ${F(y)}`;
  }
  return `<path class="rg" opacity="${opacity}" d="${d}L${W + 6} ${base + depth}L0 ${base + depth}Z"/>`;
}
