/**
 * Newsletter subscription (decision 15.12.2026, project doc `claude/email-subscribe-brief.md`).
 * The e-mail goes to the same Make webhook as the leads (`pointcamp-leads`, scenario
 * «Integration Webhooks»); `kind: "subscribe"` sends it down the router's first route
 * («Підписка на розсилку»): a row in the «Подписки» sheet of «Заявки 2026-2027», then the
 * SendPulse book 89689001 «PointCamp — розсилка». Leads never carry `kind`, so they keep
 * their route. No double opt-in and no consent checkbox (Dima, 15.12.2026).
 *
 * After a confirmed 2xx, and never on a test visit, it pushes
 * { event: "newsletter_subscribe", placement } to window.dataLayer: GTM sends it to GA4
 * only (never a Meta «Lead»).
 * Test visits: `?test=1` → payload `test: true`, Make drops it; `?qa=1` → `test: false`,
 * the row is written (mark it «тест»), no dataLayer push.
 */
import { isTestVisit, LANDING, WEBHOOK_URL } from "./submitLead";

/** Programme name as the subscriber sees it; `program` column of the «Подписки» sheet. */
export const SUBSCRIBE_PROGRAM = "Хорватія";

/** Where on the page the form sits: `price` (after the price block) or `footer`. */
export type SubscribePlacement = "price" | "footer";

export type SubscribeResult = { ok: true } | { ok: false; error: string };

const RETRY_DELAY_MS = 1500;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function post(body: string): Promise<string | null> {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    return response.ok ? null : `HTTP ${response.status}`;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** One POST, one retry after 1500 ms on a network error or non-2xx. */
export async function submitSubscribe(
  email: string,
  placement: SubscribePlacement,
): Promise<SubscribeResult> {
  if (typeof window === "undefined") return { ok: false, error: "needs a browser" };

  const params = new URLSearchParams(window.location.search);
  const body = JSON.stringify({
    kind: "subscribe",
    landing: LANDING,
    program: SUBSCRIBE_PROGRAM,
    placement,
    email,
    page_url: window.location.href,
    ...Object.fromEntries(UTM_KEYS.map((key) => [key, params.get(key) ?? ""])),
    submitted_at: new Date().toISOString(),
    test: params.get("test") === "1",
  });

  let error = await post(body);
  if (error) {
    await delay(RETRY_DELAY_MS);
    error = await post(body);
  }
  if (error) return { ok: false, error };

  if (!isTestVisit(params)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "newsletter_subscribe", placement });
  }
  return { ok: true };
}
