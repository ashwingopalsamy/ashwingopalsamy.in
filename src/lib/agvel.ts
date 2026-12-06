import fallbackJson from "../data/agvel-feed.json";

export const AGVEL_FEED_URL = "https://agvel.org/feed.json";
export const AGVEL_URL = "https://agvel.org/";
export const AGVEL_LIMIT = 6;

/** kind: the feed's first tag, lowercased ("benchmark", "dataset", "paper"); key: the URL's last path segment;
 *  version: the release version in the title ("v1.1.0"), or "" when it has none. */
export type AgvelItem = { name: string; sentence: string; href: string; date: string; kind: string; key: string; version: string };

export interface AgvelLoadOptions {
  fetcher?: typeof fetch;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 3_000;
let cachedWork: Promise<AgvelItem[]> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isAgvelUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).origin === "https://agvel.org";
  } catch {
    return false;
  }
}

function cleanName(title: string, tag: unknown): string {
  let name = title.trim();
  if (typeof tag === "string" && name.startsWith(`${tag}: `)) name = name.slice(tag.length + 2);
  return name.replace(/\s+v\d+(?:\.\d+){0,2}$/, "");
}

export function parseAgvelFeed(payload: unknown): AgvelItem[] | null {
  if (!isRecord(payload) || !Array.isArray(payload.items)) return null;

  const newest = new Map<string, AgvelItem>();
  for (const entry of payload.items) {
    if (!isRecord(entry)) continue;
    const { url, title, summary, date_published: published, tags } = entry;
    if (!isAgvelUrl(url) || !nonEmpty(title) || !nonEmpty(summary) || typeof published !== "string") continue;
    const when = new Date(published);
    if (Number.isNaN(when.valueOf())) continue;
    const item: AgvelItem = {
      name: cleanName(title, Array.isArray(tags) ? tags[0] : undefined),
      sentence: summary.trim(),
      href: url,
      date: when.toISOString(),
      kind: Array.isArray(tags) && typeof tags[0] === "string" ? tags[0].trim().toLowerCase() : "",
      key: new URL(url).pathname.split("/").filter(Boolean).pop() ?? "",
      version: title.trim().match(/\s(v\d+(?:\.\d+){0,2})$/)?.[1] ?? "",
    };
    const seen = newest.get(url);
    if (!seen || item.date > seen.date) newest.set(url, item);
  }

  const items = [...newest.values()].sort((a, b) => b.date.localeCompare(a.date));
  return items.length > 0 ? items : null;
}

const fallback = parseAgvelFeed(fallbackJson);

if (!fallback) {
  throw new Error("Invalid Agvel feed fallback snapshot");
}

export async function loadAgvelWork({
  fetcher = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: AgvelLoadOptions = {}): Promise<AgvelItem[]> {
  if (typeof fetcher !== "function") return fallback!;

  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetcher(AGVEL_FEED_URL, {
      signal: controller.signal,
      headers: { Accept: "application/feed+json, application/json" },
    });
    if (!response.ok) return fallback!;
    return parseAgvelFeed(await response.json()) ?? fallback!;
  } catch {
    return fallback!;
  } finally {
    globalThis.clearTimeout(timeout);
  }
}

export function getAgvelWork(options?: AgvelLoadOptions): Promise<AgvelItem[]> {
  if (options) return loadAgvelWork(options);
  cachedWork ??= loadAgvelWork();
  return cachedWork;
}
