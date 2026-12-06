import type { CollectionEntry } from "astro:content";
import type { AgvelItem } from "./agvel";
import { slashPath } from "./urls";

/** One work tile: a kind chip with its icon, a badge, the name, one line,
 *  a mono figure at the foot, and where it goes. */
export type WorkTile = {
  kind: string;
  icon: string;
  badge: string;
  name: string;
  line: string;
  fig: string;
  href: string;
  external: boolean;
};

const agvelIcons: Record<string, string> = {
  benchmark: "flask-conical",
  dataset: "database",
  paper: "file-text",
};

/** side projects by slug: what kind of thing each is, and its icon */
const craftKinds: Record<string, [string, string]> = {
  "go-1-27-interactive-tour": ["Tour", "route"],
  pismozones: ["Tool", "clock"],
  "repo-rate-visualizer": ["Chart", "chart-line"],
  uuidv8: ["Library", "package"],
};

const title = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function agvelTiles(items: AgvelItem[]): WorkTile[] {
  return items.map((a) => ({
    kind: title(a.kind) || "Release",
    icon: agvelIcons[a.kind] ?? "flask-conical",
    badge: a.version,
    name: a.name,
    line: a.sentence,
    fig: a.date.slice(0, 10),
    href: a.href,
    external: true,
  }));
}

export function craftTiles(entries: CollectionEntry<"craft">[]): WorkTile[] {
  return entries.map((e) => {
    const [kind, icon] = craftKinds[e.data.slug] ?? ["Project", "folder-git-2"];
    return {
      kind,
      icon,
      badge: String(e.data.date.getFullYear()),
      name: e.data.title,
      line: e.data.note ?? e.data.description,
      fig: (e.data.tech ?? []).slice(0, 2).join(" · "),
      href: slashPath(`/work/${e.data.slug}`),
      external: false,
    };
  });
}

/** library notes: a short chip from the first tag */
const tagLabels: Record<string, string> = {
  ai: "AI",
  go: "Go",
  security: "Security",
  payments: "Payments",
  fintech: "Fintech",
  "distributed-systems": "Systems",
  "engineering-practices": "Practice",
  performance: "Performance",
  ethics: "Ethics",
};

export function noteChip(tags: string[] | undefined): string {
  const t = tags?.[0];
  if (!t) return "Note";
  return tagLabels[t] ?? title(t.replace(/-/g, " "));
}
