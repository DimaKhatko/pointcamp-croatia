/**
 * Ported 13.12.2026 from pointcamp-family (same script on every PointCamp landing).
 *
 * Smooth in-page scrolling for every anchor link (Dima, 06.12 and 12.12.2026: every button
 * scrolls smoothly, never jumps).
 *
 * SMOOTH_ANCHORS is an inline <head> script (src/routes/__root.tsx), so it works from the
 * first paint, before the deferred client JS has hydrated. It does not rely on the native
 * `scroll-behavior` / `scrollIntoView({behavior: "smooth"})`: the global CSS rule made the
 * Instagram in-app browser jump on load (winter), and native smooth scrolling is near
 * instant over long distances in Chrome and varies in in-app browsers. Instead it animates
 * `window.scrollTo` frame by frame:
 *   - easeInOutCubic, 450–1100 ms depending on distance;
 *   - the destination is re-measured every frame (late images or lazy chunks can shift it)
 *     and honours `scroll-padding-top` on <html> and the target's own `scroll-margin-top`
 *     (Tailwind `scroll-mt-*`), so the section lands under the sticky header;
 *   - a wheel, touch or key press by the visitor stops it;
 *   - `prefers-reduced-motion: reduce` → instant;
 *   - at the end the hash goes into the URL and focus moves to the section (no scroll).
 * It also turns off scroll restoration: a page opened without a hash starts at the top.
 * Links whose click was already handled (defaultPrevented, e.g. the mobile menu, which
 * first closes its sheet) are left alone; they call scrollToHash() themselves.
 */
export const SMOOTH_ANCHORS =
  "(function(w,d){var h=w.history;" +
  "if('scrollRestoration' in h)h.scrollRestoration='manual';" +
  "if(!w.location.hash)w.scrollTo(0,0);" +
  "var raf=0;function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}" +
  "['wheel','touchstart','keydown'].forEach(function(t){w.addEventListener(t,stop,{passive:true})});" +
  "function pad(){return parseFloat(getComputedStyle(d.documentElement).scrollPaddingTop)||0}" +
  "function dest(el){if(!el)return 0;var m=d.documentElement.scrollHeight-w.innerHeight;" +
  "var sm=parseFloat(getComputedStyle(el).scrollMarginTop)||0;" +
  "return Math.max(0,Math.min(m,el.getBoundingClientRect().top+w.pageYOffset-pad()-sm))}" +
  "function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}" +
  "function go(hash){var top=hash==='#top',el=null;" +
  "if(!top){try{el=d.querySelector(hash)}catch(e){}if(!el)return false}" +
  "stop();var s=w.pageYOffset,dist=Math.abs(dest(el)-s);" +
  "var rm=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;" +
  "function done(){try{h.pushState(null,'',hash)}catch(e){}" +
  "if(el){if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}" +
  "if(rm||dist<2){w.scrollTo(0,dest(el));done();return true}" +
  "var dur=Math.min(1100,Math.max(450,350+dist*.06)),t0=null;" +
  "function step(now){if(t0===null)t0=now;var p=Math.min(1,(now-t0)/dur);" +
  "w.scrollTo(0,s+(dest(el)-s)*ease(p));if(p<1)raf=requestAnimationFrame(step);else{raf=0;done()}}" +
  "raf=requestAnimationFrame(step);return true}" +
  "w.__pcfScroll=go;" +
  "d.addEventListener('click',function(e){" +
  "if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;" +
  "var a=e.target&&e.target.closest&&e.target.closest('a[href^=\"#\"]');if(!a)return;" +
  "var hash=a.getAttribute('href');if(!hash||hash==='#')return;" +
  "if(go(hash))e.preventDefault()})})(window,document);";

declare global {
  interface Window {
    __pcfScroll?: (hash: string) => boolean;
  }
}

/** Smoothly scrolls to `#id` (or `#top`) through the inline SMOOTH_ANCHORS script. */
export function scrollToHash(hash: string) {
  if (window.__pcfScroll?.(hash)) return;
  // Fallback if the inline script is missing: plain jump.
  const el = hash === "#top" ? null : document.querySelector<HTMLElement>(hash);
  window.scrollTo(0, el ? el.getBoundingClientRect().top + window.scrollY : 0);
}
