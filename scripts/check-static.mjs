// Checks the built page before a live deploy (see .github/workflows/deploy-live.yml).
// Run after `bun run build`. Exits with 1 and a list of problems when something is off.
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

const html = read("dist/client/index.html");
const ladder = [
  ...read("src/lib/pricing.ts").matchAll(
    /\{ start: (?:null|"[\d-]+"), end: (null|"[\d-]+"), price: (\d+) \}/g,
  ),
].map(([, end, price]) => ({ end: end.replaceAll('"', ""), price }));

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Kyiv",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const expected = ladder.find((tier) => tier.end === "null" || today <= tier.end)?.price;
const visible = expected?.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
const jsonLd = html.match(/"@type":"Offer","price":"(\d+)"/)?.[1];

const checks = {
  "price ladder read from src/lib/pricing.ts": ladder.length > 0 && Boolean(expected),
  [`JSON-LD price is ${expected} (got ${jsonLd})`]: jsonLd === expected,
  [`price ${expected} is in the page`]: html.includes(`>${visible}\u00a0€<`),
  "lead form is in the HTML": html.includes('id="phone"'),
  "GTM container": html.includes("GTM-PGJNFD95"),
  "Bing verification meta": html.includes("BF4250F50D78E77F8D1A4C8F71BA2B54"),
  "FAQ markup": html.includes('"@type":"FAQPage"'),
  "no redesign preview route": !existsSync(new URL("dist/client/zine", root)),
};

const failed = Object.entries(checks).filter(([, ok]) => !ok);
for (const [name, ok] of Object.entries(checks)) console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
if (failed.length > 0) process.exit(1);
console.log(`static page is ready, Kyiv date ${today}, price ${expected}`);
