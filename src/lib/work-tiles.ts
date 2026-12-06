import type { CollectionEntry } from "astro:content";
import type { AgvelItem } from "./agvel";
import { slashPath } from "./urls";

/** One work row: its kind (the row's state), the name, one line, and where it goes; icon is the kind's Lucide name. */
export type WorkTile = {
  kind: string;
  icon: string;
  name: string;
  line: string;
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
    name: a.name,
    line: a.sentence,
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
      name: e.data.title,
      line: e.data.note ?? e.data.description,
      href: slashPath(`/work/${e.data.slug}`),
      external: false,
    };
  });
}
