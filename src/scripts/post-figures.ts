/**
 * post-figures - the live figures for /blog/abliterated/ and /blog/local-ai-laptop/ posts.
 *
 * Each figure is complete as a static SVG; this only adds to it:
 *   one-direction  the refusal line erases once on view; tap the model to erase or restore it
 *   names          hover, tap or focus a row to single it out and read more about it
 *   uploads        scrub across the months for a running total; bars sweep in once on view
 *   safeguards     the rings peel away once on view; tap a column for what is left
 *   fit            choose a Mac's memory; the models that fit go ink, the rest ghost
 *   speed          choose a model size; the estimated tokens a second change
 *   experts        a token passes through the dense and the mixture-of-experts model
 *   runs           bars grow once on view; hover, tap or focus a row for its hours
 * Runs on astro:page-load and ends with the page signal. Reduced motion skips the playback only.
 */

import { pageSignal } from "./lifecycle";

let started: AbortSignal | null = null;

const SVG_NS = "http://www.w3.org/2000/svg";

/** A line under the art that the figure writes to; the space is reserved so nothing jumps. */
function addLine(fig: HTMLElement, text: string): HTMLParagraphElement {
  const line = document.createElement("p");
  line.className = "fig__live";
  line.setAttribute("aria-live", "polite");
  line.textContent = text;
  fig.querySelector(".fig__art")?.after(line);
  return line;
}

function onView(fig: HTMLElement, signal: AbortSignal, run: () => void) {
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      run();
    },
    { threshold: 0.4 },
  );
  io.observe(fig);
  signal.addEventListener("abort", () => io.disconnect(), { once: true });
}

/** Calls step(0..1) over `ms`; the returned function stops it early. */
function play(ms: number, signal: AbortSignal, step: (t: number) => void): () => void {
  let raf = 0;
  let first = 0;
  const frame = (now: number) => {
    first ||= now;
    const t = Math.min(1, (now - first) / ms);
    step(t);
    if (t < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const stop = () => cancelAnimationFrame(raf);
  signal.addEventListener("abort", stop, { once: true });
  return stop;
}

function mountDirection(fig: HTMLElement, signal: AbortSignal, calm: boolean) {
  const solid = fig.querySelectorAll<SVGElement>("[data-ray-solid]");
  const dashed = fig.querySelectorAll<SVGElement>("[data-ray-dashed]");
  const titles = fig.querySelectorAll("[data-after-title]");
  const notes = fig.querySelectorAll("[data-after-note]");
  const targets = Array.from(fig.querySelectorAll<SVGElement>("[data-after]"));
  const line = addLine(fig, "");

  let level = calm ? 0 : 100;
  const set = (v: number) => {
    level = v;
    solid.forEach((el) => (el.style.opacity = String(v / 100)));
    dashed.forEach((el) => (el.style.opacity = String(1 - v / 100)));
    const says = v >= 50;
    titles.forEach((el) => (el.textContent = says ? "Trained model" : "Abliterated"));
    notes.forEach((el) => (el.textContent = says ? "says no" : "stops saying no"));
    line.textContent = says
      ? "“Sorry, I can’t help with that.” Tap the model on the right to erase the direction."
      : "“Sure, here goes.” Tap the model on the right to put the direction back.";
    targets.forEach((el) => el.setAttribute("aria-pressed", String(!says)));
  };

  let stop = () => {};
  const moveTo = (target: number) => {
    stop();
    if (calm) return set(target);
    const from = level;
    stop = play(700, signal, (t) => set(Math.round(from + (target - from) * t)));
  };

  set(level);
  fig.querySelectorAll("svg").forEach((svg) => svg.setAttribute("role", "group"));
  for (const el of targets) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Erase or restore the refusal direction");
    const flip = () => moveTo(level >= 50 ? 0 : 100);
    el.addEventListener("click", flip, { signal });
    el.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        flip();
      },
      { signal },
    );
  }
  if (calm) return;
  onView(fig, signal, () => {
    if (level === 100) moveTo(0);
  });
}

function mountNames(fig: HTMLElement, signal: AbortSignal, hint = "Hover or tap a name for more.") {
  const line = addLine(fig, hint);
  const rows = Array.from(fig.querySelectorAll<SVGElement>("[data-row]"));
  const select = (name: string, say: string) => {
    rows.forEach((row) => row.classList.toggle("is-dim", row.dataset.row !== name));
    line.textContent = say;
  };
  fig.querySelectorAll("svg").forEach((svg) => svg.setAttribute("role", "group"));
  for (const row of rows) {
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.setAttribute("aria-label", row.dataset.say ?? "");
    const go = () => select(row.dataset.row ?? "", row.dataset.say ?? "");
    row.addEventListener("pointerenter", go, { signal });
    row.addEventListener("focus", go, { signal });
    row.addEventListener("click", go, { signal });
  }
}

function mountUploads(fig: HTMLElement, signal: AbortSignal, calm: boolean) {
  const groups = Array.from(fig.querySelectorAll<SVGGElement>("[data-bars]"));
  const readouts = fig.querySelectorAll("[data-readout]");
  const first = groups[0];
  if (!first) return;
  const firstBars = Array.from(first.querySelectorAll<SVGElement>("[data-v]"));
  const months = firstBars.map((b) => ({ v: Number(b.dataset.v), label: b.dataset.label ?? "" }));
  const totals: number[] = [];
  months.reduce((sum, m, i) => (totals[i] = sum + m.v), 0);
  const last = months.length - 1;
  const rest = readouts[0]?.textContent ?? "";
  const write = (text: string) => readouts.forEach((el) => (el.textContent = text));
  const sayMonth = (i: number) => `${months[i].label}: ${months[i].v} new, ${totals[i].toLocaleString("en-GB")} so far`;

  const allBars = groups.map((g) => Array.from(g.querySelectorAll<SVGElement>("[data-v]")));
  let stop = () => {};
  const show = (i: number) => {
    allBars.forEach((bars) => bars.forEach((b, j) => b.classList.toggle("is-dim", j !== i)));
    write(sayMonth(i));
  };
  const clear = () => {
    allBars.forEach((bars) => bars.forEach((b) => b.classList.remove("is-dim")));
    write(rest);
  };

  let cursor = last;
  for (const group of groups) {
    const svg = group.ownerSVGElement;
    if (!svg) continue;
    svg.setAttribute("role", "group");
    svg.setAttribute("tabindex", "0");
    svg.removeAttribute("aria-labelledby");
    svg.setAttribute("aria-label", "Monthly uploads. Use the left and right arrow keys to move between months.");
    const left = Number(group.dataset.left);
    const top = Number(group.dataset.top);
    const width = Number(group.dataset.width);
    const height = Number(group.dataset.height);
    const hit = document.createElementNS(SVG_NS, "rect");
    hit.setAttribute("x", String(left));
    hit.setAttribute("y", String(top));
    hit.setAttribute("width", String(width));
    hit.setAttribute("height", String(height));
    hit.setAttribute("fill", "transparent");
    hit.classList.add("fig__hit");
    svg.append(hit);
    const scrub = (e: PointerEvent) => {
      stop();
      const box = hit.getBoundingClientRect();
      const i = Math.floor(((e.clientX - box.left) / box.width) * months.length);
      cursor = Math.max(0, Math.min(last, i));
      show(cursor);
    };
    hit.addEventListener("pointermove", scrub, { signal });
    hit.addEventListener("pointerdown", scrub, { signal });
    // a finger lifting also "leaves", and the reading should stay up after a tap
    hit.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && clear(), { signal });
    svg.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        stop();
        cursor = Math.max(0, Math.min(last, cursor + (e.key === "ArrowLeft" ? -1 : 1)));
        show(cursor);
      },
      { signal },
    );
    svg.addEventListener("blur", clear, { signal });
  }

  if (calm) return;
  const reveal = (shown: number) =>
    allBars.forEach((bars) => bars.forEach((b, j) => (b.style.opacity = j <= shown ? "" : "0")));
  const box = fig.getBoundingClientRect();
  if (box.bottom <= 0 || box.top >= innerHeight) reveal(-1);
  onView(fig, signal, () => {
    stop = play(1600, signal, (t) => {
      const i = Math.round(t * last);
      reveal(i);
      if (t < 1) write(sayMonth(i));
      else write(rest);
    });
    const done = stop;
    stop = () => {
      done();
      reveal(last);
    };
  });
}

function mountSafeguards(fig: HTMLElement, signal: AbortSignal, calm: boolean) {
  const line = addLine(fig, "Tap a model to see what surrounds it.");
  const cols = Array.from(fig.querySelectorAll<SVGElement>("[data-col]"));
  const removed = Array.from(fig.querySelectorAll<SVGElement>('[data-solid][opacity="0"]'));
  fig.querySelectorAll("svg").forEach((svg) => svg.setAttribute("role", "group"));

  for (const col of cols) {
    col.tabIndex = 0;
    col.setAttribute("role", "button");
    col.setAttribute("aria-label", col.dataset.say ?? "");
    const go = () => {
      cols.forEach((c) => c.classList.toggle("is-dim", c.dataset.col !== col.dataset.col));
      line.textContent = col.dataset.say ?? "";
    };
    col.addEventListener("pointerenter", go, { signal });
    col.addEventListener("focus", go, { signal });
    col.addEventListener("click", go, { signal });
  }

  if (calm) return;
  const box = fig.getBoundingClientRect();
  if (box.bottom <= 0 || box.top >= innerHeight) removed.forEach((el) => (el.style.opacity = "1"));
  onView(fig, signal, () => {
    const timers = removed.map((el) => {
      const delay = el.dataset.solid === "refusal" ? 1500 : 500;
      return setTimeout(() => el.style.removeProperty("opacity"), delay);
    });
    signal.addEventListener("abort", () => timers.forEach(clearTimeout), { once: true });
  });
}

/** Makes every [data-choice] an SVG button (Enter and Space too) and reports which one was picked. */
function mountChoices(fig: HTMLElement, signal: AbortSignal, pick: (value: string, el: SVGElement) => void) {
  fig.querySelectorAll("svg").forEach((svg) => svg.setAttribute("role", "group"));
  for (const el of Array.from(fig.querySelectorAll<SVGElement>("[data-choice]"))) {
    const value = el.dataset.choice ?? "";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `${value} GB`);
    el.addEventListener("click", () => pick(value, el), { signal });
    el.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        pick(value, el);
      },
      { signal },
    );
  }
}

/** Marks the chosen cell: ink and heavier, the others ghost. */
function markChoice(fig: HTMLElement, value: string) {
  fig.querySelectorAll<SVGElement>("[data-choice]").forEach((el) => {
    const on = el.dataset.choice === value;
    el.setAttribute("aria-pressed", String(on));
    const label = el.querySelector<SVGElement>("[data-choice-label]");
    if (label) {
      label.style.fill = on ? "var(--ink)" : "var(--ghost)";
      label.style.fontWeight = on ? "600" : "400";
    }
  });
}

function mountFit(fig: HTMLElement, signal: AbortSignal) {
  const line = addLine(fig, "");
  const rows = Array.from(fig.querySelectorAll<SVGElement>("[data-fit-row]"));
  const names = Array.from(new Set(rows.map((r) => r.dataset.name ?? "")));
  const sizes = names.map((n) => Number(rows.find((r) => r.dataset.name === n)?.dataset.size));
  const say = (tier: number) => {
    const room = tier * 0.7;
    const fits = names.map((n, i) => ({ n, size: sizes[i] })).filter((m) => m.size <= room);
    const tight = fits.filter((m) => m.size > room * 0.9);
    const easy = fits.filter((m) => m.size <= room * 0.9);
    const list = [...(easy.length ? [easy[easy.length - 1].n] : []), ...tight.map((m) => `${m.n} (tight)`)];
    const lead = `${tier} GB leaves about ${Math.round(room)} GB for a model`;
    if (!list.length) return `${lead}: none of these fit.`;
    return `${lead}: up to ${list.join(" and ")}.`;
  };
  const select = (value: string) => {
    const tier = Number(value);
    const room = tier * 0.7;
    markChoice(fig, value);
    fig.querySelectorAll<SVGElement>("[data-limit-band]").forEach((band) => {
      const line = band.ownerSVGElement?.querySelector(`[data-tier-line="${value}"]`);
      if (line) band.setAttribute("width", String(Number(line.getAttribute("x1")) - Number(band.getAttribute("x"))));
    });
    fig.querySelectorAll<SVGElement>("[data-tier-line]").forEach((el) => {
      const on = el.dataset.tierLine === value;
      el.style.stroke = on ? "var(--ink)" : "var(--ghost)";
      el.style.strokeWidth = on ? "1.5" : "1";
      el.style.strokeDasharray = on ? "none" : "2 4";
      el.style.opacity = on ? "1" : "0.6";
    });
    fig.querySelectorAll<SVGElement>("[data-tier-label]").forEach((el) => {
      const on = el.dataset.tierLabel === value;
      el.style.fill = on ? "var(--ink)" : "var(--ghost)";
      el.style.fontWeight = on ? "600" : "400";
    });
    for (const row of rows) {
      const size = Number(row.dataset.size);
      const out = size > room;
      const tight = !out && size > room * 0.9;
      row.dataset.state = out ? "out" : tight ? "tight" : "fit";
      const bar = row.querySelector<SVGElement>("[data-bar]");
      if (bar) {
        bar.style.fill = out ? "var(--ghost)" : "var(--ink)";
        bar.style.opacity = out ? "0.45" : tight ? "0.6" : "1";
      }
      const name = row.querySelector<SVGElement>("[data-name-text]");
      if (name) name.style.fill = out ? "var(--ghost)" : "var(--ink)";
    }
    line.textContent = say(tier);
  };
  mountChoices(fig, signal, select);
  select("24");
}

function mountSpeed(fig: HTMLElement, signal: AbortSignal) {
  const line = addLine(fig, "");
  const chips = Array.from(new Set(Array.from(fig.querySelectorAll<SVGElement>("[data-chip]")).map((c) => c.dataset.chip ?? "")));
  const short = (name: string) => name.replace(", ", " ").replace(" GPU", "");
  const select = (value: string, el?: SVGElement) => {
    const gb = Number(value);
    markChoice(fig, value);
    const bws = new Map<string, number>();
    fig.querySelectorAll<SVGElement>("[data-chip]").forEach((chip) => {
      const bw = Number(chip.dataset.bw);
      bws.set(chip.dataset.chip ?? "", bw);
      const tok = chip.querySelector("[data-tok]");
      if (tok) tok.textContent = `${Math.round((0.67 * bw) / gb)} tokens/s`;
    });
    fig.querySelectorAll("[data-speed-head]").forEach((h) => {
      h.textContent = (h.textContent ?? "").replace(/\d+ GB model/, `${gb} GB model`);
    });
    const label = (el ?? fig.querySelector<SVGElement>(`[data-choice="${value}"]`))?.dataset.label ?? "";
    const parts = chips.map((c, i) => {
      const t = Math.round((0.67 * (bws.get(c) ?? 0)) / gb);
      return i === 0 ? `${short(c)} about ${t} tokens a second` : `${short(c)} ${t}`;
    });
    line.textContent =
      `${gb} GB (${label}): ${parts.join(", ")}.` + (gb >= 36 ? " A model this size needs a chip with 64 GB of memory." : "");
  };
  mountChoices(fig, signal, select);
  select("9");
}

function mountExperts(fig: HTMLElement, signal: AbortSignal, calm: boolean) {
  const line = addLine(fig, "Dense: 70B read. Mixture of experts: about 5B read, 14 times less.");
  const dense = Array.from(fig.querySelectorAll<SVGElement>('[data-cell="dense"]'));
  const groups = Array.from(fig.querySelectorAll<SVGElement>("[data-expert]"));
  const count = new Set(groups.map((g) => g.dataset.expert)).size;
  const paint = (el: Element, on: boolean) => {
    const s = (el as SVGElement).style;
    s.fill = on ? "var(--ink)" : "var(--ghost)";
    s.opacity = on ? "1" : "0.3";
  };
  const setDense = (frac: number) => dense.forEach((c, i) => paint(c, i / dense.length < frac));
  let current = groups.find((g) => g.querySelector("[fill='var(--ink,#1a1a1a)']"))?.dataset.expert ?? "";
  const setMoe = (id: string) => {
    current = id;
    groups.forEach((g) => g.querySelectorAll("[data-cell]").forEach((c) => paint(c, g.dataset.expert === id)));
  };
  const another = () => {
    let next = current;
    while (next === current) next = String(Math.floor(Math.random() * count));
    return next;
  };

  let stop = () => {};
  const send = () => {
    stop();
    if (calm) return setMoe(another());
    const steps = 5;
    let at = -1;
    stop = play(3000, signal, (t) => {
      const k = Math.min(steps - 1, Math.floor(t * steps));
      if (k !== at) {
        at = k;
        setMoe(another());
      }
      setDense(t >= 1 ? 1 : Math.min(1, (t * steps - k) * 1.6));
    });
  };

  fig.querySelectorAll("svg").forEach((svg) => svg.setAttribute("role", "group"));
  for (const panel of Array.from(fig.querySelectorAll<SVGElement>("[data-panel]"))) {
    panel.tabIndex = 0;
    panel.setAttribute("role", "button");
    panel.setAttribute("aria-label", "Send a token through the models");
    panel.addEventListener("click", send, { signal });
    panel.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        send();
      },
      { signal },
    );
  }
  line.textContent = "Dense: 70B read. Mixture of experts: about 5B read, 14 times less.";
  if (calm) return;
  onView(fig, signal, send);
}

function mountRuns(fig: HTMLElement, signal: AbortSignal, calm: boolean) {
  mountNames(fig, signal, "Hover or tap a row for the hours.");
  if (calm) return;
  const bars = Array.from(fig.querySelectorAll<SVGElement>("[data-run-bars] [data-bar]"));
  const labels = Array.from(fig.querySelectorAll<SVGElement>("[data-run-labels]"));
  const set = (t: number) => {
    const k = 1 - (1 - t) ** 3;
    bars.forEach((b) => (b.style.transform = `scaleX(${k})`));
    labels.forEach((l) => (l.style.opacity = t < 1 ? "0" : ""));
  };
  set(0);
  onView(fig, signal, () => {
    play(900, signal, (t) => {
      set(t);
      if (t >= 1) bars.forEach((b) => b.style.removeProperty("transform"));
    });
  });
}

function init() {
  const root = document.querySelector<HTMLElement>(".note[data-post-figures]");
  if (!root) return;
  const signal = pageSignal();
  if (started === signal || signal.aborted) return;
  started = signal;
  if (typeof IntersectionObserver === "undefined") return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // a page restored from the router's store may still carry what the last visit added
  root.querySelectorAll(".fig__live, .fig__hit").forEach((el) => el.remove());
  root.querySelectorAll<HTMLElement>("figure.fig[data-fig]").forEach((fig) => {
    if (fig.dataset.fig === "one-direction") mountDirection(fig, signal, calm);
    if (fig.dataset.fig === "names") mountNames(fig, signal);
    if (fig.dataset.fig === "uploads") mountUploads(fig, signal, calm);
    if (fig.dataset.fig === "safeguards") mountSafeguards(fig, signal, calm);
    if (fig.dataset.fig === "fit") mountFit(fig, signal);
    if (fig.dataset.fig === "speed") mountSpeed(fig, signal);
    if (fig.dataset.fig === "experts") mountExperts(fig, signal, calm);
    if (fig.dataset.fig === "runs") mountRuns(fig, signal, calm);
  });
}

init();
document.addEventListener("astro:page-load", init);
