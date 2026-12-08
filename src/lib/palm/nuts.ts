// The hero palm's coconuts, for the hand: a tap on the bunch shakes it, and every tap that follows close
// behind knocks one down. It falls under gravity, lands with a thud, bounces, rolls a little and lies at the
// foot of the card. When the last has fallen, the fallen ones fade and the bunch grows back.

import { playAccent } from "../../scripts/sound";

const NS = "http://www.w3.org/2000/svg";
/** px per s², tuned by eye: a fall across a laptop-height card takes about two thirds of a second */
const G = 2600;
const BOUNCE = 0.3;
/** taps closer together than this keep knocking nuts down; after a pause the next tap only shakes */
const RUN_MS = 1600;
const REGROW_MS = 6000;

const QUAD_IN = "cubic-bezier(.333, 0, .667, .333)";
const QUAD_OUT = "cubic-bezier(.333, .667, .667, 1)";

export interface NutHand {
  /** call after every redraw of the hero svg */
  reset(): void;
}

export function nutHand(svg: SVGSVGElement, tap: HTMLElement, signal: AbortSignal): NutHand {
  const card = svg.parentElement!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let taps = 0;
  let last = 0;
  let regrow = 0;
  let hinted = 0;
  /** where fallen nuts lie, so the next one comes to rest beside them, not inside them */
  let rest: number[] = [];

  const bunch = () => svg.querySelector<SVGGElement>('[data-palm="main"] .nb');
  const tree = () => svg.querySelector<SVGGElement>('[data-palm="main"]');
  const hanging = () => [...(bunch()?.querySelectorAll<SVGGElement>(".nut:not([data-gone])") ?? [])];

  // a target over the bunch, above the card's words in the stacking order but only where the nuts hang
  const place = () => {
    const b = bunch();
    if (!b || !hanging().length) {
      tap.hidden = true;
      return;
    }
    const r = b.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const size = Math.max(48, r.width + 24, r.height + 24);
    tap.style.left = `${r.left + r.width / 2 - c.left - size / 2}px`;
    tap.style.top = `${r.top + r.height / 2 - c.top - size / 2}px`;
    tap.style.width = tap.style.height = `${size}px`;
    tap.hidden = false;
  };

  const shake = (strength: number) => {
    const b = bunch();
    if (!b || reduce.matches) return;
    const a = 6 * strength;
    b.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: `rotate(${-a}deg)` },
        { transform: `rotate(${a * 0.7}deg)` },
        { transform: `rotate(${-a * 0.35}deg)` },
        { transform: "rotate(0deg)" },
      ],
      { duration: 560, easing: "ease-out" },
    );
    // the whole palm takes the knock too, on top of its sway
    try {
      tree()?.animate(
        [{ transform: "rotate(0deg)" }, { transform: `rotate(${-0.5 * strength}deg)` }, { transform: `rotate(${0.25 * strength}deg)` }, { transform: "rotate(0deg)" }],
        { duration: 700, easing: "ease-out", composite: "add" },
      );
    } catch {
      /* no additive animation here: the bunch alone shakes */
    }
  };

  const drop = () => {
    const left = hanging();
    if (!left.length) return;
    // the nearest hangs last in the bunch's order, and goes first
    const nut = left[left.length - 1 - Math.floor(Math.random() * Math.min(3, left.length))];
    const ctm = svg.getScreenCTM();
    const body = nut.querySelector<SVGEllipseElement>(".nt");
    if (!ctm || !body) return;
    const box = nut.getBoundingClientRect();
    const at = new DOMPoint(box.left + box.width / 2, box.top + box.height / 2).matrixTransform(ctm.inverse());
    const rx = Number(body.getAttribute("rx"));
    const ry = Number(body.getAttribute("ry"));
    const cx = Number(body.getAttribute("cx"));
    const cy = Number(body.getAttribute("cy"));
    nut.setAttribute("data-gone", "");
    nut.style.visibility = "hidden";

    const W = svg.viewBox.baseVal.width;
    const H = svg.viewBox.baseVal.height;
    const floor = H - 3;
    const y1 = floor - ry;
    const fall = Math.max(1, y1 - at.y);

    // fall > shadow and roll > bounce > spin, each moving on one axis
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "fall");
    g.setAttribute("transform", `translate(${at.x} 0)`);
    g.innerHTML =
      `<g class="fx"><ellipse class="sh" cx="0" cy="${floor}" rx="${rx * 1.15}" ry="${Math.max(1, rx * 0.26)}" opacity="0"/>` +
      `<g class="fy"><g class="rot"><g transform="translate(${-cx} ${-cy})">${nut.innerHTML}</g></g></g></g>`;
    svg.appendChild(g);
    const fx = g.querySelector<SVGGElement>(".fx")!;
    const fy = g.querySelector<SVGGElement>(".fy")!;
    const rot = g.querySelector<SVGGElement>(".rot")!;
    const sh = g.querySelector<SVGEllipseElement>(".sh")!;

    if (reduce.matches) {
      fy.style.transform = `translateY(${y1}px)`;
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
      sh.setAttribute("opacity", ".12");
      landed();
      return;
    }

    // the flight, as a parabola: down, then two shrinking hops
    const t1 = Math.sqrt((2 * fall) / G);
    const h1 = fall * BOUNCE * BOUNCE;
    const u1 = Math.sqrt((2 * h1) / G);
    const h2 = h1 * BOUNCE * BOUNCE;
    const u2 = h2 > 1.5 ? Math.sqrt((2 * h2) / G) : 0;
    const hops = t1 + 2 * u1 + 2 * u2;
    const roll = 0.9;
    const total = hops + roll;
    const o = (t: number) => t / total;
    const ty = (y: number) => `translateY(${y}px)`;
    const frames: Keyframe[] = [
      { transform: ty(at.y), offset: 0, easing: QUAD_IN },
      { transform: ty(y1), offset: o(t1), easing: QUAD_OUT },
      { transform: ty(y1 - h1), offset: o(t1 + u1), easing: QUAD_IN },
      { transform: ty(y1), offset: o(t1 + 2 * u1), easing: u2 ? QUAD_OUT : "linear" },
    ];
    if (u2) {
      frames.push({ transform: ty(y1 - h2), offset: o(t1 + 2 * u1 + u2), easing: QUAD_IN });
      frames.push({ transform: ty(y1), offset: o(hops) });
    }
    frames.push({ transform: ty(y1), offset: 1 });
    fy.animate(frames, { duration: total * 1000, fill: "forwards" });

    // off the first bounce it rolls one way or the other, and stays on the card
    let dir = Math.random() < 0.5 ? -1 : 1;
    const lo = 24 + rx;
    const hi = W - 12 - rx;
    let end = Math.max(lo, Math.min(hi, at.x + dir * (14 + Math.random() * 40)));
    for (let i = 0; i < 40 && rest.some((x) => Math.abs(x - end) < rx * 2.1); i++) {
      if (end + dir * rx < lo || end + dir * rx > hi) dir = -dir;
      end += dir * rx * 0.7;
    }
    rest.push(end);
    const dx = end - at.x;
    const spin = (Math.random() - 0.5) * 120;
    fx.animate(
      [
        { transform: "translateX(0)", offset: 0 },
        { transform: "translateX(0)", offset: o(t1), easing: "cubic-bezier(.2, .6, .3, 1)" },
        { transform: `translateX(${dx}px)`, offset: 1 },
      ],
      { duration: total * 1000, fill: "forwards" },
    );
    rot.animate(
      [
        { transform: "rotate(0deg)", offset: 0 },
        { transform: `rotate(${spin}deg)`, offset: o(t1), easing: "cubic-bezier(.2, .6, .3, 1)" },
        { transform: `rotate(${spin + ((dx / rx) * 180) / Math.PI}deg)`, offset: 1 },
      ],
      { duration: total * 1000, fill: "forwards" },
    );
    // its shadow gathers on the ground as it comes down
    sh.animate(
      [
        { opacity: 0, offset: 0 },
        { opacity: 0.14, offset: o(t1) },
        { opacity: 0.12, offset: 1 },
      ],
      { duration: total * 1000, fill: "forwards", easing: "ease-in" },
    );
    setTimeout(landed, t1 * 1000);
  };

  const landed = () => {
    if (signal.aborted) return;
    playAccent("thud");
    navigator.vibrate?.(12);
    if (!hanging().length) {
      tap.hidden = true;
      clearTimeout(regrow);
      regrow = window.setTimeout(grow, REGROW_MS);
    }
  };

  // the fallen fade where they lie, and the bunch fills out again, one nut after another
  const grow = () => {
    if (signal.aborted) return;
    for (const f of svg.querySelectorAll<SVGGElement>(".fall")) {
      f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in", fill: "forwards" }).finished.then(
        () => f.remove(),
        () => f.remove(),
      );
    }
    rest = [];
    const b = bunch();
    if (!b) return;
    [...b.querySelectorAll<SVGGElement>(".nut[data-gone]")].forEach((n, i) => {
      n.removeAttribute("data-gone");
      n.style.visibility = "";
      if (!reduce.matches) {
        n.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], {
          duration: 640,
          delay: 400 + i * 70,
          easing: "cubic-bezier(.2, 1.4, .4, 1)",
          fill: "backwards",
        });
      }
    });
    setTimeout(place, 400);
  };

  tap.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      const now = performance.now();
      taps = now - last < RUN_MS ? taps + 1 : 1;
      last = now;
      shake(taps > 1 ? 1.25 : 1);
      playAccent("tap");
      if (taps > 1) drop();
      place();
    },
    { signal },
  );

  // a passing pointer nudges the bunch, once in a while: the only hint that it can be touched
  tap.addEventListener(
    "pointerenter",
    (e) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - hinted < 2500) return;
      hinted = now;
      shake(0.45);
    },
    { signal },
  );

  // the crown leans in the wind, so the target follows the bunch while the hero is on screen
  const follow = window.setInterval(() => {
    if (svg.dataset.run !== "off" && !document.hidden && !tap.hidden) place();
  }, 250);
  signal.addEventListener("abort", () => {
    clearInterval(follow);
    clearTimeout(regrow);
  });

  return {
    reset() {
      clearTimeout(regrow);
      taps = 0;
      rest = [];
      place();
    },
  };
}
