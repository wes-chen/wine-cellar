// Checks wines.json: it must parse, and each wine must use known fields with sensible values.
// Run: node .github/scripts/validate-wines.mjs [path]   (exit code 1 on any problem)
// In GitHub Actions, problems are also printed as annotations pointing at the line.
import { readFileSync } from "node:fs";

const file = process.argv[2] || "wines.json";
const text = readFileSync(file, "utf8");
const inCI = !!process.env.GITHUB_ACTIONS;
const problems = [];
const report = (line, msg) => {
  problems.push(`${file}:${line ?? "?"}: ${msg}`);
  if (inCI) console.log(`::error file=${file}${line ? `,line=${line}` : ""}::${msg}`);
};
const lineAt = pos => text.slice(0, pos).split("\n").length;

let data;
try {
  data = JSON.parse(text);
} catch (e) {
  // Node reports "... at position N (line L column C)"; fall back to computing it.
  const m = e.message.match(/line (\d+)/) || e.message.match(/position (\d+)/);
  const line = m ? (/line/.test(m[0]) ? +m[1] : lineAt(+m[1])) : null;
  report(line, `Not valid JSON: ${e.message}. Look for a missing or extra comma, quote or bracket near this line.`);
  finish();
}

if (!Array.isArray(data)) { report(1, "The file must be a list of wines: [ {...}, {...} ]"); finish(); }

// Line where each top-level wine object starts, so problems point at the right entry.
const starts = [];
for (let i = 0, depth = 0, str = false; i < text.length; i++) {
  const c = text[i];
  if (str) { if (c === "\\") i++; else if (c === '"') str = false; continue; }
  if (c === '"') str = true;
  else if (c === "[" || c === "{") { if (depth === 1 && c === "{") starts.push(lineAt(i)); depth++; }
  else if (c === "]" || c === "}") depth--;
}

const TYPES = ["red", "white", "rosé", "rose", "sparkling", "orange", "dessert", "fortified"];
const YEAR = new Date().getFullYear();
const isInt = v => Number.isInteger(v);
// edit distance, for "did you mean" on misspelled field names
const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length]; };
const isYear = (v, max) => isInt(v) && v >= 1900 && v <= max;
const isText = v => typeof v === "string" && v.trim() !== "";
const isUrl = v => typeof v === "string" && /^https?:\/\/\S+$/.test(v);
// field -> [check, what it should be]
const FIELDS = {
  producer: [isText, "the winery's name (required)"],
  name: [isText, "text"],
  vintage: [v => isYear(v, YEAR + 1), `a year like 2021 without quotes (leave it out for NV)`],
  type: [v => typeof v === "string" && TYPES.includes(v.toLowerCase()), `one of: ${TYPES.filter(t => t !== "rose").join(", ")}`],
  grape: [isText, "text"],
  region: [isText, "text"],
  quantity: [v => isInt(v) && v >= 0, "a whole number, 0 or more"],
  location: [isText, "text"],
  drinkFrom: [v => isYear(v, 2200), "a year like 2026 without quotes"],
  drinkBy: [v => isYear(v, 2200), "a year like 2032 without quotes"],
  price: [v => typeof v === "number" && v >= 0, "a number without $ or quotes, like 54.95"],
  paid: [v => typeof v === "number" && v >= 0, "a number without $ or quotes, like 32.30"],
  notes: [isText, "text"],
  url: [isUrl, "a full link starting with https://"],
  vivino: [isUrl, "a full link starting with https://"],
  cellartracker: [isUrl, "a full link starting with https://"],
};

data.forEach((w, i) => {
  const line = starts[i];
  const who = w && typeof w === "object" ? `${w.producer ?? "?"} ${w.name ?? ""} ${w.vintage ?? ""}`.replace(/\s+/g, " ").trim() : `entry ${i + 1}`;
  if (!w || typeof w !== "object" || Array.isArray(w)) return report(line, `Entry ${i + 1} must be an object in { }`);
  if (!("producer" in w)) report(line, `${who}: missing "producer"`);
  for (const [k, v] of Object.entries(w)) {
    const rule = FIELDS[k];
    if (!rule) {
      const near = Object.keys(FIELDS).map(f => [f, dist(f.toLowerCase(), k.toLowerCase())]).sort((x, y) => x[1] - y[1]).find(([, d]) => d <= 2)?.[0];
      report(line, `${who}: unknown field "${k}"${near ? ` (did you mean "${near}"?)` : ""}. Fields are listed in README.md.`);
    } else if (v !== null && !rule[0](v)) {
      report(line, `${who}: "${k}" is ${JSON.stringify(v)}, expected ${rule[1]}`);
    }
  }
  if (isInt(w.drinkFrom) && isInt(w.drinkBy) && w.drinkFrom > w.drinkBy) report(line, `${who}: drinkFrom is after drinkBy`);
});

finish();

function finish() {
  if (problems.length) {
    console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"} in ${file}:\n` + problems.map(p => "  " + p).join("\n"));
    process.exit(1);
  }
  console.log(`${file} looks good: ${data.length} wines, ${data.reduce((n, w) => n + (w.quantity ?? 1), 0)} bottles.`);
  process.exit(0);
}
