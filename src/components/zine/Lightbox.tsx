import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import type { Media } from "./media";

type Open = (playlist: Media[], start: number, block: string) => void;
const Ctx = createContext<Open | null>(null);

/** `useLightbox()(playlist, index, block)` opens the fullscreen viewer from any gallery. */
export function useLightbox(): Open {
  const open = useContext(Ctx);
  if (!open) throw new Error("useLightbox must be used within LightboxProvider");
  return open;
}

const PHOTO_MS = 6000;

/**
 * One fullscreen stories-style viewer for every gallery of the page: segmented
 * progress, tap zones (left third back, the rest forward), arrows, Space, Escape,
 * horizontal swipe. Photos advance by themselves, a reel advances when it ends.
 * `video_play` is pushed once per reel per page view (S2: allowed custom event).
 */
export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ list: Media[]; i: number; block: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [ratio, setRatio] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const played = useRef(new Set<string>());
  const returnFocus = useRef<HTMLElement | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const open = useCallback<Open>((list, i, block) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setPaused(false);
    setRatio(0);
    setState({ list, i, block });
  }, []);
  const close = useCallback(() => {
    setState(null);
    returnFocus.current?.focus?.();
  }, []);
  const step = useCallback((d: number) => {
    setRatio(0);
    setPaused(false);
    setState((s) => {
      if (!s) return s;
      const n = s.i + d;
      if (n < 0) return { ...s, i: 0 };
      if (n >= s.list.length) return null;
      return { ...s, i: n };
    });
  }, []);

  const item = state ? state.list[state.i] : null;

  useEffect(() => {
    if (!state) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [state !== null, close, step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) v.pause();
    else void v.play().catch(() => undefined);
  }, [paused, item?.id]);

  const onVideoPlay = () => {
    if (!item || !state || played.current.has(item.id)) return;
    played.current.add(item.id);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "video_play", video_block: state.block, video_id: item.id });
  };

  const value = useMemo(() => open, [open]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {state && item && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Перегляд фото й відео"
          className="fixed inset-0 z-[100] flex flex-col bg-zink text-zsurface"
          onTouchStart={(e) => {
            swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s) return;
            const dx = e.changedTouches[0].clientX - s.x;
            const dy = e.changedTouches[0].clientY - s.y;
            if (dy > 90 && Math.abs(dx) < 60) close();
            else if (Math.abs(dx) > 60 && Math.abs(dy) < 60) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="flex gap-1 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
            {state.list.map((m, k) => (
              <span
                key={m.id}
                className="h-[3px] flex-1 overflow-hidden rounded-full bg-zsurface/25"
              >
                <span
                  key={k === state.i ? `${m.id}-on` : m.id}
                  className="block h-full origin-left bg-zsun"
                  style={
                    k < state.i
                      ? undefined
                      : k > state.i
                        ? { transform: "scaleX(0)" }
                        : item.type === "reel"
                          ? { transform: `scaleX(${ratio})` }
                          : {
                              animation: `z-progress ${PHOTO_MS}ms linear forwards`,
                              animationPlayState: paused ? "paused" : "running",
                            }
                  }
                  onAnimationEnd={
                    k === state.i && item.type === "photo" ? () => step(1) : undefined
                  }
                />
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 px-3 py-2">
            <p className="min-w-0 truncate font-hand text-xl">{item.caption}</p>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-zsurface/10"
                aria-label={paused ? "Продовжити" : "Пауза"}
              >
                {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </button>
              {item.type === "reel" && (
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="grid h-11 w-11 place-items-center rounded-full hover:bg-zsurface/10"
                  aria-label={muted ? "Увімкнути звук" : "Вимкнути звук"}
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              )}
              <button
                type="button"
                autoFocus
                onClick={close}
                className="grid h-11 w-11 place-items-center rounded-full hover:bg-zsurface/10"
                aria-label="Закрити"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            {item.type === "reel" ? (
              <video
                key={item.id}
                ref={videoRef}
                src={item.src}
                poster={item.poster}
                muted={muted}
                playsInline
                autoPlay
                preload="auto"
                onPlay={onVideoPlay}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration) setRatio(v.currentTime / v.duration);
                }}
                onEnded={() => step(1)}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <img
                key={item.id}
                src={item.src}
                alt={item.alt}
                className="absolute inset-0 h-full w-full object-contain"
              />
            )}
            <button
              type="button"
              aria-label="Попереднє"
              onClick={() => step(-1)}
              className="absolute inset-y-0 left-0 flex w-[30%] items-center justify-start pl-2"
            >
              <span className="hidden h-11 w-11 place-items-center rounded-full bg-zsurface/15 md:grid">
                <ChevronLeft className="h-6 w-6" />
              </span>
            </button>
            <button
              type="button"
              aria-label="Наступне"
              onClick={() => step(1)}
              className="absolute inset-y-0 right-0 flex w-[70%] items-center justify-end pr-2"
            >
              <span className="hidden h-11 w-11 place-items-center rounded-full bg-zsurface/15 md:grid">
                <ChevronRight className="h-6 w-6" />
              </span>
            </button>
          </div>
          <p className="px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 text-center text-xs tabular-nums text-zsurface/70">
            {state.i + 1} / {state.list.length}
          </p>
        </div>
      )}
    </Ctx.Provider>
  );
}
