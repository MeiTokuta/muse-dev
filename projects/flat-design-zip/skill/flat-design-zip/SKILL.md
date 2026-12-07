# Flat Design + Zip — 現代版フラットデザイン指針

Status: Version 1.0 — first release (2026-12-07), published in the muse-dev repository under projects/flat-design-zip/. Derived from a design discussion and prototyping session with the user (a modern-Metro concept for the blog "ideo, lingvo"). Original guidelines, written for this user; not adapted from an external skill. This is a living skill: the user intends to keep tuning it to their taste, so expect revisions as more projects apply it.

## When to use

Use when designing or restyling a UI, web page, Space or other visual surface where the user wants a flat, editorial, Metro-derived look that does not read as nostalgia and does not read as an AI template. Especially suited to reading surfaces (blogs, articles, documentation) and tool-like dashboards. For mass-market consumer apps, weigh the affordance cost first (see Affordance).

## Core (applies to both colour patterns)

- **Strictly flat.** Square corners everywhere. No drop shadows, no gradients as decoration, no gloss, no neon. Hierarchy is carried only by colour planes, type size, and lightness steps.
- **The zip.** One thin divider line (1–2px) that runs through the composition and gives it tension — named after the "zip" in Barnett Newman's colour-field paintings. The zip is a structural element, not decoration: it separates, aligns, and carries the accent when Pattern A is used.
- **Metro skeleton, modern balance.** Typography-led layout, edge-to-edge content, strong grid alignment, minimal chrome. Never reproduce the 2012 palette or type settings as-is; that reads as a period costume, not a revival.
- **Typography.** Display/headline positions (the places that must read strongest) may use a mincho/serif face (e.g. EB Garamond + Noto Serif JP) at a moderate weight — hierarchy by size and by typeface contrast, not by weight. Body text, labels, dates and other information text stay in a gothic/sans face. Avoid the current template habit of giant extra-bold grotesque headlines with tight tracking; it timestamps the work to the AI-landing-page era. For Japanese, bold gothic fills in and competes with colour planes — lighten the weight and open tracking slightly.
- **Colour carries the timestamp.** Shapes age slowly; saturated colour choices date a design fastest. Choose the palette consciously, knowing it is the era signal.
- **Light and dark are separate designs.** Dark mode is not an inversion: re-pick every plane and accent lightness for the dark ground.

## Affordance (the known weakness of flat design)

Flat design's historical failure (Windows 8) was deleting operability cues along with decoration. Keep the surface flat in the still image and put affordance in behaviour and in signal discipline:

- Reserve the accent colour as a signal (Pattern A): if only operable or linked elements carry it, colour itself means "you can act here".
- Hover shifts lightness one step; press sinks; focus shows a line. Affordance appears in time, not in static ornament.
- Pair icons with text labels; never icon-only for primary actions.
- A shadow is allowed only for a genuinely floating layer (menu, modal), one kind only, very subtle. Gloss is never allowed — it dates instantly.

## Pattern A — Zip Accent（高彩度・最小使用）

High-saturation accent, restricted to the minimum.

- Base planes are achromatic: paper, ink, slate, mist (example light palette: paper `#F4F2ED`, ink `#191817`, slate `#2B2B28`, mist `#E2DFD8`).
- One accent only (example: cobalt `#1F49C7`). Permitted uses, exhaustively:
  1. Zip divider lines (thin, 2px — the thinner, the sharper).
  2. A single punctuation point, e.g. the period in a logotype/title.
  3. Hyperlinks.
- Never use the accent on a face (card/tile fill), a button fill, a hover fill, or a focus ring colour.
- Character: editorial, sharp, quiet. The accent works by placement, not quantity — reducing it further has repeatedly improved the result.
- Dark mode: keep the same three uses; raise the accent's lightness until it reads on the dark ground. Large tiles become paper-coloured planes instead.

## Pattern B — Colour Field Gradient（低彩度・面で使う）

Low-saturation primary colours, used as fields, flowing as a gradient.

- Pick one hue family and desaturate it into 4–6 steps from dark to light (example rose–magenta family, light mode: plum `#57293A` → deep rose `#7C3247` → dusty rose `#C08B96` → pale rose `#DCC0C2` → lightest `#E6D7D2`). Low-saturation colour needs area to register — that is why this pattern uses faces, where Pattern A uses lines.
- Assign the steps to tiles/panels **monotonically dark → light in reading order** (top-to-bottom in a single column; left-to-right, top-to-bottom in a grid), like a colour chart or print sample. A sequence that jumps dark–mid–light–dark–light reads as disorder.
- Consequence to accept: in this pattern colour no longer encodes importance or category. Hierarchy is carried by size and position only.
- Serif display type on the dark fields must be checked for contrast (paper-coloured text on the darkest steps).
- The zip lines and title punctuation take a tone from the same family (deepest step or a family accent), not a foreign accent colour.
- Avoid skin/clay tones when the context would invite confusion with Anthropic's brand colours; rose–magenta keeps distance while staying in the desaturated-primary family.
- Dark mode gets its own step sequence picked for the dark ground (e.g. deep plum ground with rose fields gaining weight), not a reversal of the light steps.

## Choosing a pattern

- Choose **A** when the surface is primarily for reading or working, when sharpness and quietness matter, or when the brand needs one memorable accent.
- Choose **B** when the tiles/fields themselves are the visual experience, and warmth, immersion or a painterly calm is wanted.
- Do not run both at full strength on one screen. (In B, the zip exists but speaks in the family's own tones.)
- When in doubt, prototype both against the same content and compare — the difference is easier to judge seen than described.

## Anti-patterns (AI-template habits to reject)

- Rounded-corner cards with borders and soft shadows ("bento" grids) as a default container.
- Neon or purple-aurora gradients, sparkle icons, glassmorphism applied system-wide.
- Extra-bold grotesque display type as the automatic headline treatment.
- The 2012 Metro palette (full-saturation cobalt/orange/green/red on white) used straight — it is a timestamp, not a style.
- Whitespace used to hide information; calm achieved by emptiness. Information density is welcome when the grid is disciplined.

## Workflow

1. State the surface's primary job (read / operate / look) and pick Pattern A or B, with the reason.
2. Write the palette as named hex values with roles (ground, planes in order, zip/accent, text), separately for light and dark.
3. Name the typefaces and roles (display serif, body gothic, labels).
4. Build one screen. Keep every element square and flat; add affordance behaviour, not ornament.
5. Critique with the checklist before showing the user.

## Critique checklist

- [ ] Nothing rounded, shadowed, glossed or gradient-filled without a functional reason.
- [ ] Pattern A: accent appears only as zip lines, the title punctuation, and links. Pattern B: plane colours are monotonic dark → light in reading order, in both single-column and grid layouts.
- [ ] Display type is not extra-bold grotesque; hierarchy survives if you squint (size and lightness, not weight).
- [ ] Operable elements are identifiable: signal colour discipline, hover/press/focus behaviour, icon + label.
- [ ] Dark mode was designed, not inverted.
- [ ] No era signals from the anti-pattern list.
