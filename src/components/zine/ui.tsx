import type { CSSProperties, ReactNode } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Media } from "./media";

/** Rotated stamp label above a section heading. */
export function Stamp({
  children,
  tone = "azure",
  className,
}: {
  children: ReactNode;
  tone?: "azure" | "purple" | "mint" | "sun";
  className?: string;
}) {
  const tones = {
    azure: "border-zazure text-zazure-deep bg-zsurface",
    purple: "border-zink bg-zpurple text-zglow",
    mint: "border-zink bg-zmint text-zink",
    sun: "border-zink bg-zsun text-zink",
  } as const;
  return (
    <p
      className={cn(
        "inline-block -rotate-[1.5deg] rounded-[5px] border-[1.5px] px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.09em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </p>
  );
}

export function H2({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      id={id}
      className={cn(
        "mt-4 text-balance text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-zink md:text-[2.5rem]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function Wrap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1200px] px-4 md:px-8", className)}>{children}</div>
  );
}

const BTN =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zpurple";
const BTN_TONE = {
  primary: "z-press bg-zpurple text-zglow",
  sun: "z-press bg-zsun text-zink",
  outline: "z-press bg-zsurface text-zink",
} as const;

/** Anchor styled as a tactile zine button. Arrows are allowed, emoji are not. */
export function ZLink({
  href,
  tone = "primary",
  className,
  children,
  ...rest
}: {
  href: string;
  tone?: keyof typeof BTN_TONE;
  className?: string;
  children: ReactNode;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} className={cn(BTN, BTN_TONE[tone], className)} {...rest}>
      {children}
    </a>
  );
}
export const zBtn = (tone: keyof typeof BTN_TONE = "primary") => cn(BTN, BTN_TONE[tone]);

/** Filter / tab pill. */
export function Pill({
  active,
  onClick,
  children,
  tone = "purple",
  className,
  ...rest
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: "purple" | "mint";
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "className">) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "z-press-sm min-h-10 shrink-0 rounded-full px-4 text-[13px] font-bold leading-none",
        active
          ? tone === "mint"
            ? "bg-zmint text-zink"
            : "bg-zpurple text-zglow"
          : "bg-zsurface text-zink",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Polaroid frame for a photo or a reel poster. With `onOpen` it is a button that
 * opens the fullscreen viewer; without it, a plain figure.
 */
export function Polaroid({
  item,
  tilt = 0,
  sizes,
  ratio,
  tag,
  tape,
  eager,
  onOpen,
  className,
  captionClass,
  style,
}: {
  item: Media;
  tilt?: number;
  sizes?: string;
  /** CSS aspect-ratio of the picture window, e.g. "4 / 5". Defaults to the file's own. */
  ratio?: string;
  tag?: string;
  tape?: "mint" | "sun";
  eager?: boolean;
  onOpen?: () => void;
  className?: string;
  captionClass?: string;
  style?: CSSProperties;
}) {
  const reel = item.type === "reel";
  const inner = (
    <>
      {tape && (
        <span
          aria-hidden
          className={cn(
            "z-tape -top-3 left-1/2 -translate-x-1/2 -rotate-3",
            tape === "sun" && "z-tape-sun",
          )}
        />
      )}
      <span
        className="relative block overflow-hidden bg-zglow"
        style={{ aspectRatio: ratio ?? `${item.w} / ${item.h}` }}
      >
        <img
          src={reel ? item.poster : item.src}
          alt={item.alt}
          width={item.w}
          height={item.h}
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {reel && (
          <>
            <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-zink/85 px-2 py-1 text-[11px] font-bold leading-none text-zsurface">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-zcoral" />
              Відео{item.duration ? ` · ${item.duration}` : ""}
            </span>
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-zink bg-zazure text-zsurface shadow-[2px_2px_0_0_var(--color-zink)]"
            >
              <Play className="h-5 w-5 translate-x-px fill-current" />
            </span>
          </>
        )}
        {tag && !reel && (
          <span className="absolute left-2 top-2 rounded-full bg-zpurple px-2 py-1 text-[11px] font-bold leading-none text-zglow">
            {tag}
          </span>
        )}
      </span>
      <span
        className={cn(
          "block px-1 pb-1 pt-2 text-left font-hand text-[1.25rem] leading-tight text-zink",
          captionClass,
        )}
      >
        {item.caption}
      </span>
    </>
  );
  const cls = cn("z-polaroid relative block p-2", className);
  const css = { ...style, "--tilt": `${tilt}deg` } as CSSProperties;
  if (!onOpen) {
    return (
      <figure className={cls} style={css}>
        {inner}
      </figure>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(cls, "cursor-pointer text-left")}
      style={css}
      aria-label={`${reel ? "Дивитися відео" : "Відкрити фото"}: ${item.caption}`}
    >
      {inner}
    </button>
  );
}
