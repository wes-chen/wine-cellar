# Wine Cellar

A tiny GitHub Pages site listing the wines I currently have, set like a restaurant wine list. Made for a phone.

- **The list is the filter.** The top line counts bottles by style; the strip under it has one mark per bottle, by vintage. Tap a style or a year to narrow the list. Open any wine and every word in its details (producer, grape, region, vintage, style) is a filter too.
- **Find** searches everything (producer, name, grape, region, year, notes, location). The bar sticks to the top with a live count of the bottles shown, and the filters in play as chips you can tap off.
- **Arrange by** style, producer, region or vintage. Several vintages of the same wine share one line.
- Each wine links out in a fixed order: the winery (its shop page, or the winery site), Vivino, then CellarTracker (the exact page, or a CellarTracker search).
- Filters live in the URL, so the phone's back gesture undoes the last tap and a filtered view can be bookmarked.
- "As of" under the title is the date `wines.json` last changed (from its last commit on GitHub).
- Works offline and can be added to the home screen. `wines.json` is always fetched fresh when there's a connection, so an edit shows up on the next load; offline you see the last copy.

Design decisions live in `DESIGN.md`.

## Updating

Edit `wines.json` and push, or tap **Edit the list** at the bottom of the page to edit it on github.com from your phone. Each wine is one object:

| Field | Example | Notes |
|---|---|---|
| `producer` | `"Ridge"` | |
| `name` | `"Monte Bello"` | cuvée / bottling, optional |
| `vintage` | `2019` | omit for NV |
| `type` | `"red"` | red, white, rosé, sparkling, orange, dessert, fortified |
| `grape` | `"Cabernet Sauvignon"` | |
| `region` | `"Santa Cruz Mountains"` | |
| `quantity` | `2` | set to `0` (or delete the entry) when it's gone |
| `location` | `"Rack A"` | where it's stored |
| `drinkFrom` / `drinkBy` | `2025` / `2035` | drinking window. `drinkBy` shows as "drink by X" in a wine's details; a wine whose `drinkBy` is this year or next is marked "drink soon" (earlier: "past its window"), and the summary line gets a "N to drink soon" filter. `drinkFrom` isn't shown yet |
| `price` | `54.95` | list price per bottle, a number without `$` or quotes. Shows as "$55" in the wine's details; the last line of the list totals the bottles shown, e.g. "33 bottles at list price ··· $1,687", and says how many have no price |
| `paid` | `32.30` | what you actually paid per bottle (after a club discount, say), optional. Shows as "$38, paid $32" in the wine's details; under the list-price total, a second row adds up what you paid for the bottles shown that have it, e.g. "4 bottles as paid ··· $129" |
| `notes` | `"Gift from Sam"` | |
| `url` | `"https://www.picchetti.com/product?productid=…"` | the wine's page in the winery's shop, or the winery's home page if there isn't one. A url used by one wine shows as "listing"; one shared by several of a producer's wines shows as "site", and wines with no url borrow it |
| `vivino` / `cellartracker` | `"https://www.vivino.com/en/…/w/9142120?year=2022"` | the wine's exact page on that site. Without `vivino` there's no Vivino link (its site search isn't reliable); without `cellartracker` the link is a CellarTracker search |

Every field is optional except `producer`.

## Where it's from

At the foot of the list, a map of Washington, Oregon and California puts a dot on each region your wines come from, sized by bottles; tap a dot or its name to filter the list. The map shows only the states you have bottles from, so it zooms in on California when that's all there is. The page knows the coordinates of the common West Coast regions (`REGION_AT` in `index.html`). A region it doesn't know is listed under the map as "Elsewhere" and still filters; to put it on the map, add it to `REGION_AT` as `"name": [latitude, longitude]`.

## Printing

Tap **Print it** at the foot of the page (or use the browser's Print). You get the list as a wine list on white paper: two columns, one page for the current cellar, with no buttons, chart, links or prices. It prints what's showing, so filter first (tap Reds, or search "picchetti") to print just that part.

## Recently opened and added

When you open a bottle, lower its `quantity` (or delete the entry) and commit. The page reads the history of `wines.json` on GitHub and lists the last few bottles that went down, with the date of the change, under **Recently opened** at the foot of the list. Renaming a wine doesn't count as opening it. Bottles you add work the same way: a new entry, or a `quantity` that goes up, is listed under **Recently added**, so a purchase shows with its date. Nothing to fill in; each section is hidden until there's something to show.

## Checks

- **Every change to `wines.json`** (including edits on github.com) is checked by a GitHub Action: it must be valid JSON, use the fields above, and have sensible values (a real type, numbers without quotes or `$`, full links). A mistake shows as a red ✗ on the commit with the line number, and GitHub emails you. Run it yourself with `node .github/scripts/validate-wines.mjs`.
- **On the 1st of each month** every link is checked. Dead ones are listed in an issue titled "Dead links in wines.json", which closes itself once they're fixed. Shop pages go first, when a vintage sells out; the winery's home page is a good replacement. Some links can't be checked from GitHub (Vivino and CellarTracker block automated visits, and MacRostie's shop pages are built by JavaScript), so they're reported as "couldn't check", never as dead. Vivino and CellarTracker pages rarely disappear; shop pages are what this mostly catches. Run it any time from the repo's Actions tab ("Check wine links" → Run workflow), or with `node .github/scripts/check-links.mjs`.

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

The service worker (`sw.js`) caches the page itself. After changing `index.html`, `sw.js`, the manifest or the icons, bump `VERSION` in `sw.js` so phones pick up the new copy. Editing `wines.json` needs nothing extra.
