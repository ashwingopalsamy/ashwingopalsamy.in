/**
 * scenes - Excalidraw diagrams in Markdown, drawn at build time.
 *
 * A paragraph that holds only an image of a scene file,
 *
 *   ![What the diagram shows](/src/diagrams/<post>/<name>.excalidraw "Optional caption")
 *
 * becomes a figure with the scene as inline SVG (excalidraw.ts draws it): the alt
 * is its accessible name and the title its caption. Paths are written from the
 * repo root, so every post spells them the same way and the content digest below
 * can resolve them without knowing which file it is reading. The figure keeps the
 * Mermaid figure's wrapper and classes, so the prose rhythm is unchanged;
 * `diagram--scene` drops the card around it (prose.css).
 *
 * Runs at the mdast stage, before Astro's image collector would treat the scene as
 * an image asset to import.
 *
 * Caching: Astro's content layer keys a rendered entry by a digest of its Markdown
 * alone, so editing only a scene would keep the old HTML (in dev and across builds).
 * `withScenes()` wraps a collection's loader so an entry's digest also covers the
 * scenes it references and the source of this renderer, and in dev re-syncs the
 * entries that use a scene when it changes. In a build it also draws every
 * referenced scene up front, because the loader logs a render error and carries on:
 * a broken scene has to stop the build there instead.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import type { Loader, LoaderContext } from "astro/loaders";
import type { MdastVisitorContext } from "satteri";
import { renderScene, SceneError } from "./excalidraw";
import { escapeHtml } from "./hast";

const ROOT = process.cwd();
const DIAGRAMS = join(ROOT, "src/diagrams");
/** A change to either file changes how a scene renders. */
const RENDERER = ["src/lib/markdown/excalidraw.ts", "src/lib/markdown/scenes.ts"];
const IS_SCENE = /\.excalidraw$/i;
/** `![alt](/path.excalidraw "title")`, outside fenced code. */
const REFERENCE = /!\[[^\]]*\]\(\s*<?(\/[^\s<>()]+?\.excalidraw)>?(?=[\s)])/gi;
const FENCE = /^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1/gm;

type MdNode = { type: string; url?: string; alt?: string | null; title?: string | null; value?: string; children?: MdNode[] };

const sceneUrl = (url: string | undefined) => {
  const path = (url ?? "").split(/[?#]/)[0];
  return IS_SCENE.test(path) ? decodeURI(path) : null;
};
const significant = (nodes: MdNode[] = []) => nodes.filter((n) => !(n.type === "text" && !(n.value ?? "").trim()));

function figure(url: string, alt: string, title: string): string {
  if (!url.startsWith("/")) {
    throw new SceneError(url, "write a scene's path from the repo root, as /src/diagrams/<post>/<name>.excalidraw");
  }
  if (!alt.trim()) throw new SceneError(url, "needs alt text: ![what the diagram shows](...)");
  const file = join(ROOT, url);
  if (!existsSync(file)) throw new SceneError(url, "does not exist");
  const id = `s${createHash("sha256").update(url).digest("hex").slice(0, 8)}`;
  const { svg } = renderScene(readFileSync(file, "utf8"), url.slice(1), alt.trim(), id);
  const name = relative(DIAGRAMS, file).split(sep).join("/").replace(IS_SCENE, "");
  return (
    `<figure class="diagram diagram--scene is-enhanced is-rendered" data-scene="${escapeHtml(name)}">` +
    `<div class="diagram-canvas">${svg}</div>` +
    (title.trim() ? `<figcaption>${escapeHtml(title.trim())}</figcaption>` : "") +
    `</figure>`
  );
}

/** A build stops on a broken scene; dev shows the message where the figure would be. */
function failed(error: unknown): { rawHtml: string } {
  if (process.env.NODE_ENV === "production" || !(error instanceof SceneError)) throw error;
  console.error(error.message);
  return { rawHtml: `<figure class="diagram diagram--scene" data-scene-error><pre class="diagram-source">${escapeHtml(error.message)}</pre></figure>` };
}

export const scenes = {
  name: "scenes",
  paragraph(node: MdNode) {
    const kids = significant(node.children);
    const image = kids.length === 1 && kids[0].type === "image" ? kids[0] : null;
    const url = sceneUrl(image?.url);
    if (!image || !url) return;
    try {
      return { rawHtml: figure(url, image.alt ?? "", image.title ?? "") };
    } catch (error) {
      return failed(error);
    }
  },
  /** A scene anywhere else (inside a sentence, a link, a list item) cannot become a figure. */
  image(node: MdNode, ctx: MdastVisitorContext) {
    const url = sceneUrl(node.url);
    if (!url) return;
    const parent = ctx.parent(node as never) as unknown as MdNode | undefined;
    if (parent?.type === "paragraph" && significant(parent.children).length === 1) return;
    return failed(new SceneError(url, "a scene must be the only thing in its paragraph"));
  },
};

/* ---- content cache ---------------------------------------------------- */

/** Root-relative scene paths a Markdown file references. */
function references(markdown: string): string[] {
  const refs = new Set<string>();
  for (const m of markdown.replace(FENCE, "").matchAll(REFERENCE)) refs.add(decodeURI(m[1]));
  return [...refs];
}

function* markdownFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (entry.isFile() && /\.mdx?$/.test(entry.name)) yield join(entry.parentPath, entry.name);
  }
}

/**
 * Wrap a Markdown collection's loader so a scene edit re-renders the entries that
 * use it (see the header). Every collection whose entries reference scenes needs it.
 */
export function withScenes(loader: Loader): Loader {
  return {
    ...loader,
    async load(ctx: LoaderContext) {
      const renderer = RENDERER.map((f) => readFileSync(join(ROOT, f), "utf8")).join("\0");
      // the loader's own re-sync, captured so a scene change can ask it to re-read an entry
      const resync: ((path: string) => unknown)[] = [];
      const watcher = ctx.watcher && new Proxy(ctx.watcher, {
        get(target, prop, receiver) {
          if (prop !== "on") return Reflect.get(target, prop, receiver);
          return (event: "change", listener: (path: string) => unknown) => {
            if (event === "change") resync.push(listener);
            return target.on(event, listener);
          };
        },
      });

      const generateDigest: LoaderContext["generateDigest"] = (data) => {
        const refs = typeof data === "string" ? references(data) : [];
        if (!refs.length) return ctx.generateDigest(data);
        const parts = [data as string, renderer];
        for (const ref of refs) {
          const file = join(ROOT, ref);
          const source = existsSync(file) ? readFileSync(file, "utf8") : null;
          if (!ctx.watcher) {
            if (source === null) throw new SceneError(ref.slice(1), "is referenced from Markdown but does not exist");
            renderScene(source, ref.slice(1), "check", "check");
          }
          parts.push(ref, source ?? "(missing)");
        }
        return ctx.generateDigest(parts.join("\0"));
      };

      await loader.load({ ...ctx, watcher, generateDigest });
      if (!ctx.watcher) return;

      const onScene = (path: string) => {
        if (!IS_SCENE.test(path)) return;
        const ref = `/${relative(ROOT, path).split(sep).join("/")}`;
        for (const file of markdownFiles(join(ROOT, "src/content"))) {
          if (!references(readFileSync(file, "utf8")).includes(ref)) continue;
          for (const listener of resync) listener(file);
        }
      };
      ctx.watcher.on("change", onScene);
      ctx.watcher.on("add", onScene);
      ctx.watcher.on("unlink", onScene);
    },
  };
}
