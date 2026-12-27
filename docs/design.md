# Lydara design rules

Lydara looks like a trading platform: dark, dense and clean. These rules keep every page consistent. The tokens live in `frontend/src/index.css` inside the `@theme` block. Tailwind turns each token into classes, so `--color-card` gives `bg-card`, `border-card`, `text-card` and so on.

## Colors

| Token        | Value     | Class examples           | Use for                                       |
| ------------ | --------- | ------------------------ | --------------------------------------------- |
| `page`       | `#0a0b0d` | `bg-page`                | Page background (near black)                  |
| `card`       | `#121418` | `bg-card`                | Cards and the top bar (slightly lighter)      |
| `line`       | `#23262d` | `border-line`            | All borders and dividers (thin gray)          |
| `fg`         | `#e4e6ea` | `text-fg`                | Primary text and numbers                      |
| `muted`      | `#8b919b` | `text-muted`             | Secondary text, labels, card titles, footer   |
| `dim`        | `#565c66` | `text-dim`, `bg-dim`     | Disabled items, neutral status dots           |
| `gold`       | `#d4a64a` | `text-gold`, `bg-gold`   | The only accent: active nav link, buttons, sliders, main result and its chart line |
| `gold-hover` | `#e2b95f` | `hover:bg-gold-hover`    | Hover state of gold buttons                   |
| `gain`       | `#22c55e` | `text-gain`              | Positive changes only                         |
| `loss`       | `#ef4444` | `text-loss`              | Negative changes only                         |

Rules:

1. Gold is the only accent color. Use it for the active nav link, buttons, sliders, and a page's main result and its line in a chart, nothing else.
2. Green and red mean gain and loss. Never use them for status, errors, success messages or decoration. A neutral status uses `dim` gray. Exception: the API status dot is green when connected.
3. Do not add a color without adding a token here and in `index.css`.

## Typography

- Font: the system sans-serif stack (Tailwind's default).
- Base size: `text-sm` (14px), set on `body`.
- Secondary text, labels, nav links and the footer: `text-xs` (12px).
- Card titles: `text-xs font-medium uppercase tracking-wide text-muted`.
- Numbers: tabular figures everywhere (`font-variant-numeric: tabular-nums` on `body`), so every digit has the same width and columns line up.

## Spacing

Tailwind's spacing scale is used as is (one step is 4px). Keep it tight:

| Where                  | Classes            | Size        |
| ---------------------- | ------------------ | ----------- |
| Page content           | `px-4 py-4`        | 16px        |
| Content width          | `max-w-7xl mx-auto`| 1280px max  |
| Gap between cards      | `gap-3`            | 12px        |
| Card header            | `px-3 py-2`        | 12px / 8px  |
| Card body              | `p-3`              | 12px        |
| Top bar height         | `h-11`             | 44px        |
| Footer                 | `px-4 py-3`        | 16px / 12px |

## Cards

Use the shared `Card` component (`frontend/src/shared/Card.tsx`) rather than styling boxes by hand.

- Background `bg-card`, 1px `border-line` border, `rounded-card` corners (4px).
- No shadows and no gradients.
- A title row on top, separated from the body by a `border-line` divider.
- Body padding `p-3`.

## Top bar

- Background `bg-card`, bottom border `border-line`, height `h-11`.
- The product name "Lydara" on the left, then the nav links.
- Active link: `text-gold` with a 2px gold underline, and `aria-current="page"`.
- Links to pages that do not exist yet are disabled: `text-dim`, not clickable, `aria-disabled="true"`, tooltip "Coming soon".

## Footer

- Top border `border-line`, `text-xs text-muted`.
- Always shows: "For education only. Not financial advice."

## Content rules

- Never show made-up prices, charts or portfolio data, not even as placeholders. If data is not available yet, say so in words ("Not connected yet").
- Every number must be traceable to its source (see `docs/architecture.md`, section 10.3).
