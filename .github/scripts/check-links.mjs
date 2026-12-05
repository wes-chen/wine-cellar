// Checks every link in wines.json (url, vivino, cellartracker) and reports the dead ones.
// Run: node .github/scripts/check-links.mjs [path]
// Writes a Markdown report to $REPORT (default: link-report.md) and exits 1 if any link is dead.
//
// "Dead" means the site says so: 404/410, a redirect loop, or a wine's own shop page that no
// longer mentions the wine (some shops answer 200 with a generic page when a product is gone;
// this is only trusted on sites whose other shop pages do name their wine).
// Sites that block automated checks (403, 429, Cloudflare challenges, timeouts) are counted
// as "couldn't check", never as dead.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] || "wines.json";
const wines = JSON.parse(readFileSync(file, "utf8")).filter(w => w && w.producer);
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/&(?:#0*39|apos|rsquo);/g, "'").replace(/&amp;/g, "&").replace(/&eacute;/g, "e").replace(/[^a-z0-9]+/g, " ").trim();

// One check per distinct URL; remember which wines use it.
const uses = new Map();
for (const w of wines) for (const field of ["url", "vivino", "cellartracker"]) {
  const u = w[field]; if (!u) continue;
  if (!uses.has(u)) uses.set(u, { field, wines: [] });
  uses.get(u).wines.push(w);
}
// A url used by a single wine is that wine's own listing; check the page still mentions it.
const isListing = (u, info) => info.field === "url" && info.wines.length === 1 && !u.includes("#!");

async function check(u, info) {
  const ctl = AbortSignal.timeout(25000);
  let res, body = "";
  try {
    res = await fetch(u, { headers: { "user-agent": UA, accept: "text/html" }, redirect: "follow", signal: ctl });
    body = await res.text();
  } catch (e) {
    const why = e.cause?.code || e.name;
    if (/redirect/i.test(e.message) || /redirect/i.test(String(e.cause?.message))) return ["dead", "redirect loop"];
    if (why === "ENOTFOUND") return ["dead", "domain doesn't exist"];
    return ["unknown", why];
  }
  if (res.status === 404 || res.status === 410) return ["dead", `HTTP ${res.status}`];
  if (res.status >= 400 || res.status === 202) return ["unknown", `HTTP ${res.status}`];
  if (/<title>[^<]*(not found|404)/i.test(body)) return ["dead", "page says not found"];
  if (isListing(u, info)) {
    const w = info.wines[0];
    const name = norm(w.name || w.grape || "");
    if (name && !norm(body).includes(name)) return ["noname", `page no longer mentions "${w.name}"`];
    if (name) return ["named", `HTTP ${res.status}`];
  }
  return ["ok", `HTTP ${res.status}`];
}

const results = [];
const queue = [...uses];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) { const [u, info] = queue.shift(); results.push({ u, info, r: await check(u, info) }); }
}));

// Some shops build product pages with JavaScript, so the HTML never names the wine, gone or not.
// Trust a missing name only on sites where another shop page does show its wine's name.
const host = u => new URL(u).host;
const namedHosts = new Set(results.filter(x => x.r[0] === "named").map(x => host(x.u)));
for (const x of results) {
  if (x.r[0] === "named") x.r = ["ok", x.r[1]];
  else if (x.r[0] === "noname") x.r = namedHosts.has(host(x.u)) ? ["dead", x.r[1]] : ["unknown", "shop page is built by JavaScript"];
}
const dead = results.filter(x => x.r[0] === "dead"), unknown = results.filter(x => x.r[0] === "unknown");
const label = w => `${w.producer} ${w.name || ""} ${w.vintage || "NV"}`.replace(/\s+/g, " ");
let md = `Checked ${results.length} links in \`wines.json\`: ${results.length - dead.length - unknown.length} fine, ${dead.length} dead, ${unknown.length} couldn't be checked automatically.\n`;
if (dead.length) {
  md += `\n### Dead links\n\nReplace these in \`wines.json\` (for a shop page, the winery's home page is a good fallback), or remove the field.\n\n`;
  md += dead.map(({ u, info, r }) => `- **${info.wines.map(label).join(", ")}**: \`${info.field}\`: ${u} (${r[1]})`).join("\n") + "\n";
}
if (unknown.length) md += `\n<details><summary>Couldn't check</summary>\n\n${unknown.map(({ u, r }) => `- ${u} (${r[1]})`).join("\n")}\n\n</details>\n`;

writeFileSync(process.env.REPORT || "link-report.md", md);
console.log(md);
process.exit(dead.length ? 1 : 0);
