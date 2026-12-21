import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidEmail, submitSubscribe, type SubscribePlacement } from "@/lib/subscribe";

/* ---------- Copy (Dima, 15.12.2026; no word about how often letters come) */

const COPY = {
  title: "Підпишіться на розсилку PointCamp",
  text: "Першими дізнавайтеся, коли відкриваємо набір, і читайте корисне про дитячі поїздки. Відписатися можна будь-коли.",
  label: "E-mail",
  placeholder: "ваш e-mail",
  submit: "Підписатися",
  submitting: "Надсилаємо…",
  success: "Дякуємо! Ви в розсилці PointCamp.",
  emailEmpty: "Вкажіть e-mail.",
  emailInvalid: "Перевірте e-mail, наприклад olena@gmail.com.",
  sendError: "Не вдалося підписатися. Спробуйте ще раз.",
};

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Newsletter form: e-mail + button, in two places: `price` (a card at the end of the
 * dates & price section) and `footer` (a row above the copyright line). Honeypot `website`;
 * states idle → submitting → success | error. Sending: submitSubscribe() in
 * src/lib/subscribe.ts. This site has no pre-hydration guard, so the button stays disabled
 * until hydration (a disabled default button also blocks Enter): a native submit would
 * lose the e-mail.
 *
 * No <input> is on the page until the visitor taps the block: a button that looks like the
 * field stands in its place. The Instagram in-app browser autofills every field of the page
 * and, while a lead was being filled, scrolled down to this one, readOnly or not (Dima's
 * iPhone, 21.12.2026). The first tap mounts the real field and focuses it inside the same tap
 * (the iOS keyboard needs that); going anywhere else removes it and keeps the typed text.
 * Never render a field here by default.
 */
export function Subscribe({ placement }: { placement: SubscribePlacement }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>();
  const [hydrated, setHydrated] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const sendingRef = useRef(false);
  useEffect(() => setHydrated(true), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const inFooter = placement === "footer";
  const id = `subscribe-${placement}`;
  const Heading = inFooter ? "p" : "h3";

  useEffect(() => {
    if (!open || status === "submitting" || status === "success") return;
    const onOutside = (event: Event) => {
      if (event.target instanceof Node && !formRef.current?.contains(event.target)) {
        setDraft(inputRef.current?.value ?? "");
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("focusin", onOutside, true);
    return () => {
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("focusin", onOutside, true);
    };
  }, [open, status]);

  /** Synchronous on purpose: iOS opens the keyboard only for a focus() inside the tap. */
  function openField(event: MouseEvent) {
    // The submit button turns into type="submit" during this very click: do not submit yet.
    event.preventDefault();
    flushSync(() => setOpen(true));
    inputRef.current?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();

    const message = !email ? COPY.emailEmpty : isValidEmail(email) ? undefined : COPY.emailInvalid;
    setError(message);
    if (message) {
      inputRef.current?.focus();
      return;
    }
    // Honeypot filled: a bot. Pretend success, send nothing.
    if (String(data.get("website") ?? "").trim()) {
      setStatus("success");
      return;
    }

    sendingRef.current = true;
    setStatus("submitting");
    const result = await submitSubscribe(email, placement);
    sendingRef.current = false;
    if (result.ok) {
      setStatus("success");
      requestAnimationFrame(() => successRef.current?.focus());
    } else {
      setStatus("error");
      setError(COPY.sendError);
    }
  }

  return (
    <div
      className={
        inFooter
          ? "mt-12 flex flex-col gap-4 border-t border-border pt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
          : "flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm md:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
      }
    >
      <div className="flex max-w-xl flex-col gap-2">
        <Heading id={`${id}-title`} className="m-0 text-xl font-extrabold text-foreground">
          {COPY.title}
        </Heading>
        <p className="m-0 text-sm text-muted-foreground md:text-base">{COPY.text}</p>
      </div>

      {status === "success" ? (
        <p
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="m-0 text-base font-bold text-foreground lg:min-w-[420px]"
        >
          {COPY.success}
        </p>
      ) : (
        <form
          ref={formRef}
          method="post"
          noValidate
          onSubmit={onSubmit}
          aria-labelledby={`${id}-title`}
          className="relative flex w-full flex-col gap-2 lg:w-auto lg:min-w-[420px]"
        >
          {open && (
            <label htmlFor={`${id}-field`} className="sr-only">
              {COPY.label}
            </label>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            {open ? (
              <Input
                ref={inputRef}
                id={`${id}-field`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                defaultValue={draft}
                placeholder={COPY.placeholder}
                aria-invalid={error ? true : false}
                aria-describedby={error ? `${id}-msg` : undefined}
                className={`h-12 bg-background text-base sm:flex-1 ${error ? "border-destructive" : ""}`}
                onInput={() => {
                  if (error) setError(undefined);
                  if (status === "error") setStatus("idle");
                }}
              />
            ) : (
              <button
                type="button"
                aria-label={draft ? `${COPY.label}: ${draft}` : COPY.label}
                className={`flex h-12 w-full cursor-text items-center overflow-hidden rounded-md border bg-background px-3 py-1 text-left text-base whitespace-nowrap shadow-sm transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none sm:flex-1 md:text-sm ${error ? "border-destructive" : "border-input"} ${draft ? "" : "text-muted-foreground"}`}
                onClick={openField}
              >
                {draft || COPY.placeholder}
              </button>
            )}
            <Button
              type={open ? "submit" : "button"}
              onClick={open ? undefined : openField}
              className="h-12 px-6 text-base font-semibold"
              disabled={!hydrated || status === "submitting"}
            >
              {status === "submitting" ? COPY.submitting : COPY.submit}
            </Button>
          </div>
          {error && (
            <span id={`${id}-msg`} role="alert" className="text-sm text-destructive">
              {error}
            </span>
          )}
          {/* Honeypot: invisible to people, left empty by them; bots tend to fill it. */}
          {open && (
            <div aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
              <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
          )}
        </form>
      )}
    </div>
  );
}
