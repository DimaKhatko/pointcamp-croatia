import { defineConfig } from "@lovable.dev/vite-tanstack-config";
const ZINE = Boolean(process.env.ZINE_PREVIEW);

export default defineConfig({
  nitro: false,
  tanstackStart: {
    server: { entry: "server" },
    // Static prerender instead of the SPA shell: "/" is written with its full
    // content, so the hero text is in the HTML before any JS runs (that is what
    // LCP waits for). Unknown paths get the static public/404.html from Firebase
    // (no catch-all rewrite: the "/" HTML must only hydrate on "/").
    spa: { enabled: false },
    prerender: { enabled: true, crawlLinks: false },
    // Summer Zine redesign (src/routes/zine.tsx, work in progress): the route exists
    // only in a preview build or dev run started with ZINE_PREVIEW=1. Without it the
    // route file is ignored, so a normal build is byte-for-byte the old "/" page plus
    // a slightly larger CSS file, and /zine does not exist on the live site.
    pages: [{ path: "/" }, ...(ZINE ? [{ path: "/zine" }] : [])],
    router: ZINE ? {} : { routeFileIgnorePattern: "^zine\\.tsx$" },
  },
});
