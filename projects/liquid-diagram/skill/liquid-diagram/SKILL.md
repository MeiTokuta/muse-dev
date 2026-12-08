# Liquid Diagram — Quiet Violet Figure Style

Status: Version 1.0 (2026-12-08). Distilled by direct visual and file-level analysis of the LFM3 Technical Report (Liquid AI, arXiv:2612.00514v1, 30 Nov 2026, 88 pp.) — every figure type was inspected (family tree Fig. 1, backbone architecture Fig. 2, performance panels Figs. 3–4, pipeline figures Figs. 5/7, codec figure Fig. 8, bar chart Fig. 11, all booktabs tables, the title page) and the PDF's embedded fonts and colour values were measured, not guessed. The companion blog (liquid.ai/blog/lfm3) uses the same identity in animated/web form. This skill generalises that figure grammar beyond technical diagrams to Web, UI, slides, documents and art. It is an original guideline written for this user, not a copy of Liquid AI material; do not reproduce the report's figures themselves, only the principles.

## When to use

Use whenever a visual must *explain a structure* — or should borrow that feeling: architecture / flow / pipeline diagrams, charts, tables, technical documents, reports, slides, dashboards, Web pages and UI, and calm editorial or art surfaces that want order without coldness. Especially good when the alternative would drift into rainbow categorical colours, rounded shadowed cards, thick curved arrows, or default matplotlib / Mermaid / AI-diagram clutter.

Relationship to `flat_design_zip`: that skill governs flat colour-field surfaces (the zip, Pattern A/B). This skill governs *diagrammatic* order — boxes, connectors, charts, tables. They compose well: a page can be flat-design-zip in layout and liquid-diagram in its figures. If they conflict inside a figure, this skill wins inside the figure.

## Reference board

An annotated visual reference is bundled at `references/liquid-reference-board.svg` (PNG preview alongside it): the role palette with measured hex values, the box vocabulary, a worked mini-diagram, the stepped strip, and mini chart/table specimens. Consult it for proportion and placement — copy the principles, never the layout.

## The core idea

**Colour is a legend that never needs a legend.** One hero colour, assigned to exactly one semantic role, over a greyscale whose shades also have fixed roles. A reader who has seen one figure can read every other figure — and, generalised, every screen or page — without relearning anything. Beauty here is not decoration; it is the visible result of every decision being the same decision.

## Colour — one hero, four greys, measured values

Measured from the report PDF (text colour, fills and strokes):

| Role | Value | Means |
|---|---|---|
| Hero violet | `#6A2CCC` | The protagonist only: the source and the finished products in a tree (Fig. 1), the key operation inside a block (Fig. 2), the author's own series in a chart, links/citations in text |
| Hero dark | `#3E137A` | The deep end of a stepped sequence; pressed / deepest state |
| Hero mid tint | `#A580E0` | A middle step of a sequence; secondary hero presence |
| Hero pale tint | `#DBCDFF` / `#E9E0FF` | Hero-adjacent grouping; a step near the light end |
| Pale field | `#F0E9F9` | The one soft container: the abstract block on the title page — a summary / callout that should feel lifted without a shadow |
| Neutral fill | `#EAEAEA` | Ordinary process steps, intermediate stages, generic blocks (black text) |
| Routine fill | `#999999` | Routine, repeated supporting operations — e.g. `Norm` blocks (white text). Recedes precisely because it is mid-grey |
| Container field | `#F9F9F9` | Group background, with a `#BFBFBF` hairline border |
| Terminal | white fill, `#4D4D4D` stroke | Input / Output only — drawn as a pill (fully rounded ends) |
| Ink / stroke | `#000000` text, `#4D4D4D` connectors & box strokes, `#666666` / `#737373` annotations | — |

Rules:

- **One hero per view.** If two things are violet, the reader assumes they are the same kind of thing. Never use the hero decoratively, as a generic heading colour, or for the second-most-important thing "to add colour".
- **Roles are fixed across the whole work.** Source & product = hero; process = neutral grey; routine = mid-grey; input/output = white pill. In a UI this maps to: primary/current/own = hero; panels = neutral; routine controls = mid-grey; highlighted insight = pale field. In a chart: own series = hero, everyone else = muted (below).
- **Comparison colours are muted, dark and few.** When other series must be distinguished, the report uses desaturated dark teal `#005959`, burgundy `#990000`, burnt orange `#D96C00` and grey `#737373` — each with its *own marker shape* (● ■ ▲ ◆), so series survive greyscale printing. Never a bright rainbow, never pastel candy.
- **A sequence is a stepped strip, not a gradient.** Repeated units (24 layers in Fig. 2, 12 codebooks in Fig. 8) are drawn as a row of small squares stepping pale → mid → hero → dark, with a one-line legend beneath (letter, name, count). This is the signature motif, and it generalises: steps of a process, a progress row, a palette, a timeline — show it as discrete equal squares in a tonal staircase, never a blurred gradient bar.
- Links and citations in prose take the hero colour (no underline) — the one place colour enters running text.

## Typography — serif for meaning, sans for labels

Measured from the PDF: figure lettering is URW Palladio L (a Palatino family) — the same serif as the body text. Only group labels switch family.

- **Inside boxes, in captions, in body text: a serif** (Palatino / Palladio, EB Garamond, Noto Serif JP + EB Garamond, or the project's existing serif). Box labels are roman, centred, sentence case — `Linear d → 3d`, `Grouped-query attention` — never bold sans, never all-caps, never a techno font. This single choice is most of why the figures feel composed rather than generated.
- **Hero boxes may be bold serif, white on violet.** Nothing else is bold inside a figure except the caption title.
- **Group labels: small-caps sans, grey, tiny.** A container's name sits at its top edge (left or right) in letterspaced sans capitals at ~70% of box-text size, `#666666` — e.g. `24 LAYERS`, `GATED SHORT CONVOLUTION (k=7)`. It whispers; it never headlines.
- **Annotations are smaller and greyer than the thing they annotate.** Rates and dimensions sit *above* an arrow (`100 frames/s`, `width 768`, in hero violet when the value belongs to the hero path, else grey); a short gloss sits *below* a box (`width 1024, 164M parameters`, ~5pt grey). Side-notes on a connector (`merge`, `or`, `one gate per head`) are italic serif, grey or violet.
- **Captions teach reading.** Format: `Fig. N:` + **a bold title that is a complete claim** + a plain explanation of how the figure is organised and what to notice. The caption sits directly under the figure, in body serif, left-aligned. A figure that still needs a paragraph elsewhere to be understood has failed; put the reading instructions in the caption.
- Japanese text follows the same split: serif (Noto Serif JP) for box/caption/body, gothic small-caps-style labels (Noto Sans JP, letterspaced, grey) for group labels.

## Boxes and connectors — the diagram grammar

- **One size per level.** All boxes at the same level of a diagram share width and height; gaps between them are equal. Text length never stretches a box — shorten the text or drop to two centred lines (the report does: `Mid-train (vision)`).
- **Corners carry meaning, sparingly.** Process boxes: square, or a small radius (≤4–6px equivalent) in pipeline figures. Pills: input/output terminals only. Large radius: the single pale summary container only. Mixing radii casually destroys the code.
- **No shadows, no gradients, no icons inside boxes.** A box is a fill, a hairline stroke (`#4D4D4D`, ~0.5–0.75pt) when its fill is light, and a word. Pictograms, emoji and clip-art are banned; a waveform or a tiny stepped strip is the only pictorial element tolerated, because it *is* data.
- **Arrows: thin, straight, orthogonal.** Stroke ~0.6pt `#4D4D4D`, small filled triangular head. Lines run vertically or horizontally and bend only at 90°. Branching uses a shared horizontal bus with drops at each child's centre (Fig. 1's family tree); merging lines join before the target and may carry an italic `merge` note. No curved swoops, no diagonal shortcuts, no arrow crossing a box.
- **Dashed means alternative.** A dashed violet connector (Fig. 2's `or` expansion) is the only dashed line: it means "this expands to / could instead be". Never use dashes for ordinary flow, emphasis or decoration.
- **Operators sit on the line.** ⊕ (add), ⊗ (multiply), σ (gate) are small white circles with a hairline stroke, centred on the connector at the junction — not boxes, not badges.
- **Grouping by faint container.** A set of blocks that forms one unit gets the `#F9F9F9` field and hairline border, its sans label at the top edge, and internal flow unchanged. Containers nest at most once.
- **Direction is consistent and declared.** Pick one flow direction per figure (top-down for descent/derivation, left-to-right for pipelines/time, bottom-up for building stacks) and keep every sub-diagram in the same figure compatible with it.
- **Detail is a breakout, not a zoom mess.** Fig. 2's pattern is canonical: the whole stack on the left at low detail, the opened block on the right at full detail, joined by the dashed violet connector. Generalised: overview left/top, detail right/bottom, one dashed link between them.

## Charts — same grammar, plotted

- White plot area, thin black L-shaped spines (left + bottom only), faint gridlines `#E5E5E5`–`#EDEDED`, no chart border box, no background shading.
- Hero series: hero violet, line ~2–2.5px, ● markers, **labelled directly** in violet bold where space allows (Fig. 6) — a legend is the fallback, and then it is a single centred row *below* the panels, small serif, marker + name.
- Other series: ~1px muted colours (above) with distinct marker shapes.
- Multi-panel figures: panels in a strict grid, equal sizes, panel titles above each panel in small serif — `(a) AMD Ryzen AI Max+ 395` — shared axis wording where possible, axes labelled in serif with units.
- Bars: single-series bars are flat hero violet, equal width, value printed above each bar in small grey (`8.2K`). No rounded bar tops, no gradients, no 3D.
- Scales are honest and quiet: ticks few, numbers small and grey-black, log scales allowed when labelled. A curve ends where the data ends (the report lets killed baselines simply stop) — never extrapolate a line for looks.

## Tables — booktabs, always

- Horizontal rules only: a thick top rule and bottom rule (~1pt black), a thin rule under the header, short sub-rules (`cmidrule`-style) grouping column clusters. **No vertical lines, no zebra striping, no cell shading, no box around the table.**
- The hero row is first and **bold** (name and values); best value per column is bold; a summary/ratio row is set in italic and fenced by the bottom rule. Everything else is regular serif.
- Numbers align on the decimal point / right-align consistently; header labels are short, with units in the caption or the header parenthesis.
- Caption below, same form as figures: `Table N:` + bold claim-title + method notes. A table's caption carries the conditions (hardware, precision, context length) so the numbers are never naked.

## Generalising beyond technical figures

- **Web / UI.** Hero violet only for the primary action, the current selection and the user's own data; panels in neutral grey / white with hairline borders; section eyebrows as the small-caps sans grey label; the pale field `#F0E9F9` (large radius) reserved for the one summary/hero callout per page. Serif display + serif or clean sans body, but keep figure/diagram lettering serif. Progress, steps and tier rows as stepped strips.
- **Slides.** One figure-grammar per slide: boxes equal, arrows orthogonal, caption-as-claim becomes the slide's takeaway line under the visual.
- **Documents / reports.** Adopt the whole system: hero-coloured links, booktabs tables, captioned figures with claim-titles, thin rule at the head of a page/section, generous margins. The report's own page is the template: a single hairline under the header, nothing else decorative.
- **Art / posters.** The stepped strip and the pale field scale up into composition (a tonal staircase of squares is already a colour-field painting with a legend). Keep the discipline: one hero, greys, serif words, no ornament.
- **Dark mode** (the report is light-only, so this is an extrapolation — mark it as such in work that uses it): re-pick roles on a near-black ink ground; hero lightens to the mid tint `#A580E0` for lines/small areas and stays `#6A2CCC` only for larger fills; neutral boxes become dark greys with hairline strokes; never simply invert.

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
