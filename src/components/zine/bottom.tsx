import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo-pointcamp.svg";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Subscribe } from "@/components/landing/Subscribe";
import { submitLead } from "@/lib/submitLead";
import { TapField, useTapForm } from "@/lib/tap-field";
import { H2, Stamp, Wrap, zBtn } from "./ui";

/* ----------------------------------------------------------- Application form */

// Same rules and messages as the live form (src/components/landing/ApplicationForm.tsx).
const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Введіть ім'я (мінімум 2 символи)" })
    .max(80, { message: "Ім'я задовге" }),
  email: z
    .string()
    .trim()
    .min(1, { message: "Вкажіть e-mail" })
    .email({ message: "Некоректний e-mail" })
    .max(120),
  phone: z
    .string()
    .trim()
    .min(7, { message: "Вкажіть номер телефону" })
    .max(25)
    .regex(/^[+\d\s()-]+$/, { message: "Лише цифри, +, пробіли і дужки" }),
  participant: z.string().trim().min(1, { message: "Будь ласка, заповніть це поле." }).max(1000),
});
type FormValues = z.infer<typeof schema>;
type Status = "idle" | "sending" | "sent" | "error";

const TG_CONFIRM_LINK = "https://t.me/PointCampAdmin_Bot?start=6ac4bd10747f188b2b087050";
const TG_CHAT_LINK = "https://t.me/point_camp";

const FIELD =
  "h-12 rounded-lg border-[1.5px] border-zink bg-zsurface text-base shadow-none md:text-base";

/**
 * Lead form (S1): values go through submitLead to the Make webhook, `lead_submit`
 * only after a confirmed 2xx. Every text field is a TapField: no text <input> exists
 * until the visitor touches the form (in-app browsers autofill and scroll to them).
 */
export function ZForm() {
  const [status, setStatus] = useState<Status>("idle");
  const tap = useTapForm();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", participant: "" },
    mode: "onTouched",
  });

  const send = async (formData: FormData) => {
    const field = (key: string) => String(formData.get(key) ?? "").trim();
    setStatus("sending");
    const result = await submitLead({
      name: field("name"),
      phone: field("phone"),
      email: field("email"),
      participant: field("participant"),
    });
    if (result.ok) {
      setStatus("sent");
      toast.success("Заявку прийнято!", { description: "Зв'яжемося впродовж робочого дня." });
      form.reset();
    } else {
      setStatus("error");
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    // Submitted untouched: mount the fields so that the errors have something to point at.
    tap.openAll();
    const formData = new FormData(formElement);
    void form.handleSubmit(() => send(formData))(event);
  };
  const errors = form.formState.errors;

  return (
    <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-20 pb-16 md:pb-24">
      <Wrap className="max-w-[720px]">
        <div className="z-card relative rounded-[1.25rem] bg-zsurface p-5 md:p-9">
          <span
            aria-hidden
            className="z-tape z-tape-sun -top-3 left-1/2 -translate-x-1/2 -rotate-2"
          />
          <Stamp tone="purple">Заявка</Stamp>
          <H2 id="apply-heading">Забронюйте місце для дитини.</H2>
          <p className="mt-3 text-base leading-relaxed text-zmuted">
            Будь ласка, залиште контактні дані — зв'яжемося з вами впродовж робочого дня, щоб
            відповісти на питання й уточнити деталі.
          </p>

          {status === "sent" ? (
            <div
              role="status"
              aria-live="polite"
              className="z-card-sm mt-7 rounded-2xl bg-zmint/40 p-6 text-center"
            >
              <h3 className="text-2xl font-extrabold text-zink">Готово! Заявку отримали.</h3>
              <p className="mt-3 text-base text-zink/85">
                Отримайте підтвердження й деталі бронювання в Telegram.
              </p>
              <a
                href={TG_CONFIRM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className={`${zBtn("primary")} mt-5`}
              >
                Підтвердити в Telegram
              </a>
              <p className="mt-4 text-base text-zink/85">
                Зв'яжемося з вами впродовж робочого дня, щоб уточнити деталі.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className={`${zBtn("outline")} mt-5`}
              >
                Залишити ще одну заявку
              </button>
            </div>
          ) : status === "error" ? (
            <div role="alert" className="z-card-sm mt-7 rounded-2xl bg-zsunlight p-6 text-center">
              <h3 className="text-2xl font-extrabold text-zink">Не вдалося надіслати заявку</h3>
              <p className="mt-3 text-base text-zink/85">
                Спробуйте ще раз або напишіть нам у Telegram — відповімо швидко.
              </p>
              <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={TG_CHAT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={zBtn("primary")}
                >
                  Написати в Telegram
                </a>
                <button type="button" onClick={() => setStatus("idle")} className={zBtn("outline")}>
                  Спробувати ще раз
                </button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="mt-7 grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field id="name" label="Ім'я" error={errors.name?.message}>
                  <TapField
                    tap={tap}
                    as={Input}
                    className={FIELD}
                    closedClass="items-center py-1 whitespace-nowrap"
                    id="name"
                    autoComplete="name"
                    placeholder="Як до Вас звертатись"
                    aria-invalid={!!errors.name}
                    {...form.register("name")}
                  />
                </Field>
                <Field id="phone" label="Телефон" error={errors.phone?.message}>
                  <TapField
                    tap={tap}
                    as={Input}
                    className={FIELD}
                    closedClass="items-center py-1 whitespace-nowrap"
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+380 ..."
                    aria-invalid={!!errors.phone}
                    {...form.register("phone")}
                  />
                </Field>
              </div>
              <Field id="email" label="E-mail" error={errors.email?.message}>
                <TapField
                  tap={tap}
                  as={Input}
                  className={FIELD}
                  closedClass="items-center py-1 whitespace-nowrap"
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="ilovemykids@gmail.com"
                  aria-invalid={!!errors.email}
                  {...form.register("email")}
                />
              </Field>
              <Field
                id="participant"
                label="Інформація про учасника"
                error={errors.participant?.message}
              >
                <TapField
                  tap={tap}
                  as={Textarea}
                  className="min-h-[114px] rounded-lg border-[1.5px] border-zink bg-zsurface text-base shadow-none md:text-base"
                  closedClass="items-start py-2"
                  id="participant"
                  rows={4}
                  placeholder="Ім'я та вік дитини, рівень англійської, особливі побажання"
                  {...form.register("participant")}
                />
              </Field>
              <button
                type="submit"
                disabled={status === "sending"}
                className={`${zBtn("primary")} w-full disabled:opacity-70`}
              >
                {status === "sending" ? (
                  "Надсилаємо…"
                ) : (
                  <>
                    Забронювати <ArrowRight className="h-4 w-4" aria-hidden />
                  </>
                )}
              </button>
              <p className="text-center text-xs text-zmuted">
                Натискаючи кнопку, Ви погоджуєтесь з обробкою персональних даних.
              </p>
            </form>
          )}
        </div>
      </Wrap>
    </section>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-bold text-zink">
        {label}
        <span className="ml-1 text-destructive">*</span>
      </label>
      {children}
      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------- Footer */

const CONTACTS = [
  { href: "tel:+380992217373", label: "+38 099 221 73 73", Icon: Phone },
  { href: "tel:+380662217373", label: "+38 066 221 73 73", Icon: Phone },
  { href: "https://t.me/point_camp", label: "Telegram", Icon: Send },
  { href: "viber://chat?number=%2B380662217373", label: "Viber", Icon: MessageCircle },
  { href: "https://wa.me/+380662217373", label: "WhatsApp", Icon: MessageSquare },
  { href: "mailto:contact@pointcamp.com.ua", label: "contact@pointcamp.com.ua", Icon: Mail },
];
const SOCIALS = [
  { href: "https://facebook.com/pointcamp", label: "Facebook", Icon: Facebook },
  { href: "https://www.instagram.com/point_camp", label: "Instagram", Icon: Instagram },
  { href: "https://t.me/pointcamp", label: "Telegram-канал", Icon: Send },
];
const COL_TITLE = "text-[11px] font-bold uppercase tracking-[0.1em] text-zpurple";

export function ZFooter() {
  // Read after mount: a page built in one year and visited in another would mismatch on hydration.
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="border-t-[1.5px] border-zink bg-zsand/60 pb-28 pt-12 md:pb-12">
      <Wrap>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <img
              src={logo}
              alt="PointCamp"
              width={576}
              height={251}
              loading="lazy"
              className="-ml-2 h-14 w-auto"
            />
            <p className="mt-3 text-sm font-extrabold text-zpurple">
              Діти щасливі, батьки спокійні.
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-zmuted">
              Англомовний літній кемп у Хорватії для дітей і підлітків 8–17 років. 15 років турботи,
              тепла й справжнього літа.
            </p>
          </div>
          <div>
            <h3 className={COL_TITLE}>Контакти</h3>
            <ul className="mt-3">
              {CONTACTS.map(({ href, label, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    rel="noopener"
                    className="inline-flex min-h-10 items-center gap-2.5 text-[15px] font-bold text-zink underline-offset-4 hover:underline"
                  >
                    <Icon className="h-4 w-4 text-zpurple" aria-hidden /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={COL_TITLE}>Соцмережі</h3>
            <div className="mt-4 flex gap-3">
              {SOCIALS.map(({ href, label, Icon }) => (
                <a
                  key={href}
                  href={href}
                  aria-label={label}
                  rel="noopener"
                  className="z-press-sm grid h-11 w-11 place-items-center rounded-full bg-zsurface text-zink"
                >
                  <Icon className="h-[1.125rem] w-[1.125rem]" />
                </a>
              ))}
            </div>
            <h3 className={`${COL_TITLE} mt-8`}>Документи</h3>
            <ul className="mt-2">
              <li>
                <a
                  href="https://docs.google.com/document/d/1_Bo9ciNqSJoUgiO2fjNg5EcY4oSennpgkrK0b6R4_4o/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center text-[15px] text-zink underline underline-offset-4"
                >
                  Публічна оферта
                </a>
              </li>
              <li>
                <a
                  href="https://drive.google.com/file/d/1X53n_B0ZC4F87UTKorWTiP-pTQzzflGD/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center text-[15px] text-zink underline underline-offset-4"
                >
                  Обробка персональних даних
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className={COL_TITLE}>Інші програми</h3>
            <a
              href="https://japan.pointcamp.com.ua/"
              rel="noopener"
              className="mt-3 inline-flex min-h-10 items-center gap-2 text-[15px] font-bold text-zink underline underline-offset-4"
            >
              PointCamp Japan <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
        <Subscribe placement="footer" />
        <p className="mt-10 border-t-[1.5px] border-zink/20 pt-6 text-center text-xs text-zmuted">
          © <span className={year === null ? "invisible" : undefined}>{year ?? 2026}</span> Point
          Camp. Усі права захищені.
        </p>
      </Wrap>
    </footer>
  );
}
