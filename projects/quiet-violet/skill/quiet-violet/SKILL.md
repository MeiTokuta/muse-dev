# Quiet Violet — Semantic Colour Roles for Technical Figures

Status: Version 2.0 (2026-12-23; v1.0 was published 2026-12-08 under a different name). Distilled from observing how well-made technical reports give colour a fixed semantic role in their figures, then generalised beyond technical diagrams to Web, UI, slides, documents and art. The palette values below are calibrated starting values proposed by this skill — chosen and adjusted for role separation and contrast — not measurements taken from any source document. This is an original guideline: apply the principles to your own subject matter; do not reproduce any particular publication's figures, layout or wording.

## When to use

Use whenever a visual must *explain a structure* — or should borrow that feeling: architecture / flow / pipeline diagrams, charts, tables, technical documents, reports, slides, dashboards, Web pages and UI, and calm editorial or art surfaces that want order without coldness. Especially good when the alternative would drift into rainbow categorical colours, rounded shadowed cards, thick curved arrows, or default matplotlib / Mermaid / AI-diagram clutter.

Relationship to `flat_design_zip`: that skill governs flat colour-field surfaces (the zip, Pattern A/B). This skill governs *diagrammatic* order — boxes, connectors, charts, tables. They compose well: a page can be flat-design-zip in layout and quiet-violet in its figures. If they conflict inside a figure, this skill wins inside the figure.

## Reference board

An annotated visual reference is bundled at `references/quiet-violet-reference-board.svg` (PNG preview alongside it): the role palette with its starting hex values, the box vocabulary, a worked mini-diagram, the stepped strip, and mini chart/table specimens. Consult it for proportion and placement — copy the principles, never the layout.

## The core idea

**Colour is a legend that never needs a legend.** One hero colour, assigned to exactly one semantic role, over a greyscale whose shades also have fixed roles. A reader who has seen one figure can read every other figure — and, generalised, every screen or page — without relearning anything. Beauty here is not decoration; it is the visible result of every decision being the same decision.

## Colour — one hero, four greys, calibrated starting values

Starting values proposed by this skill (recalibrate the hue if a project needs its own hero, keeping the lightness steps and role separation):

| Role | Value | Means |
|---|---|---|
| Hero violet | `#6E2FC0` | The protagonist only: the source and the finished products in a tree, the key operation inside a block, the author's own series in a chart, links/citations in text |
| Hero dark | `#401A7D` | The deep end of a stepped sequence; pressed / deepest state |
| Hero mid tint | `#A67FE3` | A middle step of a sequence; secondary hero presence |
| Hero pale tint | `#D9C8FF` / `#E7DCFF` | Hero-adjacent grouping; a step near the light end |
| Pale field | `#F1EAF8` | The one soft container: the abstract block on the title page — a summary / callout that should feel lifted without a shadow |
| Neutral fill | `#E9E9E7` | Ordinary process steps, intermediate stages, generic blocks (black text) |
| Routine fill | `#83837F` | Routine, repeated supporting operations — e.g. `Rinse` or `Rest` steps (white text). Recedes precisely because it is mid-grey |
| Container field | `#F8F8F6` | Group background, with a `#BDBDB8` hairline border |
| Terminal | white fill, `#4A4A48` stroke | Input / Output only — drawn as a pill (fully rounded ends) |
| Ink / stroke | `#000000` text, `#4A4A48` connectors & box strokes, `#63635F` / `#70706B` annotations | — |

Rules:

- **One hero per view.** If two things are violet, the reader assumes they are the same kind of thing. Never use the hero decoratively, as a generic heading colour, or for the second-most-important thing "to add colour".
- **Roles are fixed across the whole work.** Source & product = hero; process = neutral grey; routine = mid-grey; input/output = white pill. In a UI this maps to: primary/current/own = hero; panels = neutral; routine controls = mid-grey; highlighted insight = pale field. In a chart: own series = hero, everyone else = muted (below).
- **Comparison colours are muted, dark and few.** When other series must be distinguished, use desaturated dark teal `#0A5C5A`, burgundy `#8F1D2C`, burnt orange `#C86414` and grey `#70706B` — each with its *own marker shape* (● ■ ▲ ◆), so series survive greyscale printing. Never a bright rainbow, never pastel candy.
- **A sequence is a stepped strip, not a gradient.** Repeated units (12 trays in a bake, 9 beds in a greenhouse) are drawn as a row of small squares stepping pale → mid → hero → dark, with a one-line legend beneath (letter, name, count). This is the signature motif, and it generalises: steps of a process, a progress row, a palette, a timeline — show it as discrete equal squares in a tonal staircase, never a blurred gradient bar.
- Links and citations in prose take the hero colour (no underline) — the one place colour enters running text.

## Typography — serif for meaning, sans for labels

Figure lettering uses the same serif as the body text — a Palatino-like serif is the reference feel. Only group labels switch family.

- **Inside boxes, in captions, in body text: a serif** (a Palatino-like serif, EB Garamond, Noto Serif JP + EB Garamond, or the project's existing serif). Box labels are roman, centred, sentence case — `Proof the dough`, `Fold in the herbs` — never bold sans, never all-caps, never a techno font. This single choice is most of why the figures feel composed rather than generated.
- **Hero boxes may be bold serif, white on violet.** Nothing else is bold inside a figure except the caption title.
- **Group labels: small-caps sans, grey, tiny.** A container's name sits at its top edge (left or right) in letterspaced sans capitals at about 70% of box-text size, `#63635F` — e.g. `MORNING BATCH`, `SLOW FERMENT (OVERNIGHT)`. It whispers; it never headlines.
- **Annotations are smaller and greyer than the thing they annotate.** Rates and dimensions sit *above* an arrow (`12 trays / hour`, `oven at 220 °C`, in hero violet when the value belongs to the hero path, else grey); a short gloss sits *below* a box (`sourdough, 48 loaves`, much smaller and greyer). Side-notes on a connector (`combine`, `or`, `one fold per tray`) are italic serif, grey or violet.
- **Captions teach reading.** Format: `Fig. N:` + **a bold title that is a complete claim** + a plain explanation of how the figure is organised and what to notice. The caption sits directly under the figure, in body serif, left-aligned. A figure that still needs a paragraph elsewhere to be understood has failed; put the reading instructions in the caption.
- Japanese text follows the same split: serif (Noto Serif JP) for box/caption/body, gothic small-caps-style labels (Noto Sans JP, letterspaced, grey) for group labels.

## Boxes and connectors — the diagram grammar

- **One size per level.** All boxes at the same level of a diagram share width and height; gaps between them are equal. Text length never stretches a box — shorten the text or drop to two centred lines (e.g. `Rest` over `(covered)`).
- **Corners carry meaning, sparingly.** Process boxes: square, or a small radius (about 4–6 px equivalent) in pipeline figures. Pills: input/output terminals only. Large radius: the single pale summary container only. Mixing radii casually destroys the code.
- **No shadows, no gradients, no icons inside boxes.** A box is a fill, a hairline stroke (`#4A4A48`, about 0.75 pt at print size) when its fill is light, and a word. Pictograms, emoji and clip-art are banned; a waveform or a tiny stepped strip is the only pictorial element tolerated, because it *is* data.
- **Arrows: thin, straight, orthogonal.** Hairline stroke (about 0.75 pt) in `#4A4A48`, small filled triangular head. Lines run vertically or horizontally and bend only at 90°. Branching uses a shared horizontal bus with drops at each child's centre; merging lines join before the target and may carry an italic `combine` note. No curved swoops, no diagonal shortcuts, no arrow crossing a box.
- **Dashed means alternative.** A dashed violet connector (the `or` expansion) is the only dashed line: it means "this expands to / could instead be". Never use dashes for ordinary flow, emphasis or decoration.
- **Operators sit on the line.** ⊕ (add), ⊗ (multiply), σ (gate) are small white circles with a hairline stroke, centred on the connector at the junction — not boxes, not badges.
- **Grouping by faint container.** A set of blocks that forms one unit gets the `#F8F8F6` field and hairline border, its sans label at the top edge, and internal flow unchanged. Containers nest at most once.
- **Direction is consistent and declared.** Pick one flow direction per figure (top-down for descent/derivation, left-to-right for pipelines/time, bottom-up for building stacks) and keep every sub-diagram in the same figure compatible with it.
- **Detail is a breakout, not a zoom mess.** The canonical pattern: the whole process on the left at low detail, one opened step on the right at full detail, joined by the dashed violet connector. Generalised: overview left/top, detail right/bottom, one dashed link between them.

## Charts — same grammar, plotted

- White plot area, thin black L-shaped spines (left + bottom only), faint gridlines `#E4E4E0`–`#ECECE8`, no chart border box, no background shading.
- Hero series: hero violet, line ~2–2.5px, ● markers, **labelled directly** in violet bold where space allows — a legend is the fallback, and then it is a single centred row *below* the panels, small serif, marker + name.
- Other series: ~1px muted colours (above) with distinct marker shapes.
- Multi-panel figures: panels in a strict grid, equal sizes, panel titles above each panel in small serif — `(a) Counter oven, morning batch` — shared axis wording where possible, axes labelled in serif with units.
- Bars: single-series bars are flat hero violet, equal width, value printed above each bar in small grey (`48 loaves`). No rounded bar tops, no gradients, no 3D.
- Scales are honest and quiet: ticks few, numbers small and grey-black, log scales allowed when labelled. A curve ends where the data ends (a discontinued series simply stops) — never extrapolate a line for looks.

## Tables — booktabs, always

- Horizontal rules only: a thick top rule and bottom rule (~1pt black), a thin rule under the header, short sub-rules (`cmidrule`-style) grouping column clusters. **No vertical lines, no zebra striping, no cell shading, no box around the table.**
- The hero row is first and **bold** (name and values); best value per column is bold; a summary/ratio row is set in italic and fenced by the bottom rule. Everything else is regular serif.
- Numbers align on the decimal point / right-align consistently; header labels are short, with units in the caption or the header parenthesis.
- Caption below, same form as figures: `Table N:` + bold claim-title + method notes. A table's caption carries the conditions (equipment, settings, sample size) so the numbers are never naked.

## Generalising beyond technical figures

- **Web / UI.** Hero violet only for the primary action, the current selection and the user's own data; panels in neutral grey / white with hairline borders; section eyebrows as the small-caps sans grey label; the pale field `#F1EAF8` (large radius) reserved for the one summary/hero callout per page. Serif display + serif or clean sans body, but keep figure/diagram lettering serif. Progress, steps and tier rows as stepped strips.
- **Slides.** One figure-grammar per slide: boxes equal, arrows orthogonal, caption-as-claim becomes the slide's takeaway line under the visual.
- **Documents / reports.** Adopt the whole system: hero-coloured links, booktabs tables, captioned figures with claim-titles, thin rule at the head of a page/section, generous margins: a single hairline under the header, nothing else decorative.
- **Art / posters.** The stepped strip and the pale field scale up into composition (a tonal staircase of squares is already a colour-field painting with a legend). Keep the discipline: one hero, greys, serif words, no ornament.
- **Dark mode** (an extrapolation beyond this light-first system — mark it as such in work that uses it): re-pick roles on a near-black ink ground; hero lightens to the mid tint `#A67FE3` for lines/small areas and stays `#6E2FC0` only for larger fills; neutral boxes become dark greys with hairline strokes; never simply invert.

## Anti-patterns (reject on sight)

- Rainbow / default-tool palettes (matplotlib cycle, Mermaid defaults, pastel flowchart fills where every box is a different colour).
- Rounded-corner cards with shadows used as diagram boxes; thick (≥2pt) connectors; curved or diagonal arrows; arrowheads the size of the boxes.
- Bold grotesque sans inside figures; all-caps box labels; icon-in-every-box; emoji markers.
- Legends far from the data when direct labels fit; chartjunk (3D, gradient bars, background images, dual axes for drama).
- Grid tables with vertical rules and zebra rows; screenshots of tables instead of set tables.
- Colour used decoratively ("this box is teal because the last one was orange") — every colour must answer *what role is this?*

## Workflow

1. **Assign roles before drawing.** List the elements and give each exactly one role (protagonist / process / routine / terminal / group / comparison). If an element has no role, it probably should not be drawn.
2. **Fix the palette and type.** Hero + greys from the table above (or the project's single hero substituted at the same values' lightness), serif for lettering, sans for group labels. State them in the deliverable's notes.
3. **Lay out on a grid.** Equal boxes, equal gaps, one flow direction, containers for true groups, breakout for detail.
4. **Draw connectors last.** Orthogonal, thin, dashed only for alternatives, operators on the line.
5. **Write the caption as a claim** and check the figure reads from caption + labels alone.
6. **Critique with the checklist** before showing the user.

## Critique checklist

- [ ] Exactly one hero colour, and it marks exactly one role; greys' roles are consistent with every other figure/screen in the work.
- [ ] All boxes at a level are the same size; gaps are equal; corners follow the code (square/small-radius process, pill terminals, large radius only for the pale summary).
- [ ] Connectors are thin, orthogonal, uncrossed; dashes appear only for an alternative/expansion; operators sit on the line.
- [ ] Lettering is serif inside boxes; group labels are small, sans, grey, letterspaced; annotations are smaller/greyer than their targets.
- [ ] Sequences are stepped strips of discrete squares with a legend line, not gradient bars.
- [ ] Charts: hero series thickest and violet, others muted with distinct markers, direct labels or one legend row below, no chartjunk.
- [ ] Tables: booktabs rules only, hero row/best values bold, summary row italic, conditions in the caption.
- [ ] Caption is a bold claim-title plus reading instructions, directly under the figure.
- [ ] No shadows, gradients, icons, emoji or decorative colour anywhere in the figure.
