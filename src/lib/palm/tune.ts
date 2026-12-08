// The palms' settings: what the dev tuning panel changes, and what the scenes read. Production reads the
// defaults; in dev the panel keeps its values in localStorage and announces each change with TUNE_EVENT.

export type Hour = "auto" | "dawn" | "day" | "dusk" | "night";
export type Theme = "site" | "light" | "dark";

export interface PalmTune {
  /** placements */
  hero: boolean;
  grove: boolean;
  end: boolean;
  /** the second palm in the hero, cropped at the top corner */
  companion: boolean;
  /** the hero palm's crown: bent into the card clear of the text, or standing at the edge, cropped */
  heroCrown: "inside" | "edge";
  /** preview only: the hour and theme the page is shown in */
  hour: Hour;
  theme: Theme;
  /** by day, sun on the leaves: on or off, and how strongly */
  shine: boolean;
  shineLevel: number;
  /** wind: sway strength, gust speed, and a pause */
  wind: number;
  gust: number;
  paused: boolean;
  /** tree shape */
  height: number;
  lean: number;
  crown: number;
  fronds: number;
  leaflets: number;
  droop: number;
  nuts: number;
  dead: boolean;
  /** groves */
  grovePalms: number;
  endDensity: number;
  haze: number;
  ridge: boolean;
  /** a new set of trees with the same settings */
  seed: number;
}

export const TUNE_DEFAULTS: PalmTune = {
  hero: true,
  grove: false,
  end: true,
  companion: true,
  heroCrown: "inside",
  hour: "auto",
  theme: "site",
  shine: true,
  shineLevel: 0.6,
  wind: 2.5,
  gust: 1.7,
  paused: false,
  height: 1.01,
  lean: -6.5,
  crown: 1.45,
  fronds: 34,
  leaflets: 1.6,
  droop: 0.9,
  nuts: 16,
  dead: true,
  grovePalms: 7,
  endDensity: 1.8,
  haze: 0.55,
  ridge: true,
  seed: 0,
};

export const TUNE_KEY = "palm-tune";
export const TUNE_EVENT = "palms:tune";

export function readTune(): PalmTune {
  try {
    const raw = localStorage.getItem(TUNE_KEY);
    if (raw) return { ...TUNE_DEFAULTS, ...(JSON.parse(raw) as Partial<PalmTune>) };
  } catch {
    /* a bad or blocked store reads as the defaults */
  }
  return { ...TUNE_DEFAULTS };
}
