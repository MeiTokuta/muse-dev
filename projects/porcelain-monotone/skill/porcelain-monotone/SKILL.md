# Porcelain Monotone — 白磁モノトーン

Status: Version 1.3 (2026-12-23). v1.3 changes: specimen boards re-themed to an unrelated subject (a herbarium archive) with fictional labels; source naming moved out of this skill body into the project README's provenance note; sibling-skill references updated for the quiet_violet rename. v1.2 changes, from the user's review of v1.1: frosted glass analysed against refractive glass (same material family, opposite optical behaviour — diffusion without refraction or specular); Pale Green added so the tone options form a red/green/blue/yellow set around the porcelain core, all user-approved with Pale Rose the favourite; Japanese type recommendation reversed on the user's judgement — Noto Sans JP first, because its impersonal glyphs suit the bleached tone, Zen Kaku Gothic New demoted to the warmer alternative. v1.1 changes, from a follow-up discussion comparing a frameless gallery-style project page with a corporate editorial research page: the black-header contrast made explicit (a dark band converts gallery to corporate editorial); shadow promoted from decoration to boundary material for floating chrome; tone variants (Pale Blue / Pale Rose / Paper) added under a fixed-lightness rule; typography sharpened into the weight-inversion rule — thin title, bold headings — with Japanese font candidates. Distilled from the user's own observation of a white-based monotone project page the user singled out as strongly to their taste — "colour is almost only the hyperlink blue, at exception level; very light grey does most of the work; dark grey to black is tightly rationed; it has dignity and is beautiful". Hex values below are a calibrated starting palette proposed by this skill, not measurements extracted from any site. This is an original guideline written for this user: reproduce the principles, never any source page's layout, text, or assets. It is a living skill, to be tuned as projects apply it.

## When to use

Use when a surface should feel refined, quiet, and gallery-like: project and research pages, portfolios, dataset/model releases, reading surfaces, product pages whose media carries the colour, and calm tool UIs where dignity matters more than energy. It is especially strong when the content itself is colourful (video, photography, artwork, data exhibits) and the frame should withdraw so the content becomes the exhibit.

Do not reach for it when the surface must shout (campaigns, sales, alerts), when many categories must be colour-coded at a glance, or when the content is itself pale and low-contrast with nothing to exhibit — the result reads as merely faint. In those cases use `flat_design_zip` Pattern A/B or `quiet_violet` instead, or accept a deliberate single exhibit (one image, one chart, one object) to carry the colour.

## Relationship to the sibling skills

These three are drawers in one cabinet; pick by what carries the design:

- **`quiet_violet`**: one hero colour with a fixed semantic role over a disciplined greyscale. Colour *means* something — protagonist, own series, current selection.
- **`flat_design_zip`**: flat colour planes and a thin zip line. Pattern A rations a high-saturation accent to lines, a punctuation point, and links; Pattern B lets a desaturated hue family flow as fields. Square corners, no shadows, serif display.
- **`porcelain_monotone`** (this skill): no hero and no designed accent at all. Hierarchy is carried by *value* (lightness) alone, darkness is rationed like a budget, and saturated colour is quarantined inside exhibited media. The only chromatic element in the frame is the conventional hyperlink blue, present as an exception, not a brand accent. Soft geometry — rounded media, pill controls, diffuse shadows — is allowed and expected; this is the gentle drawer, where flat-design-zip is the sharp one.

They compose at boundaries: a porcelain page may contain a quiet-violet figure (the figure's hero violet then counts as exhibited colour, so keep it to one figure role per view), and a flat-design-zip surface may borrow the darkness budget below. If they conflict on the same element, the skill that owns that element wins: frame → porcelain, figure interior → quiet violet, colour-field composition → zip.

## Reference board

An annotated visual reference is bundled at `references/porcelain-reference-board.svg` (PNG preview alongside it): the value roles with starting hex values, a miniature page showing the exhibit principle, the value budget bar, and the black ration. A second board, `references/tone-variants-board.svg` (PNG preview alongside it), compares the five tone variants at fixed lightness, including a shadow-only pill against a white pill. Consult them for proportion and restraint — references, not templates: copy the principles, never the layout.

## The core idea

**Darkness is rationed; colour is exhibited, not applied.** （濃さは配給制、色彩は塗るものではなく展示するもの。)

Most "minimal" design fails in one of two directions: stark white against pure black everywhere (high contrast, no hierarchy, clinical), or everything mid-grey (soft, but muddy and unreadable). This style avoids both by treating *lightness as a budget*. The vast majority of the surface lives in a narrow, very light band — warm off-white ground, white raised parts, pale grey surfaces — so the eye rests. Mid greys do the quiet work of body text and secondary labels. Near-black is spent only where the eye must stop: a logo line, a heading's weight, one terminal call to action. Because darkness is rare, each dark element has authority; because the light band is narrow, nothing in it competes.

Saturated colour follows the same discipline from the other side. The frame applies almost none. Colour enters as *content* — the video, the exhibit, the photograph — the way a gallery's white wall lets a painting be the only saturated object in the room. The hyperlink blue is the single permitted exception, and it works precisely because it is a web convention rather than a design decision: readers parse it as "link", not as "brand colour", so it does not break the monotone spell. The moment blue is used decoratively — headings, buttons, icons, chart series — it stops being an exception and the spell breaks.

## The value budget

Start from these proportions of visible area per view, then adjust by eye. They are a budget to argue with, not a measurement of any existing page:

- **70–85% — the light band.** Off-white ground and pale surfaces. If a section needs separation, spend whitespace, not a darker background.
- **10–20% — white and near-white raised parts.** Floating controls, selected pills, dropdowns, the footer field. White is *brighter than the ground*, so it reads as lifted without a border.
- **Under 5% — mid greys.** Body text, secondary labels, hairlines, unselected control text, soft shadows. Text is area-small but hierarchy-critical; keep body text clearly darker than labels.
- **Under 2% — near-black.** Logo strokes, icons, emphasised names, connectors, and at most one heavy mass (see Black rationing). If near-black exceeds this outside a single terminal CTA, something has been over-promoted.
- **Under 1% — saturated colour in the frame.** Hyperlink blue only. Exhibited media is exempt from the budget; it is the point.

A useful test: squint, or shrink the page to a thumbnail. It should read as a pale field with a few dark punctuation marks and, if media is present, one or two colourful exhibits. If it reads as stripes, blocks, or a checkerboard, the budget has been spent wrong.

## Palette — roles, with starting values

| Role | Value | Use |
|---|---|---|
| Ground | `#F7F8F5` | The page field: warm-leaning off-white, continuous across sections. Not pure white — pure white as ground makes raised white parts invisible and the whole surface glare. |
| Raised | `#FFFFFF` | Floating buttons, selected pill, dropdowns, footer field, circular media controls. Lift is shown by being whiter than the ground, plus a soft shadow. |
| Pale surface | `#EFF2F1` | Cards and quiet containers: very light grey with a faint cool (blue-green) lean. The temperature contrast against the warm ground is subtle life, not colour. |
| Track | `#ECEEEC` | Segmented-control tracks, inactive control beds, thumbnail wells. One step darker than pale surface, no border needed. |
| Hairline | `#E4E6E2` | The rare 1px rule (e.g. above a footer). If hairlines appear between every section, the whitespace is too small. |
| Secondary text | `#666D68` | Labels, captions, unselected options, footer links. ≈5.0:1 on the ground — legible, clearly subordinate. |
| Body text | `#3A3E3C` | Running text. Dark grey, never pure black; ≈10.2:1 on the ground. |
| Heading | `#242826` | Section headings, statistic numerals. One step darker than body, not a different species. |
| Ink | `#111312` | The rationed near-black: logo strokes, icons, emphasised names/terms, the terminal CTA fill. |
| Link blue | `#0B66C3` | Primary resource/external links only, usually with a ↗. ≈5.3:1 on the ground. The frame's only saturated colour. |

Rules:

- **Temperature is the only "colour" in the neutrals.** Warm ground, faintly cool pale surfaces, neutral whites. Keep each tint barely perceptible; if a surface reads as beige, cream, or mint, it has gone too far and will date like the AI-default latte palette. One warm family and one cool family at most — do not introduce a third temperature.
- **Steps must be distinguishable but close.** Ground → pale surface → track → hairline are small, even lightness steps. If two adjacent roles are indistinguishable, merge them; if a step jumps, insert or soften. Mud comes from steps that are equal in value but different in temperature.
- **Never pure black text, never pure white ground.** Both extremes are reserved: black as the rationed ink, white as the raised material. Spending either as a default destroys the budget.
- **Contrast is not negotiable for elegance.** Body and secondary text keep the ratios above or better. Paler greys (`#8A908C` and lighter) are for large display text, disabled states, and decoration only — never for information a reader needs.

## Tone variants — same value, different temperature （明度は固定、温度だけを振る）

Porcelain is the core; around it sit four optional tones — red (Pale Rose), green (Pale Green), blue (Pale Blue), yellow (Paper) — chosen per subject, never mixed on one surface. The porcelain palette may be re-toned as a whole, provided every role keeps its lightness and contrast: shift the hue of the entire neutral system — ground, surfaces, hairlines, text greys, and ink together — at very low chroma, keep raised parts white, and keep link blue as the convention (adjusting only its depth). The test: at thumbnail size the page still reads as a pale field; the tone is discovered on a second look, not announced at first glance. If a visitor's first word for the ground is a colour name, the chroma is too high.

| Variant | Ground | Pale / Track | Secondary | Body / Heading | Ink | Link | Character and risk |
|---|---|---|---|---|---|---|---|
| Porcelain 白磁 | `#F7F8F5` | `#EFF2F1` / `#ECEEEC` | `#666D68` | `#3A3E3C` / `#242826` | `#111312` | `#0B66C3` | Warm ground, faintly cool surfaces. The default; most neutral, hardest to date. |
| Pale Blue 淡い青 | `#F4F7F9` | `#EAF0F4` / `#E5ECF1` | `#5F6D76` | `#333E45` / `#202A31` | `#10161B` | `#0A5CB0` | Cool, precise, slightly technical. Risk: corporate/SaaS chill, and link blue merging into the tone — deepen the link and ration it harder. |
| Pale Rose 淡いローズ | `#F9F5F5` | `#F4EBEC` / `#F0E6E7` | `#716468` | `#423A3C` / `#2C2426` | `#171214` | `#0B66C3` | Grey-rose, tender without sweetness. Risk: cute/pink if chroma rises; keep it grey first, rose second. Blue links pop complementarily, so spend fewer. |
| Pale Green 淡い緑 | `#F5F8F4` | `#EBF1EA` / `#E6EEE5` | `#626E63` | `#353E37` / `#232B25` | `#121713` | `#0B66C3` | Grey-green, botanical calm, closest to porcelain in spirit. Risk: mint/eco branding if chroma rises; keep it grey first. |
| Paper ペーパー | `#F8F5EE` | `#F2EDE2` / `#EFE9DB` | `#6E675C` | `#403B33` / `#2A2620` | `#16130E` | `#0B5FA5` | Warm paper, literary, print-like. Risk: beige/latte AI-default territory — chroma must stay below naming threshold, and ink stays warm-black, never brown. |

Ground luminance and text contrast are matched across variants (secondary ≈5.0:1, body ≈10.2:1, link ≈5.2–6.2:1 on the ground), so swapping tone never re-opens hierarchy decisions. Choose tone by subject temperature, not by decoration: blue for precision, rose for tenderness, green for botanical or restorative calm, paper for text and print, porcelain when no temperature should be felt at all. (User evaluation, 2026-12-23: all variants approved side by side; Pale Rose the favourite.)

## Black rationing （黒の配給）

Near-black is permitted, exhaustively, for:

1. **Line identity** — logo strokes, hamburger/menu glyphs, play/pause and other essential icons, thin connectors or arrows between steps.
2. **Emphasis inside text** — a name, a defined term, a contributor or author link set in ink bold instead of blue.
3. **One terminal mass per view** — a single large ink pill CTA at the end of a section or page (reserve, contact, download), white text, no shadow needed because the darkness itself is the elevation. This is the one place black may be *large*; in exchange it must be *alone*. A black CTA plus a black header plus a black footer is three heavy masses and the ration is broken.
4. **Focus indication** — a 2px ink outline with offset. Accessibility outranks the budget; a focus ring is transient, not composition.

Forbidden: section background bands, navigation bars, table headers, card fills, selected states (selection is shown by a white pill on a pale track — *lighter*, not darker), badges and chips, decorative blocks, and "footer in black to ground the page". If everything important is black, nothing is.

**The header test.** A full-width dark header band is the single fastest way to leave this style. It acts as a corporate frame that governs everything below it: the page stops being a gallery wall and becomes branded editorial, however pale the body remains (compare a corporate editorial page's charcoal band and coloured category labels with a gallery page's frameless floating controls). That is a legitimate design — it is simply a different drawer. Within this style, top chrome floats as small pills on the ground (see shadow-as-boundary below), category/metadata labels are secondary grey or ink, never coloured chips, and if a persistent bar is functionally required it is translucent ground-white with a hairline, not a dark band.

## The hyperlink-blue exception

- Blue marks **primary resource links**: the paper, the dataset, the repository, the download — the one or two exits that matter most, set with a ↗ and no underline.
- **All other links are ink or grey.** Names, in-page navigation, footer links, and contributor lists use ink bold or secondary grey, with hover behaviour (below) as the affordance. A page where every link is blue spends the exception until it becomes a colour scheme.
- Blue never fills: no blue buttons, banners, headings, icons, chart series, or selection states. It is text-sized or it is absent.
- If a surface genuinely has many equal links (documentation, an index), the exception cannot hold — switch those links to ink with underlines or hover rules and keep blue for at most the single primary exit, or drop blue entirely. A monotone page with disciplined ink links is still this style; a page speckled with blue is not.

## Saturation quarantine （彩度の隔離）

- Colourful media — video, 3D previews, photography, artwork, a chart that needs series colours — sits inside the frame as an exhibit. Do not echo its colours in headings, rules, buttons, or backgrounds; the frame's neutrality is what makes the exhibit glow.
- Brand and social icons are ink silhouettes, never brand colours.
- Status colours (success/warning/error) are the one functional breach allowed in tool UIs, and only at text/icon size, desaturated toward the palette's temperature. A full-bleed red banner is a different design language; if the product needs those often, this is the wrong drawer.
- When the content has no colour of its own, do not sprinkle accent colour to compensate. Either exhibit one deliberate object (an image, a figure, a specimen) or let typography and whitespace carry the page — paleness with strong hierarchy still reads as dignity, paleness with weak hierarchy reads as unfinished.

## Typography — thin title, bold headings （題は細く、見出しは太く）

The signature rule is a **weight inversion**: the page title is the thinnest text on the page, and section headings are bolder than it.

- **The title is a nameplate, not a headline.** Largest size on the page, lightest weight (Latin 100–300; Japanese 200–300), generous letter-spacing, heading-grey, centred. It carries identity, not information — closer to a logotype or a gallery's wall title than to a newspaper headline. Its authority comes from size, air, and position, so it can afford to be thin; indeed thinness is what makes it feel like a name rather than a shout.
- **Section headings are scanning anchors.** Smaller than the title but medium-to-bold (500–700), tighter letter-spacing, heading-grey, centred. Readers navigate by them, so they take the weight the title declined. The inversion only reads as elegance while the size gap is clear; if a heading approaches title size, shrink the heading, never thicken the title.
- **Body text** is left-aligned, regular weight, comfortable size, line-height ≈1.55–1.75, in body grey. Paragraph spacing is generous; text columns are narrower than the media column (media is the exhibit, text is the wall label).
- **Numerals and statistics** may share the title's thin treatment at large size — naked on the ground, no card, no rule, with small secondary-grey labels. Thin is reserved for the title and these large display numerals; never thin headings, labels, buttons, or body text.
- **Labels and footer headings** are small, letterspaced, uppercase sans in ink or secondary grey; footer links are secondary grey, one clear step below their headings.
- Guardrails for thin type: minimum ≈40px desktop / ≈32px mobile for the title; colour at heading-grey or darker (thin strokes at secondary grey vanish); letter-spacing ≈0.04–0.12em for Latin, ≈0.02–0.06em for Japanese. Long Japanese titles take Light (300) rather than Thin — dense kanji strokes disappear first — and may break to two centred lines rather than shrinking into fragility.

### Japanese font candidates

Keep one family across title/headings/body so the inversion is pure weight contrast, not a change of voice. Glyph personality is itself rationed here: the tone is bleached and impersonal by design, so a typeface with strong character spends expression the palette refused to spend.

- **Noto Sans JP** (ExtraLight 200 or Light 300 title / Regular body / Medium 500–Bold 700 headings) — first choice, on the user's judgement after comparing candidates (2026-12-23): its impersonal, neutral glyphs are exactly what the bleached tone wants; personality would fight the paleness. Avoid Thin 100 for kanji titles. Google Fonts, OFL.
- **Zen Kaku Gothic New** (Light 300 / Regular / Bold 700) — the warmer alternative when a subject genuinely wants human softness; its gentle stroke endings add character, which is precisely why it is not the default here.
- **M PLUS 1p / M PLUS 1** (Light / Regular / Bold) — rounder, product-like; suits tools and friendly subjects, slightly cute for research pages.
- **Serif route:** Zen Old Mincho (Regular title, letterspaced / Bold headings) for a literary, old-style elegance — it has no light weight, so the title's thinness is relative and spacing does the work; or Noto Serif JP (ExtraLight/Light title / SemiBold headings) when true thin mincho is wanted. Pair serif display with a gothic body (Noto Sans JP), never serif body text at small sizes.
- Latin pairing follows the same impersonality: a neutral light sans (Inter Light, or the platform sans at 300) for the nameplate feel, or EB Garamond for the serif route. Do not mix thin-sans display and serif display on one surface.

## Layout rhythm — separation by air

- **One continuous ground.** Sections do not alternate background colours. The page is a single pale field from hero to footer; the footer may step up to white as a closing material change, with one hairline above it.
- **Whitespace is the divider.** Large vertical gaps before and after headings (on the order of 60–140px at desktop scale) replace rules, bands, and card borders. If a boundary is unclear, add air before adding a line.
- **Centred announcements, left-aligned reading.** Headings, primary links, segmented controls, and CTAs centre; prose, lists, and card text align left. The repetition of this alternation is the page's rhythm.
- **Media wider than text.** Exhibits span nearly the full column with small side margins; prose sits in a narrower measure inside it. Never shrink an exhibit to text width to make a tidy column — the size difference *is* the hierarchy.
- **Density is allowed in the footer only.** The closing link columns may be practical and information-dense, left-aligned, as a deliberate contrast with the airy body. Density elsewhere must be earned by the content (a real table, a real index), not by cardifying prose.

## Surfaces and components — soft geometry, few words

- **Corner radius carries a small code.** Media and large cards: generous radius (≈16–20px). Thumbnails: ≈8–12px. Controls — buttons, segmented controls, dropdowns: full pills. Circular media controls: circles. Do not invent intermediate radii per component; the vocabulary stays small.
- **Shadows are diffuse and faint — and sometimes they are the boundary itself.** Floating parts and media sit on a soft, wide, low-opacity grey shadow (black at roughly 4–10%, small downward offset, large blur, neutral-to-warm tint rather than pure black). No hard offset shadows, no coloured glows, no shadow on the ink CTA. If a shadow's edge is visible as a line, it is too strong or too tight.
- **Shadow-as-boundary for floating chrome.** Top controls that float over scrolling content may have a fill essentially identical to the ground — or translucent white with backdrop blur, so media passing beneath tints them faintly — with their edge drawn almost entirely by the soft shadow. This is shadow with necessity, not decoration: remove it and the control ceases to exist as a shape. Apply the necessity test everywhere: if fill contrast or a border already defines the element, the shadow is decoration and should be removed or reduced to a whisper; never stack strong fill contrast + border + shadow together.
- **A hierarchy of whiteness.** Floating chrome is the *weakest* white on the page (ground-coloured or translucent, shadow-drawn); in-flow controls — selected pills, dropdowns, media buttons — are one step whiter and their shadows one step clearer, because they are the operable surface in front of the reader. Chrome recedes, controls present.
- **Frosted glass, not refractive glass.** The translucent floating pill belongs to the same material family as refractive glass treatments — real-world material texture put to practical use, letting scrolling content remain faintly present beneath chrome so context is never fully occluded — but its optical behaviour is the opposite. Refractive glass *refracts*: lensing edges, specular highlights, saturation amplification, motion and deformation; it draws the eye to the material. Frosted porcelain *diffuses*: blur only, no refraction, no specular edge light, no motion, and saturation *reduced* (`backdrop-filter: blur(12px) saturate(0.85)` over white at roughly 65–80% opacity is a starting recipe). The material withdraws; only the shadow and the icon speak. Rules: frosted treatment is for floating chrome over scrolling media only, never for cards, panels, or decoration; alpha must keep icons/text legible over the busiest expected media (test over the darkest, most saturated frame, and provide an opaque fallback where backdrop-filter is unsupported or reduced-transparency is preferred); if the pill would look identical over the plain ground, that is correct — it should appear only when it has work to do.
- **Selection is lighter, not darker.** A segmented control is a pale track with a white selected pill and darker text; unselected options are secondary grey. The same grammar serves tabs and toggles: the chosen thing rises toward white.
- **Cards are the exception.** Most content sits directly on the ground. A pale-surface card is for a genuine unit (a process step, a grouped summary), may carry a very faint gradient or line illustration inside, and never gets a border plus shadow plus radius all at full strength — pick at most two of the three signals.
- **Controls live outside the exhibit where possible.** Play/pause as a white circular button below the media, comparison handles as a white line and circle over it. The exhibit's surface stays clean; the frame operates around it.
- **Icon vocabulary is minimal and linear.** Thin ink strokes, paired with text labels for primary actions, no filled pictogram sets, no emoji as UI.

## Affordance and behaviour

Paleness must not cost operability — the known failure of quiet design is that nothing looks touchable.

- Hover deepens by one value step (track darkens slightly, white pill gains shadow, ink link underlines or darkens from secondary to ink). Press settles back. Motion is small and quick; nothing bounces.
- Focus is a visible 2px ink outline with offset, on every interactive element, always. Never remove it for cleanliness.
- Selected, current, and disabled states differ by value *and* text darkness, never by hue alone; disabled may use the pale annotation grey because it carries no information.
- Touch targets stay full-size even when their visual weight is light: a pale pill is still at least ~44px tall.

## Dark mode

This style is light-native; porcelain does not invert. If a dark variant is required, treat it as a separate "ink gallery" design and say so: near-black warm ground, pale grey text in the same role steps reversed by value, exhibits unchanged, link blue lightened for contrast, and the ration inverted — *whiteness* becomes the scarce punctuation (one white CTA mass, white line icons). Never ship a mechanical inversion of the light palette, and never present the dark variant as the same style with colours flipped.

## Anti-patterns (reject on sight)

- Pure white ground with pure black text and black header/footer bands — stark minimalism wearing this style's name.
- Beige, cream, or latte grounds and terracotta accents — the AI-default warm palette; the warm lean here is barely perceptible and stays near-neutral.
- Blue creep: blue headings, buttons, icons, badges, or every link blue until the exception becomes the scheme.
- Black creep: black section bands, black selected states, black table headers, multiple black CTAs competing in one view.
- Cardifying everything — bordered, shadowed, rounded boxes around prose, statistics, and lists that would sit calmly on the ground.
- Alternating section background colours to manufacture rhythm that whitespace should provide.
- Saturated brand/social icon colours, rainbow category chips, gradient auroras, neon — colour applied to the frame instead of exhibited. (Translucent blur is permitted only as floating chrome over scrolling media, per shadow-as-boundary; system-wide decorative glassmorphism is still rejected.)
- Extra-bold or tight-tracked page titles (the title is thin by rule), thin section headings that cannot anchor scanning, or bold gothic Japanese *titles* spending darkness outside the budget. A dark header band or coloured category chips — corporate editorial, a different drawer.
- Grey-on-grey information text below contrast ratios, excused as elegance. Faintness is a hierarchy tool, not a hiding place.

## Workflow

1. **Name the exhibit.** State what carries colour on this surface (media, artwork, one figure) or confirm the page is intentionally colourless with typography carrying it. If neither, reconsider the drawer.
2. **Fix the value roles.** Ground, raised, pale surface, track, hairline, secondary, body, heading, ink, link blue — hex values with roles, temperatures checked (one warm, one cool, both barely perceptible).
3. **Allocate the darkness.** List every near-black element and every blue element before building. If the list is long, demote entries to heading-grey or ink-link treatment until it is short.
4. **Lay out by air.** Continuous ground, centred announcements, left-aligned prose, media wider than text, section gaps doing the dividing.
5. **Build components from the small vocabulary.** Pills, white selected states, rounded media, faint diffuse shadows, controls outside exhibits.
6. **Critique with the checklist**, including the thumbnail/squint test, before showing the user.

## Critique checklist

- [ ] Thumbnail test: pale field, few dark punctuation marks, colour only inside exhibits (and link-blue text).
- [ ] Value budget roughly holds: light band dominates, near-black under ~2% outside at most one terminal CTA mass, saturated frame colour under ~1%.
- [ ] Ground is warm off-white (not pure white, not beige); pale surfaces lean faintly cool; no third temperature.
- [ ] Every near-black element is on the permitted list; selection is shown by whiteness, not darkness.
- [ ] Blue appears only as primary resource links with ↗; all other links are ink/grey with hover affordance.
- [ ] Weight inversion holds: title is the thinnest, largest, most letterspaced text; section headings are smaller and bolder; thin type appears nowhere else.
- [ ] No dark header band, no coloured category chips; top chrome floats as shadow-drawn pills.
- [ ] Every shadow passes the necessity test; floating chrome is the weakest white, in-flow controls one step whiter; any frosted glass diffuses without refraction/specular and stays legible over the busiest media.
- [ ] If a tone variant is used, role lightness and contrast match the porcelain values; the tone is discovered on a second look.
- [ ] Sections separate by whitespace on one continuous ground; hairlines are rare; statistics and prose sit unboxed.
- [ ] Media is wider than the text column, clean-surfaced, with controls outside it where possible.
- [ ] Radius code holds (large media/cards, small thumbnails, pill controls); shadows are faint and diffuse.
- [ ] Body/secondary text meet contrast ratios; focus outlines are visible; touch targets are full-size despite pale fills.
