import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PILLARS, SCHEDULE, WHY_CARDS } from "@/components/landing/data";
import { cn } from "@/lib/utils";
import { AGE_PHOTOS, DAY_PHOTOS, FILM, MOMENTS, MOMENT_FILTERS, type Media } from "./media";
import { useLightbox } from "./Lightbox";
import { H2, Pill, Polaroid, Stamp, Wrap } from "./ui";

const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 1.5, -1, 2, -1.5];

/* ------------------------------------------------------------------ Moments */

/** Swipeable card deck: drag the top card past 70 px (or use the arrows) to see the next one. */
function Deck({ items, onOpen }: { items: Media[]; onOpen: (i: number) => void }) {
  const [i, setI] = useState(0);
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState<"l" | "r" | null>(null);
  const startX = useRef<number | null>(null);
  const moved = useRef(false);
  const n = items.length;
  useEffect(() => setI(0), [items]);
  if (n === 0) return null;
  const at = (k: number) => items[(((i + k) % n) + n) % n];
  const release = (x: number) => {
    const d = startX.current === null ? 0 : x - startX.current;
    startX.current = null;
    if (Math.abs(d) > 70 && n > 1) setFly(d < 0 ? "l" : "r");
    else if (!moved.current) onOpen(((i % n) + n) % n);
    setDx(0);
  };
  return (
    <div className="mx-auto w-full max-w-[21rem]">
      <div className="relative mx-auto aspect-[4/5.6] w-[78%]">
        {n > 2 && (
          <div aria-hidden className="absolute inset-0 rotate-[5deg] scale-[0.94] opacity-70">
            <Polaroid item={at(2)} ratio="4 / 5" className="h-full" />
          </div>
        )}
        {n > 1 && (
          <div aria-hidden className="absolute inset-0 -rotate-[4deg] scale-[0.97]">
            <Polaroid item={at(1)} ratio="4 / 5" className="h-full" />
          </div>
        )}
        <div
          key={at(0).id}
          role="button"
          tabIndex={0}
          aria-label={`${at(0).type === "reel" ? "Дивитися відео" : "Відкрити фото"}: ${at(0).caption}`}
          className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{
            transform: fly ? undefined : `translateX(${dx}px) rotate(${dx / 18}deg)`,
            transition:
              startX.current === null ? "transform 220ms cubic-bezier(0.22,1,0.36,1)" : "none",
            animation: fly
              ? `${fly === "l" ? "z-throw-left" : "z-throw-right"} 360ms cubic-bezier(0.22,1,0.36,1) forwards`
              : undefined,
          }}
          onPointerDown={(e) => {
            startX.current = e.clientX;
            moved.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (startX.current === null) return;
            const d = e.clientX - startX.current;
            if (Math.abs(d) > 6) moved.current = true;
            setDx(d);
          }}
          onPointerUp={(e) => release(e.clientX)}
          onPointerCancel={() => {
            startX.current = null;
            setDx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(((i % n) + n) % n);
            }
          }}
          onAnimationEnd={() => {
            setFly(null);
            setI((v) => v + 1);
          }}
        >
          <Polaroid
            item={at(0)}
            ratio="4 / 5"
            tape="mint"
            eager
            className="pointer-events-none h-full"
          />
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setI((v) => v - 1)}
          aria-label="Попередній кадр"
          className="z-press-sm grid h-12 w-12 place-items-center rounded-full bg-zsurface"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="min-w-[4.5rem] text-center text-sm font-bold tabular-nums text-zmuted">
          {(((i % n) + n) % n) + 1} / {n}
        </p>
        <button
          type="button"
          onClick={() => n > 1 && setFly("l")}
          aria-label="Наступний кадр"
          className="z-press-sm grid h-12 w-12 place-items-center rounded-full bg-zsurface"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export function ZMoments() {
  const [filter, setFilter] = useState<string>("all");
  // "auto": deck on phones, wall from md (decided by CSS, so the HTML is the same for both).
  const [view, setView] = useState<"auto" | "wall" | "deck">("auto");
  const open = useLightbox();
  const items = MOMENTS.filter(
    (m) => filter === "all" || (filter === "reel" ? m.type === "reel" : m.cat === filter),
  );
  const wallOn = view === "wall";
  const deckOn = view === "deck";
  return (
    <section aria-labelledby="moments-heading" className="pb-16 md:pb-24">
      <Wrap>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Stamp>Моменти</Stamp>
            <H2 id="moments-heading">Яскраві миті, які діти згадують роками.</H2>
            <p className="mt-3 text-base leading-relaxed text-zmuted">
              Кілька кадрів із минулих заїздів — і та сама атмосфера, з якої народжується дружба
              надовго.
            </p>
          </div>
          <div className="flex shrink-0 gap-2" role="group" aria-label="Вигляд галереї">
            <Pill
              active={wallOn}
              onClick={() => setView("wall")}
              className={cn(view === "auto" && "md:!bg-zpurple md:!text-zglow")}
            >
              Стіна
            </Pill>
            <Pill
              active={deckOn}
              onClick={() => setView("deck")}
              className={cn(view === "auto" && "max-md:!bg-zpurple max-md:!text-zglow")}
            >
              Колода
            </Pill>
          </div>
        </div>
        <div
          className="z-noscroll -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Фільтр кадрів"
        >
          {MOMENT_FILTERS.map((f) => (
            <Pill key={f.id} tone="mint" active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </Pill>
          ))}
        </div>

        <div className={cn("mt-8", view === "auto" ? "md:hidden" : deckOn ? "" : "hidden")}>
          <Deck items={items} onOpen={(k) => open(items, k, "moments")} />
        </div>
        <div
          className={cn(
            "mt-8 columns-2 gap-5 md:columns-3 lg:columns-4",
            view === "auto" ? "hidden md:block" : wallOn ? "" : "hidden",
          )}
        >
          {items.map((m, k) => (
            <div key={m.id} className="mb-5 break-inside-avoid pt-2">
              <Polaroid
                item={m}
                tilt={TILTS[k % TILTS.length]}
                tape={k % 4 === 0 ? "mint" : k % 5 === 3 ? "sun" : undefined}
                ratio={m.type === "reel" ? "9 / 14" : undefined}
                sizes="(min-width: 1024px) 270px, (min-width: 768px) 30vw, 45vw"
                onOpen={() => open(items, k, "moments")}
                className="w-full"
              />
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}

/* ------------------------------------------------------------- Why PointCamp */

const WHY_STAMPS = [
  { text: "6 000+ дітей", tone: "sun" },
  { text: "24/7", tone: "mint" },
  { text: "10 дорослих", tone: "purple" },
  { text: "Жива мова", tone: "azure" },
] as const;

export function ZWhy() {
  return (
    <section aria-labelledby="why-heading" className="pb-16 md:pb-24">
      <Wrap>
        <Stamp tone="purple">Чому Point Camp</Stamp>
        <H2 id="why-heading">15 років довіри батьків — у нашій ДНК.</H2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CARDS.map((c, k) => (
            <li key={c.title} className="z-card rounded-2xl bg-zsurface p-5">
              <Stamp tone={WHY_STAMPS[k].tone}>{WHY_STAMPS[k].text}</Stamp>
              <h3 className="mt-4 text-lg font-extrabold leading-snug text-zink">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-zmuted">{c.body}</p>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}

/* ------------------------------------------------------------------ For whom */

const AGES = [
  {
    id: "8–11",
    badge: "Перша самостійність",
    text: "Наймолодші вперше сідають на каяк і сап, ночують без батьків, заводять друзів з інших міст. Для багатьох це перший самостійний досвід — і додому повертаються сміливішими.",
  },
  {
    id: "12–14",
    badge: "Вік пригод",
    text: "Вік пригод і нон-стоп руху. Ігри, командні челенджі, нові захоплення. Тут щиро радіють кожному дню — і знаходять друзів, з якими списуються потім весь рік.",
  },
  {
    id: "15–17",
    badge: "На рівних із дорослими",
    text: "У цьому віці важливо, щоб тебе сприймали серйозно. Тут підлітки говорять на рівних з дорослими, беруть відповідальність, вчаться вирішувати самі. Це найкраща підготовка до дорослого життя.",
  },
];

export function ZAge() {
  const [age, setAge] = useState(AGES[0].id);
  return (
    <section aria-labelledby="age-heading" className="pb-16 md:pb-24">
      <Wrap>
        <Stamp tone="mint">Для кого</Stamp>
        <H2 id="age-heading">Наш кемп для дітей 8–17 років із базовою англійською.</H2>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Вік дитини">
          {AGES.map((a) => (
            <Pill key={a.id} active={age === a.id} onClick={() => setAge(a.id)}>
              {a.id} років
            </Pill>
          ))}
        </div>
        {/* Every age text stays in the HTML (crawlers do not click); the inactive ones are hidden. */}
        {AGES.map((a) => (
          <div
            key={a.id}
            hidden={age !== a.id}
            className="z-card mt-5 grid gap-6 rounded-[1.25rem] bg-zsurface p-5 md:grid-cols-12 md:items-center md:gap-10 md:p-8"
          >
            <div className="md:col-span-7">
              <Stamp tone="sun">{a.badge}</Stamp>
              <h3 className="mt-4 text-2xl font-extrabold tabular-nums text-zink">{a.id} років</h3>
              <p className="mt-3 text-base leading-relaxed text-zmuted md:text-[1.0625rem]">
                {a.text}
              </p>
            </div>
            <div className="md:col-span-5">
              <Polaroid
                item={AGE_PHOTOS[a.id]}
                tilt={2}
                tape="mint"
                ratio="4 / 3"
                sizes="(min-width: 768px) 400px, 90vw"
                className="mx-auto w-full max-w-sm"
              />
            </div>
          </div>
        ))}
        <p className="z-card mt-5 flex flex-col gap-3 rounded-2xl bg-zsunlight p-5 text-base font-bold leading-snug text-zink md:flex-row md:items-center md:text-lg">
          <span className="self-start rounded-[5px] bg-zpurple px-2.5 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.09em] text-zglow md:self-auto">
            Головне
          </span>
          Самостійність, сміливість, уміння домовлятися й друзі на роки — те, що дає фору в
          дорослому житті.
        </p>
      </Wrap>
    </section>
  );
}

/* -------------------------------------------------------------------- Program */

const CATS = [
  { id: "all", label: "Усі" },
  { id: "sea", label: "Море" },
  { id: "sport", label: "Спорт" },
  { id: "creative", label: "Творчість" },
  { id: "soft", label: "Soft skills" },
] as const;

const ACTIVITIES: { name: string; cat: string }[] = [
  { name: "Каякінг", cat: "sea" },
  { name: "Педдлбординг", cat: "sea" },
  { name: "Водний парк", cat: "sea" },
  { name: "Стрільба з лука", cat: "sport" },
  { name: "Мотузковий парк", cat: "sport" },
  { name: "Скелелазіння", cat: "sport" },
  { name: "Футбол", cat: "sport" },
  { name: "Волейбол", cat: "sport" },
  { name: "Йога", cat: "sport" },
  { name: "Пінг-понг", cat: "sport" },
  { name: "Міні-гольф", cat: "sport" },
  { name: "Театр", cat: "creative" },
  { name: "Фото&відео", cat: "creative" },
  { name: "Вечірні шоу", cat: "creative" },
  { name: "Арт&крафт", cat: "creative" },
  { name: "Танці", cat: "creative" },
  { name: "Стендап", cat: "creative" },
  { name: "Групові рефлексії", cat: "soft" },
  { name: "Англомовні активіті", cat: "soft" },
  { name: "Тімбілдинги", cat: "soft" },
  { name: "Soft skills", cat: "soft" },
];

const REASON_BG = ["bg-zsurface", "bg-zsunlight", "bg-zsurface"];

export function ZProgram() {
  const [cat, setCat] = useState<string>("all");
  const [hot, setHot] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const open = useLightbox();
  const frames = FILM.filter((f) => cat === "all" || f.cat === cat);
  const focusFrame = (name: string) => {
    setHot(name);
    const el = strip.current?.querySelector<HTMLElement>(`[data-activity="${CSS.escape(name)}"]`);
    const box = strip.current;
    if (el && box) box.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  };
  return (
    <section id="program" aria-labelledby="program-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap>
        <Stamp>Програма</Stamp>
        <H2 id="program-heading">Три причини, чому звідси не хочеться додому.</H2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {PILLARS.map((p, k) => (
            <li key={p.title} className={cn("z-card rounded-2xl p-5 md:p-6", REASON_BG[k])}>
              <p className="font-mono text-lg font-bold tabular-nums text-zpurple">0{k + 1}</p>
              <h3 className="mt-2 text-xl font-extrabold text-zink">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-zmuted">{p.body}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-12 text-xl font-extrabold tracking-[-0.02em] text-zink md:text-2xl">
          Ми встигаємо більше, ніж здається.
        </h3>
        <p className="mt-2 text-base leading-relaxed text-zmuted">
          Спорт, творчість, англійська, групові рефлексії — кожен день про різне, але важливе.
        </p>
        <div
          className="z-noscroll -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Категорія активностей"
        >
          {CATS.map((c) => (
            <Pill key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
              {c.id === "all" ? ` (${ACTIVITIES.length})` : ""}
            </Pill>
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ACTIVITIES.map((a) => {
            const hasFrame = FILM.some((f) => f.activity === a.name);
            const base =
              "inline-flex min-h-9 items-center rounded-full border-[1.5px] border-zink px-3.5 text-[13px] font-bold leading-none";
            return (
              <li key={a.name} hidden={cat !== "all" && a.cat !== cat}>
                {hasFrame ? (
                  <button
                    type="button"
                    onClick={() => focusFrame(a.name)}
                    aria-pressed={hot === a.name}
                    className={cn(
                      base,
                      "transition-colors",
                      hot === a.name ? "bg-zmint text-zink" : "bg-zsun/60 text-zink hover:bg-zsun",
                    )}
                  >
                    {a.name}
                  </button>
                ) : (
                  <span className={cn(base, "bg-zsurface text-zink")}>{a.name}</span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="z-film -mx-4 mt-7 md:mx-0 md:rounded-2xl">
          <div
            ref={strip}
            className="z-noscroll relative flex snap-x gap-3 overflow-x-auto px-4 md:px-5"
          >
            {frames.map((f, k) => (
              <button
                key={f.id}
                type="button"
                data-activity={f.activity}
                onClick={() => open(frames, k, "activities")}
                aria-label={`Відкрити фото: ${f.caption}`}
                className={cn(
                  "w-[9.75rem] shrink-0 snap-start rounded-md border-[1.5px] p-2 text-left transition-colors md:w-[11.5rem]",
                  hot === f.activity
                    ? "border-zsun bg-zsurface/15"
                    : "border-zsurface/25 bg-zsurface/[0.06]",
                )}
              >
                <span className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-zsun">
                  <span>{String(k + 1).padStart(2, "0")}A</span>
                  <span className="text-zsurface/60">Фото</span>
                </span>
                <span className="mt-1.5 block aspect-[3/4] overflow-hidden bg-zdeep">
                  <img
                    src={f.src}
                    alt={f.alt}
                    width={f.w}
                    height={f.h}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="mt-2 block text-[13px] font-bold leading-tight text-zsurface">
                  {f.caption}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------------------------------------------------------------- Day in camp */

const PHASES = [
  { id: "morning", label: "Ранок", range: "8:00–13:00", rows: SCHEDULE.slice(0, 3) },
  { id: "noon", label: "Полудень", range: "13:00–19:00", rows: SCHEDULE.slice(3, 8) },
  { id: "evening", label: "Вечір", range: "19:00–22:30", rows: SCHEDULE.slice(8) },
] as const;

const PHASE_SKIN: Record<string, { card: string; time: string; body: string; line: string }> = {
  morning: {
    card: "bg-zsurface text-zink",
    time: "text-zazure-deep",
    body: "text-zmuted",
    line: "border-zink/15",
  },
  noon: {
    card: "bg-zsunlight text-zink",
    time: "text-zpurple",
    body: "text-zmuted",
    line: "border-zink/15",
  },
  evening: {
    card: "bg-zpurple text-zsurface",
    time: "text-zsun",
    body: "text-zsurface/75",
    line: "border-zglow/25",
  },
};

export function ZDay() {
  const [phase, setPhase] = useState<string>("morning");
  const open = useLightbox();
  const photos = PHASES.map((p) => DAY_PHOTOS[p.id]);
  return (
    <section id="day" aria-labelledby="day-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <Stamp tone="sun">День у кемпі</Stamp>
            <H2 id="day-heading">Від «Good morning» до «Lights out».</H2>
          </div>
          <div className="flex gap-2" role="group" aria-label="Частина дня">
            {PHASES.map((p) => (
              <Pill key={p.id} active={phase === p.id} onClick={() => setPhase(p.id)}>
                {p.label}
              </Pill>
            ))}
          </div>
        </div>
        {PHASES.map((p, k) => {
          const skin = PHASE_SKIN[p.id];
          return (
            <div
              key={p.id}
              hidden={phase !== p.id}
              className={cn(
                "z-card mt-6 grid gap-6 rounded-[1.25rem] p-5 md:grid-cols-12 md:gap-10 md:p-8",
                skin.card,
              )}
            >
              <div className="md:col-span-7">
                <p className={cn("font-mono text-sm font-bold tabular-nums", skin.time)}>
                  {p.label} · {p.range}
                </p>
                <ul className="mt-3">
                  {p.rows.map((r) => {
                    const key = r.time === "22:00";
                    return (
                      <li
                        key={r.time}
                        className={cn(
                          "grid grid-cols-[5.75rem_1fr] gap-3 border-t py-3.5 first:border-t-0 md:grid-cols-[7.5rem_1fr]",
                          skin.line,
                          key && "-mx-3 rounded-xl border-t-0 bg-zsurface/10 px-3",
                        )}
                      >
                        <span className={cn("font-mono text-sm font-bold tabular-nums", skin.time)}>
                          {r.time}
                        </span>
                        <span>
                          <span className="flex flex-wrap items-center gap-2 text-base font-extrabold leading-snug">
                            {r.title}
                            {key && (
                              <span className="rounded-[5px] bg-zsun px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.08em] text-zink">
                                Ключовий момент
                              </span>
                            )}
                          </span>
                          <span className={cn("mt-1 block text-[15px] leading-relaxed", skin.body)}>
                            {r.body}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="md:col-span-5 md:self-center">
                <Polaroid
                  item={DAY_PHOTOS[p.id]}
                  tilt={k === 1 ? -1.5 : 1.5}
                  tape={k === 2 ? "sun" : "mint"}
                  ratio="4 / 3"
                  sizes="(min-width: 768px) 420px, 90vw"
                  onOpen={() => open(photos, k, "day")}
                  className="w-full"
                />
              </div>
            </div>
          );
        })}
      </Wrap>
    </section>
  );
}
