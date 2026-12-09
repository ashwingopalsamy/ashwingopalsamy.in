import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CollectionEntry } from "astro:content";
import { CANONICAL_KNOWLEDGE } from "../data/canonical-knowledge";
import { site } from "../data/home";
import { absUrl } from "./urls";

const personRef = { "@id": CANONICAL_KNOWLEDGE.personId };

const loc = CANONICAL_KNOWLEDGE.location;

/** Pollachi as a linked entity. No country: the region carries the place. */
const pollachi = {
  "@type": "City",
  name: loc.city,
  sameAs: loc.citySameAs,
  geo: { "@type": "GeoCoordinates", latitude: loc.latitude, longitude: loc.longitude },
  containedInPlace: { "@type": "AdministrativeArea", name: loc.region, sameAs: loc.regionSameAs },
};

/** knowsAbout entries that resolve to a known entity; the rest stay plain text. */
const topicEntities: Record<string, object> = {
  Go: {
    "@type": "ComputerLanguage",
    name: "Go",
    alternateName: "Golang",
    sameAs: ["https://en.wikipedia.org/wiki/Go_(programming_language)", "https://www.wikidata.org/wiki/Q37227"],
  },
};

/** Education institutions resolved to their full names and public entity pages. */
const institutionEntities: Record<string, { name: string; sameAs?: string[] }> = {
  "UT Austin": { name: "The University of Texas at Austin", sameAs: ["https://en.wikipedia.org/wiki/University_of_Texas_at_Austin"] },
};

/** Site-wide Person node. Pages reference it by @id rather than duplicating. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": CANONICAL_KNOWLEDGE.personId,
    name: CANONICAL_KNOWLEDGE.name,
    givenName: CANONICAL_KNOWLEDGE.givenName,
    familyName: CANONICAL_KNOWLEDGE.familyName,
    alternateName: CANONICAL_KNOWLEDGE.alternateNames,
    url: absUrl("/"),
    email: CANONICAL_KNOWLEDGE.canonicalLinks.email,
    image: CANONICAL_KNOWLEDGE.portraitUrl,
    jobTitle: CANONICAL_KNOWLEDGE.currentEmployment.role,
    worksFor: {
      "@type": "Organization",
      name: "Pismo",
      url: "https://www.pismo.io",
      address: {
        "@type": "PostalAddress",
        addressCountry: "US",
      },
      parentOrganization: {
        "@type": "Organization",
        name: "Visa",
        url: "https://www.visa.com",
        address: {
          "@type": "PostalAddress",
          addressCountry: "US",
        },
      },
    },
    homeLocation: {
      ...pollachi,
      address: {
        "@type": "PostalAddress",
        addressLocality: loc.city,
        addressRegion: loc.region,
      },
    },
    hasOccupation: [
      {
        "@type": "Occupation",
        name: "Software Engineer",
        alternateName: ["Software Developer", "Go Developer", "Golang Engineer", "Backend Engineer"],
        occupationLocation: pollachi,
      },
      {
        "@type": "Occupation",
        name: "AI Researcher",
        alternateName: ["Applied AI Researcher", "LLM Evaluation Researcher"],
        occupationLocation: pollachi,
      },
    ],
    affiliation: {
      "@type": "ResearchOrganization",
      name: "Agvel",
      url: "https://agvel.org",
      description: "Independent applied AI research lab publishing open LLM benchmarks, datasets and evaluations.",
      founder: { "@id": CANONICAL_KNOWLEDGE.personId },
    },
    description: CANONICAL_KNOWLEDGE.description,
    disambiguatingDescription: CANONICAL_KNOWLEDGE.disambiguatingDescription,
    knowsAbout: CANONICAL_KNOWLEDGE.knowsAbout.map((topic) => topicEntities[topic] ?? topic),
    alumniOf: [
      ...CANONICAL_KNOWLEDGE.education.map((edu) => ({
        "@type": "CollegeOrUniversity",
        ...(institutionEntities[edu.institution] ?? { name: edu.institution }),
      })),
      ...CANONICAL_KNOWLEDGE.previousEmployment.map((prev) => ({
        "@type": "Organization",
        name: prev.company,
      })),
    ],
    sameAs: [
      CANONICAL_KNOWLEDGE.canonicalLinks.github,
      CANONICAL_KNOWLEDGE.canonicalLinks.linkedin,
      CANONICAL_KNOWLEDGE.canonicalLinks.x,
      CANONICAL_KNOWLEDGE.canonicalLinks.scholar,
      CANONICAL_KNOWLEDGE.canonicalLinks.orcid,
      CANONICAL_KNOWLEDGE.canonicalLinks.researchgate,
      CANONICAL_KNOWLEDGE.canonicalLinks.figma,
      CANONICAL_KNOWLEDGE.canonicalLinks.dribbble,
      CANONICAL_KNOWLEDGE.canonicalLinks.arena,
      CANONICAL_KNOWLEDGE.canonicalLinks.cosmos,
    ].filter(Boolean) as string[],
  };
}

/** Site-wide Organization node with contactPoint and address. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: "Ashwin Gopalsamy",
    alternateName: "ashwingopalsamy.in",
    url: absUrl("/"),
    logo: `${site.url}/icon-512.png`,
    image: CANONICAL_KNOWLEDGE.portraitUrl,
    description: CANONICAL_KNOWLEDGE.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: CANONICAL_KNOWLEDGE.location.city,
      addressRegion: CANONICAL_KNOWLEDGE.location.region,
    },
    contactPoint: {
      "@type": "ContactPoint",
      email: CANONICAL_KNOWLEDGE.email,
      contactType: "customer support",
      availableLanguage: ["en", "ta"],
    },
    sameAs: [
      CANONICAL_KNOWLEDGE.canonicalLinks.github,
      CANONICAL_KNOWLEDGE.canonicalLinks.linkedin,
      CANONICAL_KNOWLEDGE.canonicalLinks.x,
    ],
  };
}

/** Homepage-only WebSite node - teaches Google the preferred site name. */
export function webSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: "Ashwin Gopalsamy",
    alternateName: [
      "ashwingopalsamy.in",
      "Ashwin Gopalsamy Developer Resources",
      "Ashwin Gopalsamy Portfolio",
    ],
    url: absUrl("/"),
    inLanguage: "en",
    publisher: personRef,
  };
}

export function craftJsonLd(
  entry: CollectionEntry<"craft">,
  url: string,
) {
  const pageUrl = absUrl(url);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#software`,
    url: pageUrl,
    name: entry.data.title,
    description: entry.data.description,
    author: personRef,
    datePublished: entry.data.date.toISOString(),
    ...(entry.data.github ? { codeRepository: entry.data.github } : {}),
    ...(entry.data.tech.length
      ? { applicationCategory: "DeveloperApplication", keywords: entry.data.tech.join(", ") }
      : {}),
  };
}

function review(take: string | undefined, rating: "up" | "mixed" | "down" | undefined) {
  if (!take && !rating) return undefined;
  return {
    "@type": "Review",
    author: personRef,
    reviewBody: take,
    ...(rating
      ? {
          reviewRating: {
            "@type": "Rating",
            ratingValue: rating === "up" ? "positive" : rating === "down" ? "negative" : "mixed",
          },
        }
      : {}),
  };
}

export function collectionPageJsonLd(opts: {
  url: string;
  name: string;
  description?: string;
  items: { url: string; name: string }[];
}) {
  const pageUrl = absUrl(opts.url);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collectionpage`,
    url: pageUrl,
    name: opts.name,
    ...(opts.description ? { description: opts.description } : {}),
    isPartOf: { "@id": `${site.url}/#website` },
    author: personRef,
    about: personRef,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: opts.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absUrl(item.url),
        name: item.name,
      })),
    },
  };
}

export function libraryCollectionPageJsonLd(
  itemUrls: { url: string; name: string }[],
) {
  return collectionPageJsonLd({
    url: "/library",
    name: "Library",
    items: itemUrls,
  });
}

export function bookJsonLd(entry: CollectionEntry<"books">, url: string) {
  const pageUrl = absUrl(url);
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${pageUrl}#book`,
    url: pageUrl,
    name: entry.data.title,
    author: { "@type": "Person", name: entry.data.author },
    review: review(entry.data.take, entry.data.rating),
  };
}

export function watchJsonLd(entry: CollectionEntry<"watch">, url: string) {
  const pageUrl = absUrl(url);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${pageUrl}#creativework`,
    url: pageUrl,
    name: entry.data.title,
    genre: entry.data.tags,
    publisher: { "@type": "Organization", name: entry.data.platform },
    review: review(entry.data.take, entry.data.rating),
  };
}

/** Hero crops that sit beside a note's 1200x630 social card (`<name>.png`) as
 *  `<name>-16x9|4x3|1x1.png`. Search surfaces want several aspect ratios. */
const NOTE_IMAGE_VARIANTS = [
  { suffix: "-16x9", width: 1280, height: 720 },
  { suffix: "-4x3", width: 1200, height: 900 },
  { suffix: "-1x1", width: 1200, height: 1200 },
  { suffix: "", width: 1200, height: 630 },
] as const;

/** ImageObjects for the variants that exist under public/ at build time; the
 *  plain URL when none do or the image is off-site. */
function noteImageObjects(image: string) {
  const m = /^(\/.+)\.(png)$/i.exec(image);
  if (!m) return absUrl(image);
  const [, base, ext] = m;
  const found = NOTE_IMAGE_VARIANTS
    .map(({ suffix, width, height }) => ({ path: `${base}${suffix}.${ext}`, width, height }))
    .filter(({ path }) => existsSync(join(process.cwd(), "public", path)))
    .map(({ path, width, height }) => ({ "@type": "ImageObject", url: absUrl(path), width, height }));
  return found.length ? found : absUrl(image);
}

export function noteJsonLd(
  entry: CollectionEntry<"notes">,
  url: string,
  opts: {
    description?: string;
    wordCount?: number;
    readingMinutes?: number;
    tags?: string[];
    image?: string;
    section?: string;
  } = {},
) {
  const pageUrl = absUrl(url);
  const image = entry.data.image ? noteImageObjects(entry.data.image) : opts.image;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${pageUrl}#blogposting`,
    url: pageUrl,
    headline: entry.data.title,
    description: opts.description ?? entry.data.title,
    datePublished: entry.data.date.toISOString(),
    dateModified: (entry.data.updated ?? entry.data.date).toISOString(),
    inLanguage: "en",
    author: personRef,
    publisher: personRef,
    mainEntityOfPage: pageUrl,
    isAccessibleForFree: true,
    ...(opts.section ? { articleSection: opts.section } : {}),
    ...(image ? { image } : {}),
    ...(opts.tags?.length ? { keywords: opts.tags.join(", ") } : {}),
    ...(typeof opts.wordCount === "number" ? { wordCount: opts.wordCount } : {}),
    ...(typeof opts.readingMinutes === "number"
      ? { timeRequired: `PT${Math.max(1, opts.readingMinutes)}M` }
      : {}),
  };
}

/** BreadcrumbList for a note: Home, Library, then Note. */
export function noteBreadcrumbJsonLd(title: string, url: string) {
  const pageUrl = absUrl(url);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "Library", item: absUrl("/library") },
      { "@type": "ListItem", position: 3, name: title, item: pageUrl },
    ],
  };
}
