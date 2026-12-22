// Tells Bing (and the other IndexNow engines) that the site has just been updated.
// Runs after a live deploy only. Never fails a deploy: every problem is just printed.
// The key is public by design: it has to be readable at https://<host>/<key>.txt.
// Usage: node scripts/indexnow.mjs <build dir with sitemap.xml> [--dry-run]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const KEY = "e8e4e00a829a25ba042a65bf0c461291";
const [dir = "dist/client", flag] = process.argv.slice(2);

async function main() {
  const file = join(dir, "sitemap.xml");
  if (!existsSync(file)) return console.log(`IndexNow: skipped, no ${file}`);
  const urls = [...readFileSync(file, "utf8").matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  if (!urls.length) return console.log("IndexNow: skipped, the sitemap is empty (noindex build)");
  const { host, origin } = new URL(urls[0]);
  const body = { host, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList: urls };
  if (flag === "--dry-run") return console.log(JSON.stringify(body));
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  console.log(`IndexNow: ${host}, ${urls.length} URL(s), HTTP ${res.status}`);
}

main().catch((error) => console.log(`IndexNow: failed, the deploy is not affected (${error.message})`));
