# DESIGN.md - Wine Cellar

## Context (from discovery)

- Artifact type: personal inventory page (single static page on GitHub Pages, installable, works offline)
- Positioning: personal, quietly crafted. Audience of one.
- Audience: the owner, on a phone | Primary action: see what I have. Not recommendations, not "what to drink tonight".
- How we got here: seven other directions were prototyped and rejected as too weird for "see what I have": a drawn shelf rack, a label wall, a honeycomb, a tonight-picker, a mosaic, a vintage grid, and a crossfilter of charts. The typeset wine list won: it reads at a glance and still lets you slice the cellar.
- Adjectives: typeset, calm, exact, tactile (by touch, not by texture)
- Visual word translations:
  - typeset -> one serif family (Newsreader, optical sizes), small caps, letterspaced section heads, dot leaders to the count, oldstyle figures in vintages
  - calm -> dark oxblood page, one warm gold accent, no boxes or cards, centered masthead
  - exact -> every count is true for the current filters; one tick per bottle in the vintage strip; prices add up the bottles actually shown
  - tactile -> every word you can read in a wine's details is something you can tap
- Aesthetic essence (3 words): restaurant wine list
- Single-minded proposition: it looks like the list a good restaurant hands you, and it is the whole interface.
- References: admire a printed restaurant wine list (sections by style, producer in small caps, dot leaders, the count where the price would be). Avoid inventory-app tropes: cards, stat tiles, colored type badges, dashboards.
- Mode: dark only | Density: balanced (the whole cellar is about four phone screens)
- Constraints: plain HTML/CSS/JS, no build step; `wines.json` is hand-edited and its format must keep working (every field optional except `producer`); served under `/wine-cellar/`, so relative URLs only.

## Aesthetic

- Direction: bespoke, "the house wine list".
- Defining trait: the list is the interface. No separate filter panel: the style summary line, the vintage strip, the section heads, the producer subheads and every word in a wine's details are filters. Filters stack; tapping into a dead end starts a fresh filter instead of showing nothing.
- Signature move: **every word is a filter, plus the vintage tick strip** (one 16x3px tick per bottle, stacked by vintage; ticks that don't match the other filters drop to the rule color and sink to the top of the stack).

## Typography

- Display and body: Newsreader | Google Fonts | OFL. One family on purpose: a wine list is set in one face; the split between display and text comes from optical sizing (opsz 6..72), italic and small caps, not from a second font.
- Fallback: Georgia, serif.
- Scale (px; set by role, not a strict ratio, like a printed list):

| step | size | line-height | use |
|---|---|---|---|
| display | 44 | 1 | "Wine List" (italic, 400) |
| producer | 19 | 1.45 | producer subheads (small caps, 600, +0.06em) |
| body | 18 | 1.45 | wine lines, Find input |
| detail | 15 | 1.45 | style line, wine facts, chips |
| meta | 14 | 1.45 | date, count, section heads (caps, +0.38em, 500), links, Arrange by |
| small | 13 | 1 to 1.45 | masthead kicker (caps, +0.32em), Find label, vintage labels, caption |

- Weights: 400 / 500 / 600. Numerals: lining tabular for counts and money, oldstyle for vintages in a line.
- Tracking: wide only on short all-caps labels; display type untouched.

## Color

- Strategy: cellar dark. A warm oxblood near-black, cream text, one gold accent used for "this is selected / this is a heading". No per-type colors: style is a word, not a swatch.
- Distribution: 85 oxblood / 12 cream text / 3 gold.
- Palette (role -> OKLCH | hex):
  - bg: oklch(0.19 0.025 20) | #1e0f0f
  - surface: oklch(0.23 0.03 20) | #2a1717 (defined, currently unused)
  - fg: oklch(0.92 0.025 85) | #ece4d2 (14.7:1 on bg)
  - muted: oklch(0.72 0.03 60) | #b3a192 (7.4:1)
  - quiet: oklch(0.60 0.03 40) | #917b73 (4.6:1) caption under the vintage strip
  - faint: oklch(0.50 0.03 40) | #735e56 (3.1:1) disabled vintage labels only
  - rule: oklch(0.38 0.04 30) | #563a36 dot leaders, underlines, unmatched ticks, dividers
  - accent: oklch(0.80 0.10 80) | #e0b771 (9.9:1)
  - accent-fg: oklch(0.22 0.03 40) | #271610 (9.3:1 on accent) text on filter chips
  - success / warning / error: none. The only error state (unreadable wines.json) is plain italic text.
- theme-color / manifest background: #1e0f0f.

## Spacing, radius, shadow

- Spacing: 4px base in practice (2, 4, 6, 8, 10, 14, 16, 18, 20, 22, 26, 34, 36). Page gutter 20px; max width 560px.
- Radius: 2px (focus ring, tap targets, ticks) and pill (filter chips).
- Shadow approach: none. Edges are rules (1px) and dotted leaders.

## Layout and composition

- Grid: single centered column, editorial. Masthead, style line and vintage strip centered like a menu; wine lines left-aligned with dot leaders to a right-aligned count.
- Spacing rhythm: tight inside a producer (7px row padding), 16px before a producer, 34px between sections.
- Signature layout move: the sticky Find bar (input, live count, value, chips) is the only chrome; "Arrange by" sits just below it, outside the sticky part.
- Count line: the sticky bar shows only the bottle count ("33 bottles", "7 of 33"). The money total sits at the foot of the list as a closing row with a dotted leader ("33 bottles at list price ··· $1,687"), following the same filters; it's hidden when nothing shown has a price.
- Responsive: mobile-first; checked at 390px with no horizontal scroll.

## Components and states

- Filters: text buttons. Selected = gold text (style line, vintage label underlined); the filter also appears as a gold pill chip in the sticky bar with a ×; "clear" appears with two or more.
- Style line counts and vintage ticks are crossfiltered: each reflects every filter except its own dimension. A style with nothing left fades to 35%.
- Wine line: a button; tapping expands facts below it (grid-rows 0fr -> 1fr). Open line's name turns gold. Several vintages of one wine share a line; each vintage gets its own row of quantity, price, drink-by and links.
- Facts: producer, grape, region, vintage, style as underlined tappable words; then quantity, "$65", "drink by 2030", notes; then links in a fixed order: winery (Shop page / Winery site), Vivino, CellarTracker (exact page or "CellarTracker search").
- Money: Intl.NumberFormat en-US USD, no decimals. A price that is missing, empty, zero or not a number counts as unpriced. With no priced bottles in view, no money text appears anywhere.
- Inputs: one search field with a visible "Find" label; live filtering, no validation.
- Empty: "Nothing on the list matches." Error: "Couldn't read wines.json: <parser message>". Loading: nothing (the file is small).
- Focus ring: 2px gold box-shadow, 2px radius. `scroll-padding-top` keeps focused rows clear of the sticky bar.

## Motion

- Durations: 200-260ms for color and expand; 320ms FLIP after a filter, 420ms after re-arranging; new rows fade in over 220ms.
- Easing: --ease cubic-bezier(.23,1,.32,1) for enter/expand; cubic-bezier(.65,0,.35,1) for FLIP moves; small stagger (6ms per element, capped at 160ms).
- What animates: transform and opacity (FLIP), plus grid-template-rows for the expand (the one layout property, chosen so text reflows naturally).
- Reduced motion: FLIP and expand are skipped; changes are instant.
- Signature motion: when you filter or re-arrange, lines slide to their new places instead of jumping, so you can follow a wine.

## Iconography

- No icon set. The only glyphs are typographic: ×, ↗, the middle dot.
- App icon and favicon: the 🍷 emoji, kept from the original site. `icon.svg` draws it as text, so each browser tab shows its own platform's emoji. The 180/192/512 PNGs are the Noto Color Emoji glyph on the oxblood bg, inside the maskable safe zone. Two drawn marks were tried first (the tick strip, then a glass outline); the user preferred the original emoji.

## Imagery and illustration

- Mode: none. Type and the tick strip only.
- Avoid: bottle illustrations, vineyard photos, grape clip art, mascots.

## Dark mode

- Dark only. Base bg near-black oxblood (L 0.19), fg off-white cream (L 0.92), rules lighter than the bg.

## Accessibility

- Contrast: text tokens pass AA on bg (fg 14.7, muted 7.4, quiet 4.6, accent 9.9, chip text 9.3); faint (3.1) is only on disabled labels; rule is decorative.
- Focus: visible gold ring on every control; sticky bar does not cover focused rows.
- Keyboard: everything is a real button or link; Arrange by and filters expose aria-pressed; rows expose aria-expanded; vintage buttons have labels like "2022: 15 bottles"; the count is aria-live polite.
- Targets: style and vintage buttons about 38px tall; fact words have 4px vertical padding inside 15px/1.45 text (about 30px). Accepted for a one-person tool.
- Color independence: selection is also shown as a chip and an underline, not only gold.
- Back gesture: view state lives in the URL hash; back undoes the last tap.

## Tokens (source of truth)

```css
:root {
  --bg: oklch(0.19 0.025 20); --surface: oklch(0.23 0.03 20); --fg: oklch(0.92 0.025 85); --muted: oklch(0.72 0.03 60);
  --quiet: oklch(0.60 0.03 40); --faint: oklch(0.50 0.03 40); --rule: oklch(0.38 0.04 30);
  --accent: oklch(0.80 0.10 80); --accent-fg: oklch(0.22 0.03 40);
  --serif: "Newsreader", Georgia, serif;
  --ease: cubic-bezier(.23,1,.32,1);
}
```

- Adapter: plain CSS, inline in `index.html`.

## Cards and surfaces

- No cards. Sections are separated by space and letterspaced heads; the sticky bar is the bg color with a rule under it once stuck.

## Offline

- `sw.js`: `wines.json` network-first with the last good copy as fallback; app shell (page, manifest, icons) cache-first with background refresh, versioned by `VERSION`; Google Fonts cached on first use; the GitHub API is never cached and fails quietly (the last known "As of" date is kept in localStorage).

## Slop audit

- Date: 2026-12-04 | Result: pass, 1 fixed, 3 accepted deviations
- Fixed: focused rows could hide under the sticky Find bar (added scroll-padding-top). Caption under the vintage strip was 3.1:1; moved it to the new `quiet` token (4.6:1).
- Accepted: one font family (deliberate: a wine list is set in one face; optical size, italic and small caps carry the hierarchy). Italic serif display title (it is the two-word title of a wine list, not a startup hero). FLIP moves run 320 to 450ms and the expand animates grid rows (they carry spatial continuity for a whole list moving at once; skipped under reduced motion).
- Rendered checks at 390x844: no horizontal scroll, no text under the sticky bar, long count line wraps cleanly, no console errors.

## Changelog

- 2026-12-04: Replaced the shelf-rack design with the typeset wine list (approved preview `list2`). Added price per bottle in details and the value of shown bottles in the sticky bar, offline support (service worker, manifest, 🍷 app icon (kept from the original site)), `quiet` color token for small captions.
- 2026-12-04: Added drink-soon marks (gold italic note on the row, text not just color) and a "N to drink soon" filter in the summary line, shown only when a wine is due; an "Edit the list" link to the GitHub editor at the foot of the page. Data: full winery names, Picchetti regions corrected from the winery's pages, drinkBy from the wineries' stated aging potential.
- 2026-12-04: Moved the money total from the sticky bar to a closing row at the foot of the list (the user doesn't need it on screen all the time). Removed `rack.html`, the old redirect.
- 2026-12-04: Phone fixes. Style line and Arrange row use spacing, not '·' separators, so a wrapped row never ends in a stray dot; vintage columns share the width (fits 320px); a producer's region sits flush right. Search ignores accents, accepts plurals ("reds") and skips the word "wine".
- 2026-12-05: "Recently opened" at the foot (after the total): up to six rows in the wine-row idiom (name + vintage, italic producer, dotted leader, short date), derived from the git history of wines.json via one GitHub API call shared with "as of" plus raw.githubusercontent.com per commit; results cached per commit in localStorage (`list.opened`). Service worker now saves wines.json and the Latin font files on install, so the first visit already works offline. Audit: all text tokens pass AA on --bg (fg 14.7, muted 7.5, accent 9.9, quiet 4.67); greyed style filters raised to .55 opacity (5.0:1); detail links 24px tall. WebKit (iPhone SE/13/15 Pro Max) checked.
- 2026-12-05: Print stylesheet (last in the CSS so it overrides screen rules): white paper, ink tokens (fg #1a1414, muted #5a5050, rule #b5aaaa, accent oxblood #6e1e24 for style heads), 11pt Newsreader. Two columns with a hairline rule when 2+ styles are shown, one centered 120mm column for a single style; styles and producer groups never split. Hidden on paper: style line, vintage strip, Find bar, Arrange, details, drink-soon marks, total, Recently opened, footer. "Print it" text button in the footer beside "Edit the list". Current cellar prints on one Letter page.
- 2026-12-05: "Where it’s from" region map at the foot (above Recently opened): Census state outlines for WA/OR/CA (equirectangular at 40.75°N, Douglas-Peucker simplified, ~1.8 KB inline) on --surface with --rule strokes; dots in --fg sized 2 + 1.15·√bottles, drawn largest first; labels in a right-hand column with dotted leaders (the wine-row motif), placed by latitude with a 22-unit minimum gap. Pins are region filters (crossfilter counts, .55 opacity at zero, gold when selected), keyboard-operable; unknown regions listed as "Elsewhere". Shared `.foot-h` heading style for footer sections. Link previews: Open Graph/Twitter tags with og.png (1200×630 masthead card, no counts so it never goes stale).
- 2026-12-05: Region map zooms to the states that have bottles (WA/OR/CA, contiguous, so OR stays when WA and CA both do), scaled to fit 200×330 units; the label column follows the map edge and the viewBox width/height adapt. Today: all three; with the Columbia Valley bottles gone it becomes California alone, drawn larger.
- Earlier: shelf rack with chalk tags (rejected, along with label wall, honeycomb, tonight-picker, mosaic, vintage grid and crossfilter-chart prototypes).
- 2026-12-05: "Recently added" below "Recently opened", same row idiom; both come from one diff per commit (new entries that aren't renames, and quantity increases, count as added), cached per commit in localStorage under `list.changes` (replaces `list.opened`). Optional `paid` per bottle: details read "$38, paid $32"; a second closing row under the list-price total ("4 bottles as paid ··· $129"), no top rule, hidden when nothing shown has a paid price and on paper.
