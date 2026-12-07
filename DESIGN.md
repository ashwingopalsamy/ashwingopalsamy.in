---
version: alpha
name: Design notes for ashwingopalsamy.in
description: "The implementation reference for the site's visual and interaction system: the bento card layout every page uses, and the site's own chrome."
namingNote: I call these greys Valyrian Steel. I like Game of Thrones, and the name stuck.
colors:
  neutral-01: "oklch(1 0 0)"
  neutral-02: "oklch(0.94 0.002 240)"
  neutral-03: "oklch(0.9 0.003 240)"
  neutral-04: "oklch(0.85 0.004 240)"
  neutral-05: "oklch(0.75 0.005 240)"
  neutral-06: "oklch(0.54 0.006 240)"
  neutral-07: "oklch(0.4 0.005 240)"
  neutral-08: "oklch(0.3 0.004 240)"
  neutral-09: "oklch(0.2 0.003 240)"
  warning-light: "oklch(0.76 0.16 65)"
  warning-dark: "oklch(0.78 0.15 65)"
  information-light: "oklch(0.58 0.19 255)"
  information-dark: "oklch(0.66 0.18 255)"
  important-light: "oklch(0.55 0.24 290)"
  important-dark: "oklch(0.64 0.22 290)"
  caution-light: "oklch(0.62 0.22 25)"
  caution-dark: "oklch(0.66 0.2 25)"
  success-light: "oklch(0.68 0.16 155)"
  success-dark: "oklch(0.72 0.15 155)"
  # controls: CSS names at their light values; global.css restates each for dark and the no-JS mirror
  glass-fill: "var(--canvas)"
  glass-fill-hover: "color-mix(in oklch, var(--ink) 4.5%, var(--canvas))"
  glass-fill-press: "color-mix(in oklch, var(--ink) 8%, var(--canvas))"
  ink-fill: "linear-gradient(180deg, oklch(0.33 0.004 240), oklch(0.2 0.003 240))"
  ink-fill-press: "linear-gradient(180deg, oklch(0.27 0.004 240), oklch(0.16 0.003 240))"
  wash: "color-mix(in oklch, var(--ink) 4.5%, transparent)"
  wash-press: "color-mix(in oklch, var(--ink) 8%, transparent)"
  edge-soft: "color-mix(in oklch, var(--ink) 8%, transparent)"
  edge: "color-mix(in oklch, var(--ink) 11%, transparent)"
  edge-strong: "color-mix(in oklch, var(--ink) 20%, transparent)"
  ok-ink: "oklch(0.47 0.12 155)"
  ok-wash: "color-mix(in oklch, var(--acc-green) 13%, transparent)"
  ok-edge: "color-mix(in oklch, var(--acc-green) 42%, transparent)"
  err-ink: "oklch(0.5 0.18 25)"
  err-wash: "color-mix(in oklch, var(--acc-red) 11%, transparent)"
  err-edge: "color-mix(in oklch, var(--acc-red) 38%, transparent)"
  toast-bg: "color-mix(in oklch, var(--color-9) 90%, transparent)"
  toast-ink: "oklch(1 0 0)"
  link-wash-press: "color-mix(in oklch, var(--ink) 14%, transparent)"
typography:
  geist-400:
    fontFamily: Geist Variable, Geist Fallback, system-ui, sans-serif
    fontWeight: 400
    lineHeight: 1.68
    letterSpacing: 0em
    fontFeature: '"calt", "liga"'
  geist-450:
    fontFamily: Geist Variable, Geist Fallback, system-ui, sans-serif
    fontWeight: 450
    lineHeight: 1
  geist-500:
    fontFamily: Geist Variable, Geist Fallback, system-ui, sans-serif
    fontWeight: 500
    lineHeight: 1.4
  geist-550:
    fontFamily: Geist Variable, Geist Fallback, system-ui, sans-serif
    fontWeight: 550
    lineHeight: 1.3
    letterSpacing: -0.012em
  geist-600:
    fontFamily: Geist Variable, Geist Fallback, system-ui, sans-serif
    fontWeight: 600
    lineHeight: 1.3
  jetbrains-mono-400:
    fontFamily: JetBrains Mono, JetBrains Mono Fallback, ui-monospace, monospace
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.01em
typeScale:
  text-2xs: 0.625rem
  text-ui: 0.9375rem
  text-ui-sm: 0.8125rem
  text-xs: "clamp(0.68rem, 0.66rem + 0.1vw, 0.75rem)"
  text-sm: "clamp(0.8rem, 0.78rem + 0.12vw, 0.875rem)"
  text-base: "clamp(1rem, 0.97rem + 0.18vw, 1.0625rem)"
  text-md: "clamp(1.05rem, 1.02rem + 0.2vw, 1.15rem)"
  text-lg: "clamp(1.12rem, 1.05rem + 0.35vw, 1.28rem)"
  text-xl: "clamp(1.25rem, 1.15rem + 0.5vw, 1.4rem)"
  text-display: "clamp(1.7rem, 1.45rem + 1.2vw, 1.95rem)"
rounded:
  r-1: 2px
  r-2: 4px
  r-3: 8px
  r-4: 12px
  r-5: 16px
  r-6: 20px
  r-pill: 999px
  r-diamond: 0.75px
  tile-r: 16px
  code-r: 20px
  nestingRule: "--r-inner = max(--r-1, --r-outer - --r-gap)"
spacing:
  step: 4px
  step-1: 4px
  step-2: 8px
  step-3: 12px
  step-4: 16px
  step-5: 24px
  step-6: 32px
  step-7: 48px
  step-8: 64px
  step-9: 96px
  cap-48: 48px
  cap-40: 40px
  cap-32: 32px
  cap-28: 28px
  cap-20: 20px
  cap-px-48: 20px
  cap-px-40: 16px
  cap-px-32: 12px
  cap-px-28: 12px
  cap-px-20: 8px
  cap-icon-trim: 4px
  cap-gap-lg: 8px
  cap-gap-sm: 4px
  hit: 44px
  track-inset: 4px
  row-min: 48px
  row-pad: 12px
  row-bleed: 12px
  rhythm: "1rem * 1.68, one body line box; editorial gaps are multiples of it"
breakpoints:
  compact: "max-width: 38rem, phone layout, five-track bottom navigation"
  regular: "min-width: 42.5rem"
  toc: "min-width: 72rem, floating table of contents"
  bento-stack-wide: "max-width: 60rem, spans 5, 6 and 7 go full width"
  bento-stack: "max-width: 52rem, spans 4 and 8 go full width"
zIndex:
  z-base: 0
  z-veil: 5
  z-raised: 10
  z-sticky: 20
  z-progress: 30
  z-toast: 40
  z-overlay: 60
  z-frame: 70
motion:
  ease-enter: cubic-bezier(0.16, 1, 0.3, 1)
  ease-exit: cubic-bezier(0.55, 0, 1, 0.45)
  ease-travel: cubic-bezier(0.65, 0, 0.35, 1)
  ease-snap: cubic-bezier(0.2, 0, 0, 1)
  ease-spring-snap: "linear() sampled from stiffness 900 / damping 46, ~247ms, 2.3% overshoot"
  ease-spring-soft: "linear() sampled from stiffness 700 / damping 46, ~189ms, critically damped"
  ease-spring-pop: "linear() sampled from stiffness 900 / damping 34, ~313ms, 11.5% overshoot"
  dur-press: 70ms
  dur-tint: 110ms
  dur-nudge: 150ms
  dur-shift: 200ms
  dur-enter: 240ms
  dur-exit: 120ms
  dur-overlay: 280ms
  dur-route-out: 90ms
  dur-route-in: 200ms
  dur-route-delay: 40ms
  ease-overshoot: "cubic-bezier(0, 0, 0, 1.25)"
  ease-morph: "cubic-bezier(0, 0, 0.5, 1)"
  ease-pulse: "cubic-bezier(0.4, 0, 0.6, 1)"
  ease-sway: "cubic-bezier(0.42, 0, 0.58, 1)"
  dur-hero: 620ms
  dur-spin: 800ms
  dur-pulse: 3.6s
  press-scale: 0.96
  press-scale-inline: 0.99
  dur-spring-snap: 247ms
  dur-spring-soft: 189ms
  dur-spring-pop: 313ms
  dur-afterglow: 220ms
  dur-dwell: 400ms
  dur-hold: 1.6s
  dur-toast: 4s
bento:
  surfaces:
    base: { light: "oklch(1 0 0)", dark: "oklch(0.13 0.003 240)" }
    card: { light: "oklch(0.966 0.002 240)", dark: "oklch(0.185 0.003 240)" }
    canvas: { light: "oklch(1 0 0)", dark: "oklch(0.235 0.003 240)" }
    ink: { light: "oklch(0.2 0.003 240)", dark: "oklch(1 0 0)" }
    ink2: { light: "oklch(0.3 0.004 240)", dark: "oklch(0.9 0.003 240)" }
    ghost: { light: "oklch(0.49 0.006 240)", dark: "oklch(0.72 0.005 240)" }
    faint: { light: "oklch(0.75 0.005 240)", dark: "oklch(0.4 0.005 240)" }
    dk-fill: { light: "oklch(0.2 0.003 240)", dark: "oklch(0.235 0.003 240)" }
    dk-canvas: { light: "oklch(0.27 0.003 240)", dark: "oklch(0.3 0.003 240)" }
  geometry:
    margin-and-gap: "8px, 4px under 38rem (--b-m)"
    card-radius: "20px, 16px under 38rem (--b-r)"
    card-padding: "clamp(24px, 1rem + 2vw, 48px) (--b-pad)"
    headline: "clamp(1.65rem, 1.05rem + 1.75vw, 2.75rem) (--b-hl)"
    lead: "clamp(1.3rem, 1.02rem + 0.85vw, 1.8rem) (--b-h2)"
    rhythm: "calc(1rem * 1.68) (--b-rhythm)"
  durations:
    press: 70ms
    tint: 110ms
    exit: 120ms
    shift: 200ms
    afterglow: 220ms
    enter: 240ms
    overlay: 280ms
    card-enter: 520ms
    roll: 680ms
    roll-interval: 2400ms
    route-out: 160ms
    route-in: 200ms
  easing:
    ease-enter: cubic-bezier(0.16, 1, 0.3, 1)
    ease-exit: cubic-bezier(0.55, 0, 1, 0.45)
    ease-travel: cubic-bezier(0.65, 0, 0.35, 1)
    ease-snap: cubic-bezier(0.2, 0, 0, 1)
    spring-snap: "linear() spring, settles with a slight overshoot (about 2%)"
    spring-soft: "linear() spring, critically damped, no overshoot"
    spring-pop: "linear() spring, overshoots by about 11% and settles"
components:
  desktop-navigation:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-400}"
    rounded: "{rounded.r-pill}"
    padding: 4px
    height: 46px
  desktop-navigation-active:
    backgroundColor: "{colors.neutral-09}"
    textColor: "{colors.neutral-01}"
    typography: "{typography.geist-450}"
    rounded: "{rounded.r-pill}"
    padding: 8px
  mobile-navigation:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-400}"
    rounded: "{rounded.r-pill}"
    padding: 4px
    height: 52px
    width: 100%
  toast:
    backgroundColor: "{colors.neutral-09}"
    textColor: "{colors.neutral-01}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 8px
    height: 48px
  capsule-ink:
    backgroundColor: "{colors.neutral-09}"
    textColor: "{colors.neutral-01}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 20px
    height: 48px
  capsule-glass:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 20px
    height: 48px
  capsule-quiet:
    textColor: "{colors.neutral-06}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 16px
    height: 40px
  capsule-action:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 12px
    height: 32px
  chip:
    backgroundColor: "{colors.neutral-02}"
    textColor: "{colors.neutral-08}"
    typography: "{typography.geist-450}"
    rounded: "{rounded.r-pill}"
    padding: 12px
    height: 28px
  chip-selected:
    backgroundColor: "{colors.neutral-09}"
    textColor: "{colors.neutral-01}"
    typography: "{typography.geist-450}"
    rounded: "{rounded.r-pill}"
    padding: 12px
    height: 28px
  row:
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-4}"
    padding: 12px
    height: 48px
  segmented:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-08}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 4px
    height: 48px
  segmented-active:
    backgroundColor: "{colors.neutral-09}"
    textColor: "{colors.neutral-01}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 16px
    height: 40px
  tooltip:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-500}"
    rounded: "{rounded.r-pill}"
    padding: 12px
    height: 28px
  progress-bar:
    backgroundColor: "{colors.neutral-09}"
    textColor: "#ffffff"
    rounded: "{rounded.r-1}"
    height: 2px
    width: 100px
  utility-input:
    backgroundColor: "{colors.neutral-01}"
    textColor: "{colors.neutral-09}"
    typography: "{typography.geist-400}"
    rounded: "{rounded.r-2}"
    padding: 12px
---

# Design notes for ashwingopalsamy.in

## Overview

Every page is a bento page: full-bleed cards on a 12-column grid, inside one rail. The card design comes from agvel.org, my research site, carried over with this site's content. Pages opt in with `layout="bento"` on `Page.astro`.

What stays this site's own: the chrome (logo and back chip, nav pill, phone bottom nav, command palette, toast, segmented controls, footer controls), the Spotify embed, the map and the live clock.

All bento classes carry a `b-` prefix and all tokens a `--b-*` prefix. Tokens are defined only under `:root[data-layout="bento"]`, so nothing reaches a page that does not opt in. The source of truth is `src/styles/bento.css`; the numbers below are copied from it.

## Colors

Nine greys, Valyrian Steel (see `namingNote`): OKLCH at hue 240, `--b-c1` (white) to `--b-c9` (near black). One temperature from end to end. Dark mode turns the ramp around and the hierarchy holds.

| Role | Token | Light | Dark |
|---|---|---|---|
| Page base | `--b-base` | `--b-c1` | 0.13 |
| Card | `--b-card` | 0.966 | 0.185 |
| Raised surface | `--b-canvas` | `--b-c1` | 0.235 |
| Ink | `--b-ink` | `--b-c9` (0.2) | `--b-c1` |
| Second ink | `--b-ink2` | `--b-c8` (0.3) | `--b-c3` (0.9) |
| Ghost | `--b-ghost` | 0.49 | 0.72 |
| Faint | `--b-faint` | `--b-c5` (0.75) | `--b-c7` (0.4) |
| Dark card fill | `--b-dk-fill` | 0.2 | 0.235 |
| Dark card raised | `--b-dk-canvas` | 0.27 | 0.3 |

Without JS no `data-theme` is set, so a media query follows the device theme with the same dark values.

Hairlines and washes are ink percentages, never raw greys: `--b-edge-soft` 8%, `--b-edge` 11%, `--b-edge-strong` 20%, `--b-wash` 4.5%, `--b-wash-press` 8%.

Accents (`--b-green`, `--b-amber`, `--b-red`) appear only for state and never alone: the copy check is green, the rolling word's current entry is amber, a missing value is struck through in red.

### Dark card

`.b-dk` is dark in both themes. It restates the same `--b-*` names with dark values, plus this site's own tokens (`--ink`, `--canvas`, `--muted`, `--ghost`, `--rule`, the glass and ink fills, the toast pair), so components work inside it unchanged. The restated values are `global.css`'s dark block; keep the two in step. Its card fill is `--b-dk-fill`.

### Sky

`--sky-tone` follows the hour in Pollachi (IST, a fixed UTC+05:30): dawn 05:00 to 08:00, day 08:00 to 17:00, dusk 17:00 to 19:30, night otherwise. The boot script stamps `data-sky` on the root before paint, on every page swap and once a minute.

`.b-sky` (the hero card) mixes the tone into the card colour as a radial gradient: 62% at the source, 22% halfway, none at the edge. It mixes in oklab, not oklch. The card is near-achromatic, so a polar mix swings dawn and dusk the short way round in hue. The tone eases over 1s when the day-part turns. Without JS it is the day tone.

## Typography

Geist, variable, everywhere. No serif, no italic. Emphasis comes from value (ink against ghost), not weight or slant. Body is 16px on 1.68 with `calt` and `liga`.

| Role | Class | Weight | Size |
|---|---|---|---|
| Headline | `.b-two` | 480 | `--b-hl`, line 1.16, tracking -0.024em, 28ch, balanced |
| Lead | `.b-two.b-sm` | 480 | `--b-h2`, line 1.26, tracking -0.016em, 40ch |
| Card title | `.b-sh` | 580 | 16px |
| Row title | `.b-lst b`, `.b-lim b`, `.b-pl b` | 500 | 16px |
| Body | | 400 | 16px on 1.68 |
| Line under a title, state | `.b-d`, `.b-st`, `.b-cd` | 400 | 14 to 15px in ghost |
| Key and value | `.b-kv` | 450 for values | 14px |
| Key figure | `.b-kf b`, `.b-stat` | 480 | `--b-h2` (1.4rem under 38rem) |

A two-tone headline is an ink sentence followed by `<span class="b-g">` for its ghost continuation, at the same weight. A link inside it is `.b-u`: ink, no underline.

Figures use `font-variant-numeric: tabular-nums` in Geist. `.b-mono` is only that, not a monospace face. Monospace appears in code blocks only (JetBrains Mono).

## Layout

### Grid

`.b-page` is a 12-column grid with `gap` and `padding` both `--b-m` (8px, 4px under 38rem), so the margin and the gap are one width and the page reads as one surface cut into cards. `.b-card` spans 12 by default, has radius `--b-r` and padding `--b-pad`, and is a flex column.

| Class | Columns |
|---|---|
| `.b-s4`, `.b-c4` | 4 |
| `.b-s5` | 5 |
| `.b-s6` | 6 |
| `.b-s7` | 7 |
| `.b-s8` | 8 |
| none | 12 |

Heights: `.b-mid` 440px minimum, `.b-hero` `max(560px, 72svh - 2 * margin)`, `.b-tall` `max(620px, 100svh - 2 * margin)`. A card holds its minimum; content grows it.

Stacking: below 60rem `.b-s5`, `.b-s6`, `.b-s7` and `.b-c4` go full width, `.b-mid` and `.b-c4.b-mid` drop their minimum height, and `.b-hero` shrinks to `max(520px, 64svh)`. Below 52rem `.b-s4` and `.b-s8` go full width too, and the article contents card hides. Below 38rem margin and gap become 4px and the radius 16px.

### The rail

The header's two outer edges are the page's two lines. `.column-header` takes inline padding `--b-m + --b-pad`, so the back chip starts and the nav pill ends exactly where every card's content does. The rules that keep everything on those lines:

- A card's padding puts its first letter under the back chip, at every width.
- Rows never pull out past the card's text edge. A hovered row answers with its arrow, not a wash.
- Pillars pull out by `--b-pad` onto the page columns and each point is inset by `--b-pad` again, so every text edge is still a card text edge.
- The footer takes inline padding `--b-m + --b-pad`, so the wordmark, the links and the clock start and end on the same lines.
- A first-row card whose top sits under the floating header takes `.b-ub` (top padding `64px + --b-pad`, plain `--b-pad` below 52rem).

### Head card and list card

A `.b-card.b-s4.b-mid` whose first child is an icon disc (`.b-ic`) and which is followed by a `.b-card.b-mid` is a head card beside its list card, from 60rem up. Both drop their minimum height and take their content's height. The head card becomes a grid: the lead on the left, the disc at its top right. The list must be the list card's first child; its `margin-top` is trimmed so the first row title's cap top meets the lead's first line (the lead's cap top is at 0.275 of `--b-h2`, a row title's at 18.32px). A `.b-foot` in the head card sits on its bottom padding line.

### Pillars

`.b-pil` holds an `h2.b-two.b-sm` and `.b-pl`, a subgrid of points on the page's own 12 columns. Four points take 3 columns each, three take 4, two take 6. Below 60rem the points go two across with the pull-out removed, below 38rem one across.

### Phones

`.b-body` reserves `--mobile-chrome-clearance` at the bottom for the fixed bottom nav.

## Elevation & Depth

Cards are flat on the base: no border, no shadow. Depth comes from one shade between page and card, and from the dark card.

- Glass (`.b-glass`): a canvas sheen fading out at 58%, a 1.5% ink fill, a gradient rim (8% to 15% ink) as a `border-box` layer, a top inner highlight and `--b-lift-0`. `.b-hov` lightens the fill to 4.5% and firms the rim to 14% to 24% on hover.
- Ink (`.b-cap.b-ink`): `--b-ink-fill`, a vertical gradient (near black in light, near white in dark), with a top highlight and `--b-lift-0`. Hover is `filter: brightness(1.18)`, and 0.94 on a dark card or in dark theme.
- `--b-lift-2` sits under the CTA's tile mark and the about portrait, nowhere else.
- The seal is pressed into the hero card like a stamp: the card's own tone, an inner shade on the top walls and a light lip under the bottom edges, drawn by one SVG filter. No shine, no colour.

## Shapes

- Card radius 20px, 16px under 38rem.
- One-line controls are pills: `.b-cap` is 48px tall (padding 0 20px), `.b-cap.b-q` is 40px (padding 0 16px).
- Circles: `.b-circ` 48px, `.b-s40` 40px, `.b-s32` 32px.
- Icon discs `.b-ic` are 40px, in a 4.5% ink wash.
- Anything taller than a line is a rounded card, never a pill.
- A touch target reaches 44 by 44 whatever its drawn size: a 40px capsule or a 32px circle needs a hit area larger than what it draws.

## Components

### Card and spans
`.b-card` plus a span class. `.b-dk` for a dark card, `.b-sky` for the hour's sky, `.b-rv` to arrive once (see Motion), `style="--k:n"` to stagger. Name every card with `aria-labelledby`.

### Hero
`Hero.astro`: a `.b-s8.b-hero.b-sky` card with a two-tone `h1` (`title`, then `ghost` as a prop or slot, a full stop added to the title unless it ends in `?` or `!`), the page's capsules in the default slot, and the seal at the bottom right. An optional `byline` slot carries an article's date and reading time. Pair it with a `.b-s4` card.

### Glance card
`.b-s4.b-hero.b-dk` with an `h2.b-sh` and `.b-kf`: rows of a display figure and a ghost label under hairlines. `.b-stat` is one figure alone on a card at the same size.

### Head card and list card
See Layout. The head card holds the disc, a lead and optional `.b-foot` buttons.

### Link rows
`.b-lst.b-go` holds `<a>` rows (and a `<div>` for a row that is not a link yet). A row is title `<b>`, optional line `.b-d`, optional state `.b-st` in plain text, then a 16px arrow. Columns are `1fr auto 16px`, `1fr 16px` without a state. A hairline (`--b-edge-soft`) sits between rows, and the first row has none. A row without a link waits in the ghost, with no hover.

`.b-ico` adds a 40px disc per row: a Lucide icon, a brand mark (`.b-brand`, 15px; `.b-wide` for a wordmark, 24px) or an app icon (`img`, 32px). On hover (fine pointer) the arrow travels 3px on the soft spring, the title goes to `--b-ink2`, the disc deepens to 9% ink and its icon scales 1.12. An external row uses `arrow-up-right`, which travels 2px right and 2px up. Press scales the row to 0.995 in 70ms.

### Plain rows
`.b-lst` with `<div>` rows: a name, its line, and a state at the right (Now, Next, a date), under hairlines. `.b-lst.b-ico` adds a disc per row. `.b-lst.b-end` pins the block to the bottom of a tall card.

### Key and value rows
`.b-kv`: each `<div>` is a ghost key and a `<b>` ink value at the right, 44px minimum, under hairlines. `.b-kv.b-end` pins to the bottom. `.b-kv.b-m` sets the values at 13px with tabular figures (Geist).

### Icon points
`.b-lim`: a column of `<div>` rows, each a 40px disc, 16px, then `<b>` title and a ghost line. 24px between points.

### Pillars
`.b-pil` and `.b-pl`; a point is `<div><span class="b-ic">icon</span><span><b>title</b><span>text</span></span></div>`.

### Category cards
`.b-c4` with `.b-ch` (a `.b-sh` title and a disc, space between) and `.b-cd` (15px ghost text under it). `.b-ex` pins an example box to the bottom.

### Text beside key and value rows
`.b-cite`: a 5fr and a 7fr column, 48px apart, 440px minimum height, one column under 60rem.

### Capsules and circles
`.b-cap` with one tier: `.b-ink` (one per view, the main action), `.b-glass.b-hov` for the rest, `.b-q` where a capsule would be too loud. `.b-press` gives the press feedback. `.b-circ` for icon-only controls. A label is 15px at 500. `.b-foot` lays capsules in a wrapping row with 8px gap.

### Closing call to action
`Cta.astro`: sits on the page base, not in a card. An ink tile mark carrying the ag. mark, an `h2` at headline size, and the buttons in the default slot (`.b-btns`, pushed to the right, to the left on phones).

### Footer
`SiteFooter.astro`, bento variant, on the page base with no drawn lines. Row one: the wordmark `.b-wm`, the site links `.b-flinks` as 40px pills (wash when current or hovered), the controls `.b-fctl`. Row two: the Pollachi clock, then `.b-fmeta` (copyright and place) at the right. On phones it is one column: wordmark, links, clock, meta, controls.

### Article pages
The hero's `byline` slot, then a `.b-s8` reading card whose `.b-art > .prose` is one 68ch measure, centred, then `Contents.astro` in the 4 columns beside it. Contents lists numbered sections, lights the one being read, fills a 2px bar as the article scrolls and sticks 96px from the top. It hides below 52rem.

### Chrome
- Logo chip: the ag. mark on home, and on every other page an `arrow-left` icon only, labelled by `aria-label`, going up one level: `/` by default, `/work/`, `/more/`, `/library/` or `/more/photos/` depending on where you are.
- Nav pill (desktop): home, work, more. One `.nav-selection` element slides to the item named by `data-active-index`.
- Bottom nav on phones (under 38rem): home, work, ai, more, links, with the same sliding selection. A command key sits in the header there.
- Command palette: opens with Cmd K, `/` or `?`.
- Toast, segmented controls and the footer's GitHub, sound and theme circles keep their own styles; in the bento footer the circles take ink2 and a wash on hover.

## Motion

| Token | Value | Use |
|---|---|---|
| `--b-dur-press` | 70ms | press down |
| `--b-dur-tint` | 110ms | colour changes |
| `--b-dur-exit` | 120ms | leaving |
| `--b-dur-shift` | 200ms | movement, springs |
| `--b-dur-afterglow` | 220ms | a wash fading out |
| `--b-dur-enter` | 240ms | arriving, the copy check |
| `--b-dur-overlay` | 280ms | overlays |
| `--b-dur-card-enter` | 520ms | a card's opacity rising in |
| `--b-dur-roll`, `--b-dur-roll-interval` | 680ms, 2400ms | the rolling word |

Easings: `--b-ease-enter` `cubic-bezier(.16, 1, .3, 1)`, `--b-ease-exit` `cubic-bezier(.55, 0, 1, .45)`, `--b-ease-travel` `cubic-bezier(.65, 0, .35, 1)`, `--b-ease-snap` `cubic-bezier(.2, 0, 0, 1)`. Springs are `linear()` curves: `--b-spring-snap` (slight overshoot), `--b-spring-soft` (critically damped), `--b-spring-pop` (about 11% overshoot).

### Arrival
`Reveal.astro` runs on every page of a visit, client navigations included. A card in view when the page opens (any part of it inside the viewport) is left alone and is there at first paint. A card below the fold gets `.b-wait` (opacity 0, 20px down, scale .985) and an observer. When its top is 10% into the viewport (root margin -10% at the bottom) it gets `.in` and rises: opacity over 520ms on `--b-ease-enter`, transform over 760ms on `--b-spring-soft`, delayed `--k` times 60ms. Nothing replays.

### Page switches
An opacity-only crossfade: the old page fades out over 160ms, the new one in over 200ms. No travel, blur or springs. The header holds still (motion.css).

### Press
Down to scale .96 in 70ms on `--b-ease-snap` for capsules and circles, .995 for rows. Release is a spring: `--b-spring-pop` on the transform for capsules.

### Discs draw in
A disc whose icon has `draw` (pathLength 1 on every stroke) inks its strokes in over 560ms as its card rises, delayed 60ms for the second stroke and 120ms from the third. A card already in view keeps its icons still.

### Reduced motion
On the bento's own surfaces animations are off and transitions are limited to colour, background colour and opacity. Cards that wait show in place with no travel.

## Sound

Fourteen accents, no audio files, each a few notes of Web Audio: tap, tick, select, pop, dismiss, tab, flip, theme, toggle-on, toggle-off, action, copy, page, chime. Master gain is 0.09, so they read as touch.

Sound is on by default. The footer toggle switches it and stores `on` or `off` in `localStorage` under `sound`; other tabs follow through the `storage` event. The AudioContext is created only after a real user gesture, as browser autoplay policy requires. A sound never carries meaning on its own.

## Do's and Don'ts

- Do keep every page a bento page, built from `b-` classes and `--b-*` tokens.
- Do use one ink capsule per view.
- Do use a symbol over a word for an obvious action: an arrow, a check, a copy glyph.
- Do say a state in words in its row, never in a coloured pill.
- Do keep everything visible inside the rail.
- Do use `arrow-right` for pages on this site, `arrow-up-right` for pages that open a new tab, `arrow-down` for a jump within the page and `arrow-left` for back only.
- Do render complete HTML before enhancement, and preserve focus, scroll position and reduced motion.
- Do not use monospace outside a code block.
- Do not use badges or status pills.
- Do not use breadcrumbs.
- Do not use italics or serif.
- Do not underline anything.
- Do not use em dashes.
- Do not replay entrances after a page switch.
- Do not animate width or height on hover.

## Experience and Machine Contract

The public site is static Astro with progressive enhancement. Theme, sound, maps, embeds, Mermaid, clipboard access, and local storage must all fail without taking the content with them. Reduced motion removes nonessential travel and shows the final state immediately while retaining useful color, focus, and status feedback.

Machine-readable material is documented separately in [`/agent-readiness.md`](https://ashwingopalsamy.in/agent-readiness.md). This file stays focused on the interface contract.
