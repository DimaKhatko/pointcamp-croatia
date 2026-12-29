import { useState } from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { DISCOUNTS, FAQS, INCLUDED, NOT_INCLUDED } from "@/components/landing/data";
import { formatPrice, formatUkDate, type PriceState } from "@/lib/pricing";
import { usePriceState } from "@/lib/usePriceState";
import { cn } from "@/lib/utils";
import { RESORT, RESORT_ZONES, SAFETY_PHOTO } from "./media";
import { useLightbox } from "./Lightbox";
import { H2, Pill, Polaroid, Stamp, Wrap, ZLink } from "./ui";

/* --------------------------------------------------------------------- Resort */

const BUNGALOW = [
  "Еко-бунгало Comfort із натуральних матеріалів у сосновому лісі, за кілька кроків від моря",
  "2–5 осіб в одному бунгало",
  "Ліжка з постільною білизною, місце для речей, москітна сітка",
  "Світло, USB-зарядка, Wi-Fi",
  "Душ і туалети — у сучасних санітарних блоках поруч",
];

/** New block of the redesign: the same facts as in the FAQ, moved next to the resort photos. */
const HONEST = [
  {
    label: "Санітарні блоки",
    text: "У бунгало немає санвузла всередині: душові й туалети — в окремих сучасних санітарних блоках поруч.",
  },
  {
    label: "Дорога до Хорватії",
    text: "Добирання не входить у вартість. Маршрут з України — через Польщу й переліт, плануємо його з кожною сім'єю окремо. Можна привезти дитину самостійно: зустрінемо в аеропорту Задара або Спліта, трансфер до табору — за додаткову плату.",
  },
  {
    label: "Документи та зв'язок",
    text: "Закордонний паспорт і нотаріальна згода батьків на виїзд із супроводом, якщо дитині не виповнилося повних 16 років. Телефони не забираємо: найкращий час почути одне одного — раз на день, увечері. Для батьків є Telegram-канал із фотозвітами.",
  },
];

export function ZResort() {
  const [zone, setZone] = useState<string>("all");
  const open = useLightbox();
  const items = RESORT.filter((r) => zone === "all" || r.cat === zone);
  return (
    <section id="resort" aria-labelledby="resort-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap>
        <Stamp tone="mint">Pine Beach Resort</Stamp>
        <H2 id="resort-heading">Сосни. Море. Тиша. Дім на десять днів.</H2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-zmuted">
          Живемо в курорті Pine Beach — просто на березі Адріатики, у Pakoštane. Повертаємось сюди
          не перший рік — бо тут справді комфортно.
        </p>
        <div
          className="z-noscroll -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Зона резорту"
        >
          {RESORT_ZONES.map((z) => (
            <Pill key={z.id} tone="mint" active={zone === z.id} onClick={() => setZone(z.id)}>
              {z.label}
            </Pill>
          ))}
        </div>
        <div className="z-noscroll -mx-4 mt-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 pt-3 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
          {items.map((r, k) => (
            <Polaroid
              key={r.id}
              item={r}
              tilt={k % 2 ? 1.2 : -1.2}
              tape={k === 0 ? "mint" : undefined}
              ratio="4 / 3"
              sizes="(min-width: 768px) 270px, 72vw"
              onOpen={() => open(items, k, "resort")}
              className="w-[72%] shrink-0 snap-center md:w-full"
            />
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:items-start">
          <div className="z-card rounded-[1.25rem] bg-zsurface p-5 md:p-7">
            <h3 className="text-xl font-extrabold text-zink">Затишні бунгало</h3>
            <ul className="mt-4 space-y-2.5">
              {BUNGALOW.map((b) => (
                <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-zink">
                  <span
                    aria-hidden
                    className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-zpurple"
                  />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="z-card-sm rounded-xl bg-zsunlight p-4">
                <p className="text-[15px] font-extrabold leading-snug text-zink">
                  All-inclusive, 4 рази на день
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zmuted">
                  Середземноморська кухня — смачно й ситно щодня.
                </p>
              </div>
              <div className="z-card-sm rounded-xl bg-zmint p-4">
                <p className="text-[15px] font-extrabold leading-snug text-zink">Піщаний пляж</p>
                <p className="mt-1 text-sm leading-relaxed text-zink/80">
                  Рідкість для Адріатики — м'який пісок замість гальки.
                </p>
              </div>
            </div>
          </div>
          <div className="z-card relative rounded-[1.25rem] bg-zsunlight p-5 md:p-7">
            <span aria-hidden className="z-tape -top-3 right-10 rotate-2" />
            <h3 className="text-xl font-extrabold text-zink">Побут і дорога — без сюрпризів</h3>
            <dl className="mt-4 space-y-3">
              {HONEST.map((h) => (
                <div
                  key={h.label}
                  className="rounded-xl border-[1.5px] border-zink bg-zsurface p-4"
                >
                  <dt className="text-[15px] font-extrabold text-zink">{h.label}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-zmuted">{h.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* --------------------------------------------------------------------- Safety */

const SAFETY = [
  { title: "Лікар 24/7", body: "Кваліфікований медик постійно в кемпі." },
  { title: "Страхування", body: "Повне покриття на весь період заїзду." },
  { title: "10 дорослих у команді", body: "Тренована команда, що не лишає дітей без уваги." },
  { title: "Лише 55 місць", body: "Камерність і увага до кожної дитини." },
];

export function ZSafety() {
  return (
    <section aria-labelledby="safety-heading" className="pb-16 md:pb-24">
      <Wrap>
        <div className="z-card grid gap-8 rounded-[1.25rem] bg-zpurple p-5 md:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Stamp tone="sun">Безпека</Stamp>
            <H2 id="safety-heading" className="text-zsurface">
              Ви передаєте дитину команді, яка знає, що робить.
            </H2>
            <p className="mt-3 text-base leading-relaxed text-zglow/85">
              15+ років досвіду, чіткі протоколи і людська увага — у кожному дні заїзду.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {SAFETY.map((s) => (
                <li
                  key={s.title}
                  className="rounded-xl border-[1.5px] border-zglow/30 bg-zsurface/[0.08] p-4"
                >
                  <h3 className="text-base font-extrabold text-zsun">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zglow/85">{s.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Polaroid
              item={SAFETY_PHOTO}
              tilt={2}
              tape="sun"
              ratio="4 / 3"
              sizes="(min-width: 1024px) 420px, 90vw"
              className="mx-auto w-full max-w-md"
            />
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* -------------------------------------------------------------------- Reviews */

const RATINGS = [
  { big: "4,8", title: "Google Maps · Point Camp", meta: "(17) · Дитячий табір", tone: "bg-zsun" },
  {
    big: "98%",
    title: "рекомендували · Facebook",
    meta: "Point Camp · 86 відгуків",
    tone: "bg-zmint",
  },
];

/** Verbatim parent quotes: never edit. */
const SURVEY = [
  {
    question: "Чи задоволені Ви нашим табором загалом?",
    percent: "86%",
    label: "повністю задоволені",
    quote: "Стан абсолютного щастя від відпочинку у таборі — дуже сподобалось!",
    name: "Любов",
  },
  {
    question: "Чи порекомендували б Ви PointCamp друзям?",
    percent: "95%",
    label: "так, порадили б",
    quote: "Дитина повернулася справді відпочинутою і спокійною.",
    name: "Наталія",
  },
  {
    question: "Скільки родин повертаються до нас знову?",
    percent: "85%",
    label: "родин повертаються",
    quote:
      "Перший раз хвилювалась до поїздки, але вже обидва наступні рази лише чекали з нетерпінням.",
    name: "Юлія",
  },
];
const QUOTES = [
  {
    quote:
      "Чудовий формат саме для підлітків: їм дають достатньо свободи, можливість бути самостійними й приймати власні рішення, але водночас вони під ненав'язливим і турботливим контролем дорослих.",
    name: "Катерина",
  },
  {
    quote:
      "Програма продумана до дрібниць: зранку зарядка, потім заняття, спорт, творчі майстерні. Діти постійно зайняті, телефони — мінімально. Безпека на вищому рівні, смачна їжа, фотозвіти щодня.",
    name: "Ірина",
  },
  {
    quote:
      "На початку ми з татом хвилювалися — син уперше їхав у такий табір без нас. Але вже під час табору, бачачи його задоволеним, я заспокоїлася. Найбільше він згадує друзів і щоденне купання в морі, а ще — що програма була настільки насиченою, що на телефон майже не залишалося часу.",
    name: "Олена",
  },
];

const SLIDE = "w-[84%] shrink-0 snap-center sm:w-[58%] lg:w-auto";

export function ZReviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap>
        <Stamp>Відгуки</Stamp>
        <H2 id="reviews-heading">Ми запитали — батьки відповіли</H2>
        <ul className="mt-6 flex flex-wrap gap-3">
          {RATINGS.map((r) => (
            <li
              key={r.title}
              className={cn("z-card-sm flex items-center gap-3 rounded-xl px-4 py-2.5", r.tone)}
            >
              <span className="text-2xl font-extrabold tabular-nums leading-none text-zink">
                {r.big}
              </span>
              <span className="text-[13px] font-bold leading-tight text-zink">
                {r.title}
                <span className="block font-medium text-zink/75">{r.meta}</span>
              </span>
            </li>
          ))}
        </ul>
        <ul className="z-noscroll -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {SURVEY.map((s) => (
            <li
              key={s.name}
              className={cn(SLIDE, "z-card flex flex-col rounded-2xl bg-zsurface p-5")}
            >
              <p className="text-[11px] font-bold uppercase leading-snug tracking-[0.07em] text-zpurple">
                {s.question}
              </p>
              <p className="mt-3 text-5xl font-extrabold tabular-nums leading-none tracking-[-0.03em] text-zink">
                {s.percent}
              </p>
              <p className="mt-1.5 text-sm text-zmuted">{s.label}</p>
              <blockquote className="mt-4 text-[15px] leading-relaxed text-zink">
                «{s.quote}»
              </blockquote>
              <p className="mt-auto pt-3 font-hand text-xl text-zpurple">— {s.name}</p>
            </li>
          ))}
          {QUOTES.map((q) => (
            <li
              key={q.name}
              className={cn(SLIDE, "z-card flex flex-col rounded-2xl bg-zsunlight p-5")}
            >
              <blockquote className="text-[15px] leading-relaxed text-zink">«{q.quote}»</blockquote>
              <p className="mt-auto pt-3 font-hand text-xl text-zpurple">— {q.name}</p>
            </li>
          ))}
        </ul>
        <div className="z-card mt-6 rounded-2xl bg-zpurple px-5 py-6 text-center md:py-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-zsun">
            Головний висновок
          </p>
          <p className="mx-auto mt-2 max-w-3xl text-balance text-lg font-extrabold leading-snug text-zsurface md:text-2xl">
            Поки дитина в кемпі, батьки найчастіше описують свій стан одним словом — «спокій»
          </p>
          <p className="mt-2 text-sm text-zglow/85 md:text-base">
            Спокійно, впевнено, без хвилювань.
          </p>
        </div>
      </Wrap>
    </section>
  );
}

/* ------------------------------------------------------------ Dates & pricing */

function priceLine(state: PriceState): string | null {
  if (!state.end) return null;
  const next = state.next
    ? ` · з ${formatUkDate(state.next.start)} — ${formatPrice(state.next.price)}`
    : "";
  return `до ${formatUkDate(state.end)}${next}`;
}

export function ZPass() {
  // The tier is known only after mount: until then the build-day tier keeps the space (see usePriceState).
  const { state, ready } = usePriceState();
  const line = priceLine(state);
  return (
    <section id="dates" aria-labelledby="dates-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap>
        <div className="text-center">
          <Stamp>Дати та вартість</Stamp>
          <H2 id="dates-heading" className="mx-auto max-w-xl">
            Лише 55 місць. Бронюйте заздалегідь.
          </H2>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-start">
          <div id="price" className="z-ticket scroll-mt-24">
            <div className="z-ticket-top rounded-t-[1.25rem] bg-zpurple p-6 pb-7 text-zsurface md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="-rotate-2 rounded-[5px] bg-zsun px-2.5 py-1.5 text-[13px] font-extrabold tabular-nums leading-none text-zink">
                  31.07 — 09.08.2027
                </span>
                <span className="rotate-2 rounded-[5px] bg-zmint px-2.5 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.08em] text-zink">
                  Flagship заїзд
                </span>
              </div>
              <div aria-busy={!ready} aria-hidden={!ready} aria-live="polite" className="mt-6">
                <p
                  className={cn(
                    "inline-block text-[4rem] font-extrabold tabular-nums leading-none tracking-[-0.03em] text-zglow md:text-[5rem]",
                    !ready && "animate-pulse select-none rounded-xl bg-white/20 text-transparent",
                  )}
                >
                  {formatPrice(state.price)}
                </p>
                {line && (
                  <p className="mt-3 text-base font-bold text-zsurface">
                    <span
                      className={
                        ready
                          ? undefined
                          : "animate-pulse select-none rounded bg-white/15 text-transparent"
                      }
                    >
                      {line}
                    </span>
                  </p>
                )}
              </div>
              <p className="mt-2 text-[15px] text-zglow/85">10 днів на Адріатиці</p>
            </div>
            <div className="z-ticket-bottom relative rounded-b-[1.25rem] bg-zpurple p-6 pt-7 md:p-8">
              <span
                aria-hidden
                className="absolute inset-x-5 top-0 border-t-2 border-dashed border-zglow/60"
              />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="inline-flex items-center gap-2 self-start rounded-full border-[1.5px] border-zglow/40 px-3 py-1.5 text-sm font-bold text-zglow">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-zcoral" />
                  Місць небагато
                </p>
                <ZLink href="#apply" tone="sun" className="w-full sm:w-auto">
                  Забронювати <ArrowRight className="h-4 w-4" aria-hidden />
                </ZLink>
              </div>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="z-card rounded-[1.25rem] bg-zsurface p-5 md:p-7">
              <h3 className="text-xl font-extrabold text-zink">Що входить</h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {INCLUDED.map((i) => (
                  <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-zink">
                    <Check
                      aria-hidden
                      className="mt-0.5 h-4 w-4 shrink-0 text-zmint-deep"
                      strokeWidth={3}
                    />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="z-card rounded-[1.25rem] bg-zsurface p-5 md:p-7">
              <h3 className="text-xl font-extrabold text-zink">Не входить</h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {NOT_INCLUDED.map((i) => (
                  <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-zink">
                    <Minus
                      aria-hidden
                      className="mt-0.5 h-4 w-4 shrink-0 text-zmuted"
                      strokeWidth={3}
                    />
                    {i.replace(" €", "\u00a0€")}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {DISCOUNTS.length > 0 && (
          <>
            <h3 className="mt-12 text-xl font-extrabold tracking-[-0.02em] text-zink md:text-2xl">
              Знижки
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {DISCOUNTS.map((d, k) => (
                <li
                  key={d.title}
                  className={cn(
                    "z-card rounded-2xl bg-zsurface p-4 md:p-5",
                    k % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]",
                  )}
                >
                  <p className="inline-block rounded-md bg-zmint px-2 py-1 text-xl font-extrabold tabular-nums leading-none text-zink md:text-2xl">
                    {d.value}
                  </p>
                  <p className="mt-3 text-[15px] font-extrabold leading-snug text-zink md:text-base">
                    {d.title}
                  </p>
                  {d.subtitle && (
                    <p className="mt-1 text-[13px] leading-snug text-zmuted md:text-sm">
                      {d.subtitle}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Wrap>
    </section>
  );
}

/* ------------------------------------------------------------------------ FAQ */

/**
 * Every answer is always in the HTML (forceMount) and only collapsed with CSS:
 * crawlers and AI search read raw HTML and never click. Closed answers are `inert`.
 */
export function ZFaq() {
  const [open, setOpen] = useState("");
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap className="max-w-[820px]">
        <Stamp>FAQ</Stamp>
        <H2 id="faq-heading">Те, про що питають батьки.</H2>
        <AccordionPrimitive.Root
          type="single"
          collapsible
          value={open}
          onValueChange={setOpen}
          className="mt-8 grid gap-3"
        >
          {FAQS.map((f, i) => {
            const value = `item-${i}`;
            const isOpen = open === value;
            return (
              <AccordionPrimitive.Item
                key={f.q}
                value={value}
                className="z-card-sm rounded-xl bg-zsurface"
              >
                <AccordionPrimitive.Header asChild>
                  <h3>
                    <AccordionPrimitive.Trigger className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left text-base font-extrabold leading-snug text-zink md:px-5">
                      {f.q}
                      <Plus
                        aria-hidden
                        strokeWidth={3}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-200",
                          isOpen && "rotate-45",
                        )}
                      />
                    </AccordionPrimitive.Trigger>
                  </h3>
                </AccordionPrimitive.Header>
                <AccordionPrimitive.Content forceMount>
                  <div
                    inert={!isOpen}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="border-t-[1.5px] border-dashed border-zink/25 px-4 py-4 text-[15px] leading-relaxed text-zmuted md:px-5">
                        {f.a}
                      </p>
                    </div>
                  </div>
                </AccordionPrimitive.Content>
              </AccordionPrimitive.Item>
            );
          })}
        </AccordionPrimitive.Root>
      </Wrap>
    </section>
  );
}
