import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import logo from "@/assets/logo-pointcamp.svg";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { HERO_DATES, PRICE_FACT, QUICK_FACTS } from "@/components/landing/data";
import { formatPrice } from "@/lib/pricing";
import { usePriceState } from "@/lib/usePriceState";
import { cn } from "@/lib/utils";
import { HERO_REEL } from "./media";
import { useLightbox } from "./Lightbox";
import { H2, Polaroid, Stamp, Wrap, ZLink } from "./ui";

const NAV = [
  { label: "Програма", href: "#program" },
  { label: "Розклад", href: "#day" },
  { label: "Резорт", href: "#resort" },
  { label: "Відгуки", href: "#reviews" },
  { label: "Дати", href: "#dates" },
  { label: "FAQ", href: "#faq" },
];

/** Sticky header. No links to other programs here (paid traffic stays on the page). */
export function ZHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-zink bg-zpaper/95 backdrop-blur-sm">
      <Wrap className="flex h-16 items-center justify-between gap-4">
        <a href="#top" className="-ml-2 shrink-0" aria-label="PointCamp, на початок сторінки">
          <img src={logo} alt="PointCamp" width={576} height={251} className="h-[3.25rem] w-auto" />
        </a>
        <nav aria-label="Розділи сторінки" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="text-sm font-bold text-zink underline-offset-4 hover:underline"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ZLink href="#dates" tone="sun" className="min-h-10 px-5 text-sm">
            Забронювати
          </ZLink>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="z-menu"
            aria-label={open ? "Закрити меню" : "Відкрити меню"}
            className="z-press-sm grid h-10 w-10 place-items-center rounded-full bg-zsurface lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Wrap>
      <nav
        id="z-menu"
        aria-label="Розділи сторінки"
        hidden={!open}
        className="border-t-[1.5px] border-zink bg-zsurface lg:hidden"
      >
        <Wrap className="grid grid-cols-2 gap-x-4 py-2">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center text-base font-bold text-zink"
            >
              {n.label}
            </a>
          ))}
        </Wrap>
      </nav>
    </header>
  );
}

export function ZHero() {
  // The price chip is drawn after mount; until then the build-day tier holds its place.
  const { state, ready } = usePriceState();
  const open = useLightbox();
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="overflow-hidden pb-12 pt-8 md:pb-20 md:pt-14"
    >
      <Wrap className="grid gap-y-7 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
        <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
          <div className="flex flex-wrap items-center gap-2.5">
            <Stamp tone="mint">Літо 2027 · Pakoštane, Хорватія</Stamp>
            <span className="rounded-[5px] border-[1.5px] border-zink bg-zsun px-2.5 py-1 text-[11px] font-bold leading-none tracking-[0.06em] tabular-nums text-zink">
              {HERO_DATES}
            </span>
          </div>
          <h1
            id="hero-heading"
            className="mt-5 text-balance text-[2.375rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-zink sm:text-5xl md:text-[3.75rem]"
          >
            Десять днів, які ваша дитина пам'ятатиме <span className="z-mark-sun">все життя</span>
          </h1>
        </div>
        {/* Text and buttons come before the collage: on phones the booking button must be visible
            without scrolling. From lg the grid puts the collage on the right. */}
        <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
          <p className="max-w-[34rem] lg:mt-5 text-[1.0625rem] leading-relaxed text-zmuted md:text-lg">
            Адріатичне море, сосновий ліс і команда, що стає сім'єю. Англомовний кемп у Хорватії для
            дітей 8–17 — без скролінгу, з живою англійською щодня.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ZLink href="#dates">Забронювати</ZLink>
            <ZLink href="#program" tone="outline">
              Дивитися програму <ArrowRight className="h-4 w-4" aria-hidden />
            </ZLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2">
            {QUICK_FACTS.map((fact) =>
              fact === PRICE_FACT ? (
                <li
                  key="price"
                  aria-hidden={!ready}
                  className="z-card-sm rounded-md bg-zsun px-2.5 py-1.5 text-[13px] font-bold tabular-nums leading-none text-zink"
                >
                  <span
                    className={ready ? undefined : "animate-pulse select-none text-transparent"}
                  >
                    {formatPrice(state.price)}
                  </span>
                </li>
              ) : (
                <li
                  key={fact as string}
                  className="z-card-sm rounded-md bg-zsurface px-2.5 py-1.5 text-[13px] font-bold tabular-nums leading-none text-zink"
                >
                  {fact as string}
                </li>
              ),
            )}
          </ul>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div className="relative mx-auto h-[336px] w-full max-w-[390px] sm:h-[430px] sm:max-w-[480px] md:h-[500px] md:max-w-[560px]">
            <figure
              className="z-polaroid absolute left-0 top-5 w-[62%] p-2 md:p-2.5"
              style={{ ["--tilt" as string]: "-2.5deg" }}
            >
              <span aria-hidden className="z-tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
              <ResponsiveImage
                image="hero-crew"
                alt="Діти й вожаті табору разом"
                sizes="(min-width: 768px) 340px, 62vw"
                priority
                className="block aspect-square w-full bg-zglow object-cover"
              />
              <figcaption className="px-1 pb-1 pt-2 font-hand text-[1.1rem] leading-tight text-zink md:text-2xl">
                The squad
              </figcaption>
            </figure>
            <Polaroid
              item={{ ...HERO_REEL, caption: "Point Camp · Croatia" }}
              tilt={2}
              tape="sun"
              ratio="9 / 16"
              eager
              sizes="(min-width: 768px) 190px, 34vw"
              onOpen={() => open([HERO_REEL], 0, "hero")}
              className="absolute right-0 top-0 z-10 w-[34%]"
              captionClass="whitespace-nowrap text-[0.9rem] sm:text-[1.1rem] md:text-[1.25rem]"
            />
            <figure
              className="z-polaroid absolute bottom-0 left-[25%] z-20 w-[40%] p-2 md:p-2.5"
              style={{ ["--tilt" as string]: "3deg" }}
            >
              <ResponsiveImage
                image="hero-duck"
                alt="Дівчинка в касці з гумовою качкою у мотузковому парку"
                sizes="(min-width: 768px) 230px, 40vw"
                className="block aspect-square w-full bg-zglow object-cover"
              />
              <figcaption className="px-1 pb-1 pt-2 whitespace-nowrap font-hand text-[0.95rem] leading-tight text-zink sm:text-[1.15rem] md:text-[1.4rem]">
                Helmet on. Duck on.
              </figcaption>
            </figure>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

export function ZQuiet() {
  return (
    <section aria-labelledby="quiet-heading" className="pb-14 md:pb-24">
      <Wrap>
        <div className="z-card relative grid gap-7 rounded-[1.25rem] bg-zsurface p-5 md:p-10 lg:grid-cols-12 lg:items-center lg:gap-10">
          <span
            aria-hidden
            className="z-tape z-tape-sun -top-3 left-1/2 -translate-x-1/2 rotate-2"
          />
          <div className="lg:col-span-7">
            <Stamp>Quietcation</Stamp>
            <H2 id="quiet-heading">
              Літо без скролінгу. <span className="z-mark-mint">Справжні друзі.</span> Море.
            </H2>
            <p className="mt-5 text-base leading-relaxed text-zmuted md:text-[1.0625rem]">
              Уявіть: дитина так захоплена, що майже не пише — бо зайнята морем, зйомками фільму,
              іграми й новими друзями. А ви спокійні: дні такі насичені, що на скролінг просто не
              лишається часу.
            </p>
            <p className="mt-3 text-base leading-relaxed text-zmuted md:text-[1.0625rem]">
              Таким і має бути справжній кемп: не просто відпочинок біля моря, а оригінальний табір,
              звідки діти повертаються щасливими й трохи дорослішими.
            </p>
          </div>
          <div className="lg:col-span-5">
            <blockquote className="z-card -rotate-1 rounded-2xl bg-zpurple px-6 py-8 text-center md:py-10">
              <p className="text-balance text-[1.625rem] font-extrabold leading-tight tracking-[-0.02em] text-zsun md:text-[2rem]">
                «Діти щасливі, батьки спокійні.»
              </p>
            </blockquote>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/**
 * Floating mobile dock: dates, current price and the booking button. Hidden while
 * the first screen or the application form is in view.
 */
export function ZDock() {
  const { state, ready } = usePriceState();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let past = false;
    let formInView = false;
    const update = () => setShow(past && !formInView);
    const onScroll = () => {
      past = window.scrollY > window.innerHeight * 0.85;
      update();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const form = document.getElementById("apply");
    const io = new IntersectionObserver(([e]) => {
      formInView = e.isIntersecting;
      update();
    });
    if (form) io.observe(form);
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-all duration-300 md:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
      aria-hidden={!show}
    >
      <div className="z-card flex items-center justify-between gap-3 rounded-full bg-zsurface py-1.5 pl-5 pr-1.5">
        <p className="min-w-0 leading-tight">
          <span className="block text-[11px] font-bold tabular-nums text-zmuted">{HERO_DATES}</span>
          <span
            className={cn(
              "block text-[1.0625rem] font-extrabold tabular-nums text-zink",
              !ready && "animate-pulse select-none text-transparent",
            )}
          >
            {formatPrice(state.price)}
          </span>
        </p>
        <a
          href="#price"
          tabIndex={show ? 0 : -1}
          className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-zpurple px-5 text-[15px] font-bold text-zglow"
        >
          Забронювати <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}
