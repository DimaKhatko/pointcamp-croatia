// Regenerates landing-copy-export.md: every user-visible text of the landing, per
// section, read from the prerendered page (dist/client/index.html), so it always
// matches what is actually shipped. Not part of the build. Usage:
//   bun run build && node scripts/export-copy.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const htmlPath = new URL("dist/client/index.html", root);
if (!existsSync(htmlPath)) throw new Error("dist/client/index.html not found: run `bun run build` first");
const html = readFileSync(htmlPath, "utf8");

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
const clean = (s) => decode(s).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? decode(m[1]) : null;
};

// ---- head: title, meta, JSON-LD summary -------------------------------------------
const head = html.slice(0, html.indexOf("<body"));
const meta = (key, value) => {
  const tags = head.match(/<meta [^>]*>/g) ?? [];
  const tag = tags.find((t) => attr(t, key) === value);
  return tag ? attr(tag, "content") : null;
};
const title = clean((head.match(/<title>(.*?)<\/title>/s) ?? [])[1] ?? "");
const canonical = (head.match(/<link rel="canonical"[^>]*>/) ?? [""])[0];
const graphs = [...head.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) =>
  JSON.parse(decode(m[1])),
);
const nodes = graphs.flatMap((g) => g["@graph"] ?? [g]);
const event = nodes.find((n) => n["@type"] === "Event");
const faq = nodes.find((n) => n["@type"] === "FAQPage");

const out = [];
out.push(
  "# PointCamp Croatia — Landing copy export",
  "",
  "All user-visible Ukrainian text of the landing, in page order, read from the prerendered",
  "HTML (`dist/client/index.html`). **Generated file: do not edit by hand.** Regenerate with",
  "`bun run build && node scripts/export-copy.mjs`.",
  "",
  "Each section lists its text lines (repeated long lines, e.g. the desktop and mobile variants of",
  "one block, appear once), image alt texts marked _(alt)_, and links.",
  "",
  "---",
  "",
  "## Page meta / SEO",
  `- **Title:** ${title}`,
  `- **Meta description:** ${meta("name", "description")}`,
  `- **og:title:** ${meta("property", "og:title")}`,
  `- **og:description:** ${meta("property", "og:description")}`,
  `- **og:image:** ${meta("property", "og:image")} (${meta("property", "og:image:width")}×${meta("property", "og:image:height")})`,
  `- **og:image alt:** ${meta("property", "og:image:alt")}`,
  `- **og:site_name / locale:** ${meta("property", "og:site_name")} / ${meta("property", "og:locale")}`,
  `- **Canonical:** ${attr(canonical, "href")}`,
);
if (event) {
  out.push(
    `- **JSON-LD Event:** ${event.name}; ${event.startDate} – ${event.endDate}; ${event.location?.name}; capacity ${event.maximumAttendeeCapacity}; age ${event.typicalAgeRange}; offer ${event.offers?.price} ${event.offers?.priceCurrency}; performer ${event.performer?.name ?? "—"}`,
  );
}
if (faq) out.push(`- **JSON-LD FAQPage:** ${faq.mainEntity.length} questions`);
out.push("", "---", "");

// ---- body: header, sections, footer ------------------------------------------------
const body = html.slice(html.indexOf("<body"));
const segments = [];
const grab = (re, kind) => {
  for (const m of body.matchAll(re)) segments.push({ at: m.index, kind, html: m[0] });
};
grab(/<header[\s\S]*?<\/header>/g, "header");
grab(/<section\b(?![^>]*aria-label="Notifications)[\s\S]*?<\/section>/g, "section");
grab(/<footer[\s\S]*?<\/footer>/g, "footer");
segments.sort((a, b) => a.at - b.at);

const BLOCK = /<\/?(?:p|div|h[1-6]|li|ul|ol|section|article|header|footer|nav|figure|figcaption|blockquote|dt|dd|dl|button|label|br|hr|form|details|summary|td|tr|th|a)\b[^>]*>/gi;

function lines(segment) {
  let s = segment
    .replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  // image alts first (img is void), then block tags -> newlines, remaining inline tags dropped
  const alts = [...s.matchAll(/<img\b[^>]*>/g)].map((m) => attr(m[0], "alt")).filter(Boolean);
  const links = [...s.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .map((m) => [clean(m[2].replace(/<[^>]+>/g, " ")), attr(`<a${m[1]}>`, "href")])
    .filter(([t, h]) => t && h);
  s = s.replace(BLOCK, "\n").replace(/<[^>]+>/g, "");
  const seen = new Set();
  const text = [];
  for (const raw of s.split("\n")) {
    const t = clean(raw);
    // Long lines repeat when a block has desktop and mobile variants: keep the first one.
    // Short lines (prices, ages, labels) are kept as they come.
    if (t && !(t.length > 25 && seen.has(t))) {
      seen.add(t);
      text.push(t);
    }
  }
  return { text, alts: [...new Set(alts)], links };
}

for (const seg of segments) {
  const open = seg.html.match(/^<[^>]+>/)[0];
  const id = attr(open, "id");
  const { text, alts, links } = lines(seg.html);
  const h = seg.html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/);
  const name =
    seg.kind === "header" ? "Header / Navigation" : seg.kind === "footer" ? "Footer" : h ? clean(h[1].replace(/<[^>]+>/g, "")) : id ?? "Section";
  out.push(`## ${name}${id ? ` (\`#${id}\`)` : ""}`);
  for (const t of text) out.push(`- ${t}`);
  for (const a of alts) out.push(`- _(alt)_ ${a}`);
  const seenLinks = new Set();
  for (const [t, href] of links) {
    const key = `${t}|${href}`;
    if (seenLinks.has(key)) continue;
    seenLinks.add(key);
    out.push(`- _(link)_ ${t} → ${href}`);
  }
  out.push("", "---", "");
}

writeFileSync(new URL("landing-copy-export.md", root), out.join("\n"));
console.log(`landing-copy-export.md: ${segments.length} blocks, ${out.length} lines`);
