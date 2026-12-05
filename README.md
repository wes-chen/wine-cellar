# Wine Cellar

A tiny GitHub Pages site listing the wines I currently have.

## Updating

Edit `wines.json` and push (or edit it right on github.com). Each wine is one object:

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
| `drinkFrom` / `drinkBy` | `2025` / `2035` | drinking window, drives the "ready" badge |
| `price` | `65` | per bottle |
| `notes` | `"Gift from Sam"` | |

Every field is optional except `producer`.

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
