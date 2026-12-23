# Flat Design + Zip — 現代版フラットデザイン指針

Status: Version 1.2 (2026-12-23; v1.1 published 2026-12-08 in the muse-dev repository under projects/flat-design-zip/, superseding v1.0 of 2026-12-07). v1.2 changes: source-style naming generalised in this skill body (provenance lives in the project README); Seshat CC0 licence text bundled under `fonts/`. Derived from a design discussion and prototyping session with the user (a flat colour-field concept for the blog "ideo, lingvo"). Original guidelines, written for this user; not adapted from an external skill. This is a living skill: the user intends to keep tuning it to their taste, so expect revisions as more projects apply it. v1.1 changes: serif font candidates researched (see Typography); Pattern B examples switched from rose–magenta to Japanese traditional colour (wa-iro) families, per the user's taste; Pattern B restructured as recommended computed gradient + optional wa-iro staircase; Seshat bundled under `fonts/` (CC0) as a serif option.

## When to use

Use when designing or restyling a UI, web page, Space or other visual surface where the user wants a flat, editorial, tile-grid colour-field look that does not read as nostalgia and does not read as an AI template. Especially suited to reading surfaces (blogs, articles, documentation) and tool-like dashboards. For mass-market consumer apps, weigh the affordance cost first (see Affordance).

## Reference board

An annotated visual reference is bundled at `references/zip-reference-board.svg`: a Pattern A composition with the zip's three permitted uses, the 8px → 2px zip calibration learned in prototyping, and a Pattern B staircase with named steps. Consult it for proportion and placement — it is a reference, not a template: copy the principles, never the layout. It also serves human readers browsing this skill on GitHub.

## Core (applies to both colour patterns)

- **Strictly flat.** Square corners everywhere. No drop shadows, no gradients as decoration, no gloss, no neon. Hierarchy is carried only by colour planes, type size, and lightness steps.
- **The zip.** One thin divider line (1–2px) that runs through the composition and gives it tension — named after the "zip" in Barnett Newman's colour-field paintings. The zip is a structural element, not decoration: it separates, aligns, and carries the accent when Pattern A is used.
- **Tile-grid skeleton, modern balance.** Typography-led layout, edge-to-edge content, strong grid alignment, minimal chrome. Never reproduce an early-2010s period palette or type settings as-is; that reads as a period costume, not a revival.
- **Typography.** Display/headline positions (the places that must read strongest) may use a mincho/serif face (e.g. EB Garamond + Noto Serif JP) at a moderate weight — hierarchy by size and by typeface contrast, not by weight. Body text, labels, dates and other information text stay in a gothic/sans face. Avoid the current template habit of giant extra-bold grotesque headlines with tight tracking; it timestamps the work to the AI-landing-page era. For Japanese, bold gothic fills in and competes with colour planes — lighten the weight and open tracking slightly.
- **Serif candidates (Latin display, researched 2026-12-08).** All free web fonts below are Google Fonts / SIL OFL unless noted.
  - *EB Garamond* — the default, confirmed by the user after a side-by-side prototype comparison (2026-12-08): it beat the Baskerville options on presence as well as elegance. Note: Sabon (a user favourite) is a commercial Linotype face and has no free web font; EB Garamond is its closest free relative, drawn from the same 1592 specimen Tschichold used for Sabon — so a Garamond choice already covers most of the Sabon taste. If Sabon's exact texture is ever required, it needs a paid licence (or an Adobe Fonts subscription).
  - *Libre Baskerville* — free Baskerville: based on ATF's 1941 Baskerville, taller x-height and wider counters, less stroke contrast, variable 400–700. Sturdier and more screen-legible than EB Garamond; the practical Baskerville for web use. User evaluation (2026-12-08): the Baskerville family reads very well as a text face, but for display headlines here it lacked EB Garamond's presence.
  - *Baskervville* — a revival of the 1784 Jacob Baskerville types; keeps the delicacy and sparkle of the original, better for headings than for text. Use when display elegance matters more than robustness.
  - *Crimson Pro / Crimson Text* — book faces in the Garamond lineage, calmer and more even than EB Garamond; a fallback when EB Garamond feels too irregular.
  - *Seshat* (Dot Colon, by Sagano Sora) — **bundled with this skill**: `fonts/seshat.woff2` for web use, plus the original `fonts/seshat.otf`. CC0, so it may ship inside projects without conditions. A roman text face with some serifs omitted (A, n) and Optima-like stroke contrast on the main verticals; single weight (400) — never fake-bold it. User evaluation (2026-12-08): runner-up to EB Garamond — the lines are elegant and it can be exactly right when it fits, but Garamond won on presence. First alternative when Garamond feels too familiar or a project wants a quieter, more modern roman.
  - *Tenderness* (Dot Colon, by Sagano Sora) — SIL OFL; not bundled (official web fonts are included in the distribution zip at dotcolon.net). An old-roman serif aiming at a soft impression: higher x-height, subdued main strokes. User evaluation (2026-12-08): tried alongside Seshat; placed behind Garamond and Seshat for display use here.
  - Japanese display text stays in a mincho (Noto Serif JP, or Shippori Mincho for a lighter, more literary cut) paired with whichever Latin serif is chosen; check that the Latin and Japanese stroke weights do not fight.
- **Colour carries the timestamp.** Shapes age slowly; saturated colour choices date a design fastest. Choose the palette consciously, knowing it is the era signal.
- **Light and dark are separate designs.** Dark mode is not an inversion: re-pick every plane and accent lightness for the dark ground.

## Affordance (the known weakness of flat design)

Flat design's historical failure (the early flat era) was deleting operability cues along with decoration. Keep the surface flat in the still image and put affordance in behaviour and in signal discipline:

- Reserve the accent colour as a signal (Pattern A): if only operable or linked elements carry it, colour itself means "you can act here".
- Hover shifts lightness one step; press sinks; focus shows a line. Affordance appears in time, not in static ornament.
- Pair icons with text labels; never icon-only for primary actions.
- A shadow is allowed only for a genuinely floating layer (menu, modal), one kind only, very subtle. Gloss is never allowed — it dates instantly.

## Pattern A — Zip Accent（高彩度・最小使用）

High-saturation accent, restricted to the minimum.

- Base planes are achromatic: paper, ink, slate, mist (example light palette: paper `#F4F2ED`, ink `#191817`, slate `#2B2B28`, mist `#E2DFD8`).
- One accent only (example: cobalt `#1F49C7`; a wa-iro alternative with more depth and less cheer is 深縹 `#2A4073`, which then doubles as the darkest step if the same project also uses Pattern B elsewhere). Permitted uses, exhaustively:
  1. Zip divider lines (thin, 2px — the thinner, the sharper).
  2. A single punctuation point, e.g. the period in a logotype/title.
  3. Hyperlinks.
- Never use the accent on a face (card/tile fill), a button fill, a hover fill, or a focus ring colour.
- Character: editorial, sharp, quiet. The accent works by placement, not quantity — reducing it further has repeatedly improved the result.
- Dark mode: keep the same three uses; raise the accent's lightness until it reads on the dark ground. Large tiles become paper-coloured planes instead.

## Pattern B — Colour Field Gradient（低彩度・面で使う）

Low-saturation primary colours, used as fields, flowing as a gradient.

- Pick one hue family and desaturate it into 4–6 steps from dark to light. Low-saturation colour needs area to register — that is why this pattern uses faces, where Pattern A uses lines.
- **Recommended: a plain, computed gradient.** Fix the darkest and lightest endpoints, then generate the steps between them by interpolation — preferably in OKLCH, with equal lightness increments and hue/chroma held nearly constant. Even steps are what make the sequence read as one calm slope. (The prototype's rose–magenta family — plum `#57293A` → deep rose `#7C3247` → dusty rose `#C08B96` → pale rose `#DCC0C2` → lightest `#E6D7D2` — was hand-tuned to approximate this; a computed ramp is the cleaner default.)
- **Option: a wa-iro staircase.** Use named Japanese traditional colours as the steps, so the gradient reads literally as a traditional colour chart — a quality the user loves. Know the trade-off: each named colour's hex is fixed by tradition, so lightness gaps are uneven and hue drifts between steps （紺桔梗 pulls bluer, 藤納戸 greyer). That slight unevenness is the option's character, acceptable within tolerance; nudging a hex value for smoothness is allowed, keeping the colour names as the origin. Hex values follow common traditional-colour references; verify against one reference source when precision matters.
  - *Koki-hanada (deep indigo) family:* 濃藍 `#0F2350` → 深縹 `#2A4073` → 薄縹 `#507EA4` → 薄花色 `#698AAB` → 浅縹 `#84B9CB`. Cool, deep, architectural; pairs with the ink/paper base without changing the base.
  - *Fuji (wisteria) family:* 深紫 `#493759` → 紺桔梗 `#4D5AAF` → 藤納戸 `#706CAA` → 紫苑色 `#867BA9` → 藤色 `#BBBCDE`. Softer and more lyrical; the light end is very pale, so check text contrast on the last steps (ink text, never paper text, on 藤色).
  - *Field note (user evaluation, 2026-12-08, from the prototype):* of all combinations tried, the wisteria family in dark mode was the user's favourite — the family-tinted deep ground tightens the whole screen, stays readable, and reads elegant. The indigo family did not read as an extension of Pattern A's accent; its calm tone gives it a separate character. In this option the dark ground itself takes a family tint (deep indigo / deep plum) rather than the neutral ink ground, which deliberately changes the screen's character — treat that as part of the option's appeal, not a deviation.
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
- A period palette of full-saturation primary tiles on white, used straight — it is a timestamp, not a style.
- Whitespace used to hide information; calm achieved by emptiness. Information density is welcome when the grid is disciplined.

## Workflow

1. State the surface's primary job (read / operate / look) and pick Pattern A or B, with the reason.
2. Write the palette as named hex values with roles (ground, planes in order, zip/accent, text), separately for light and dark.
3. Name the typefaces and roles (display serif, body gothic, labels).
4. Build one screen. Keep every element square and flat; add affordance behaviour, not ornament.
5. Critique with the checklist before showing the user.

## Critique checklist

- [ ] Nothing rounded, shadowed, glossed or gradient-filled without a functional reason.
- [ ] Pattern A: accent appears only as zip lines, the title punctuation, and links. Pattern B: plane colours are monotonic dark → light in reading order, in both single-column and grid layouts, with evenly spaced steps (computed gradient) — or knowingly uneven steps when the wa-iro staircase option was chosen deliberately.
- [ ] Display type is not extra-bold grotesque; hierarchy survives if you squint (size and lightness, not weight).
- [ ] Operable elements are identifiable: signal colour discipline, hover/press/focus behaviour, icon + label.
- [ ] Dark mode was designed, not inverted.
- [ ] No era signals from the anti-pattern list.
