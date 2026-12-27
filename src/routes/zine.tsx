import { lazy, Suspense, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LightboxProvider } from "@/components/zine/Lightbox";
import { ZDock, ZHeader, ZHero, ZQuiet } from "@/components/zine/top";

/**
 * Summer Zine redesign of the Croatia landing (kit of 27.12.2026), work in progress.
 *
 * This route is NOT part of the production build: vite.config.ts ignores this file
 * unless ZINE_PREVIEW=1 is set, so /zine does not exist on the live site. It is
 * noindex and absent from the sitemap.
 *   Preview:  ZINE_PREVIEW=1 bun run dev   (then open /zine)
 *   Static:   ZINE_PREVIEW=1 bun run build When Dima approves the
 * redesign, the page moves to "/" (with the head and JSON-LD of src/routes/index.tsx)
 * and the old sections in src/components/landing/ are removed.
 */
const mid = () => import("@/components/zine/mid");
const low = () => import("@/components/zine/low");
const bottom = () => import("@/components/zine/bottom");
const ZMoments = lazy(() => mid().then((m) => ({ default: m.ZMoments })));
const ZWhy = lazy(() => mid().then((m) => ({ default: m.ZWhy })));
const ZAge = lazy(() => mid().then((m) => ({ default: m.ZAge })));
const ZProgram = lazy(() => mid().then((m) => ({ default: m.ZProgram })));
const ZDay = lazy(() => mid().then((m) => ({ default: m.ZDay })));
const ZResort = lazy(() => low().then((m) => ({ default: m.ZResort })));
const ZSafety = lazy(() => low().then((m) => ({ default: m.ZSafety })));
const ZReviews = lazy(() => low().then((m) => ({ default: m.ZReviews })));
const ZPass = lazy(() => low().then((m) => ({ default: m.ZPass })));
const ZFaq = lazy(() => low().then((m) => ({ default: m.ZFaq })));
const ZForm = lazy(() => bottom().then((m) => ({ default: m.ZForm })));
const ZFooter = lazy(() => bottom().then((m) => ({ default: m.ZFooter })));

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

// Without ZINE_PREVIEW the generated route tree has no "/zine" entry to type against (the
// generator needs a plain string literal here, so no cast).
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export const Route = createFileRoute("/zine")({
  head: () => ({
    meta: [
      { title: "Summer Zine: чернетка редизайну | Point Camp" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ZinePage,
});

function ZinePage() {
  return (
    <div className="zine min-h-screen font-sans">
      <LightboxProvider>
        <ZHeader />
        <main>
          <ZHero />
          <ZQuiet />
          <Lazy>
            <ZMoments />
          </Lazy>
          <Lazy>
            <ZWhy />
          </Lazy>
          <Lazy>
            <ZAge />
          </Lazy>
          <Lazy>
            <ZProgram />
          </Lazy>
          <Lazy>
            <ZDay />
          </Lazy>
          <Lazy>
            <ZResort />
          </Lazy>
          <Lazy>
            <ZSafety />
          </Lazy>
          <Lazy>
            <ZReviews />
          </Lazy>
          <Lazy>
            <ZPass />
          </Lazy>
          <Lazy>
            <ZFaq />
          </Lazy>
          <Lazy>
            <ZForm />
          </Lazy>
        </main>
        <Lazy>
          <ZFooter />
        </Lazy>
        <ZDock />
      </LightboxProvider>
    </div>
  );
}
