// Sets <lastmod> in the BUILT sitemap (dist/client/sitemap.xml) to the build date written by
// scripts/write-build-date.mjs, so the tracked public/sitemap.xml is never modified by a
// build. Runs after `vite build` (see package.json).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const generated = new URL("../src/lib/buildDate.generated.ts", import.meta.url);
const built = new URL("../dist/client/sitemap.xml", import.meta.url);
if (!existsSync(built)) throw new Error("dist/client/sitemap.xml not found: run vite build first");

const date = readFileSync(generated, "utf8").match(/BUILD_DATE = "(\d{4}-\d{2}-\d{2})"/)?.[1];
if (!date) throw new Error("BUILD_DATE not found in src/lib/buildDate.generated.ts");

const xml = readFileSync(built, "utf8");
if (!/<lastmod>[^<]*<\/lastmod>/.test(xml)) throw new Error("sitemap.xml has no <lastmod>");
writeFileSync(built, xml.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${date}</lastmod>`));
console.log(`sitemap lastmod: ${date}`);
