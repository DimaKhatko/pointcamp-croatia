/**
 * Lead submission for the Croatia landing (standard S1, see CLAUDE.md).
 * POSTs the lead as JSON to the shared Make scenario `pointcamp-leads`. The webhook URL is
 * public by design (no secret in the client). Payload field names are fixed: the shared
 * scenario depends on them.
 *
 * Test visits never reach Meta Pixel / GA4: GTM fires the Meta «Lead» and GA4
 * «generate_lead» tags on the dataLayer event `lead_submit`, so it is not pushed when
 *   - `?test=1`: payload `test: true`; Make drops the lead right after the webhook
 *     (filter «Не тестова заявка»);
 *   - `?qa=1`: payload `test: false`; Make runs the full path (Telegram, sheet row,
 *     e-mail): mark that sheet row «Тест» afterwards.
 * `event_id`, `fbp`, `fbc`, `user_agent` prepare the Meta Conversions API: `event_id` is
 * also pushed with `lead_submit`, so a browser and a server event can be deduplicated.
 */

export const LANDING = "croatia";
export const WEBHOOK_URL = "https://hook.eu1.make.com/29wyg57rzqxtajir3fw537ce1vrs2ev2";

/** Wait before the single retry. */
const RETRY_DELAY_MS = 1500;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** Field values from the form (FormData names: name, phone, email, participant). */
export type LeadData = {
  name: string;
  phone: string;
  email: string;
  participant: string;
};

export type SendResult = { ok: true } | { ok: false; error: string };

type UtmKey = (typeof UTM_KEYS)[number];

/** Exactly the fields the Make scenario reads. */
type LeadPayload = LeadData &
  Record<UtmKey, string> & {
    landing: typeof LANDING;
    page_url: string;
    submitted_at: string;
    test: boolean;
    /** Shared with the `lead_submit` dataLayer push (browser/server dedup for CAPI). */
    event_id: string;
    /** Meta browser id: the `_fbp` cookie, or "". */
    fbp: string;
    /** Meta click id: the `_fbc` cookie, else built from `fbclid`, else "". */
    fbc: string;
    user_agent: string;
  };

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** True on a test visit (`?test=1` or `?qa=1`): no `lead_submit` is pushed. */
export function isTestVisit(params = new URLSearchParams(window.location.search)): boolean {
  return params.get("test") === "1" || params.get("qa") === "1";
}

function readCookie(name: string): string {
  const prefix = `${name}=`;
  for (const part of document.cookie.split(";")) {
    const cookie = part.trim();
    if (cookie.startsWith(prefix)) {
      try {
        return decodeURIComponent(cookie.slice(prefix.length));
      } catch {
        return cookie.slice(prefix.length);
      }
    }
  }
  return "";
}

function newEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** `_fbc` cookie, else the Meta format `fb.1.<ms>.<fbclid>` from the URL, else "". */
function metaClickId(params: URLSearchParams): string {
  const cookie = readCookie("_fbc");
  if (cookie) return cookie;
  const fbclid = params.get("fbclid");
  return fbclid ? `fb.1.${Date.now()}.${fbclid}` : "";
}

function buildPayload(data: LeadData, params: URLSearchParams): LeadPayload {
  const utm = Object.fromEntries(UTM_KEYS.map((key) => [key, params.get(key) ?? ""])) as Record<
    UtmKey,
    string
  >;
  return {
    landing: LANDING,
    name: data.name,
    phone: data.phone,
    email: data.email,
    participant: data.participant,
    page_url: window.location.href,
    ...utm,
    submitted_at: new Date().toISOString(),
    test: params.get("test") === "1",
    event_id: newEventId(),
    fbp: readCookie("_fbp"),
    fbc: metaClickId(params),
    user_agent: navigator.userAgent,
  };
}

/** One POST; resolves to an error message, or null when the response is 2xx. */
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

/**
 * Sends the lead: one POST, and on a network error or non-2xx one retry after 1500 ms.
 * Only after a confirmed 2xx, and never on a test visit, it pushes
 * { event: "lead_submit", event_id } to window.dataLayer.
 */
export async function submitLead(data: LeadData): Promise<SendResult> {
  if (typeof window === "undefined") {
    return { ok: false, error: "submitLead() needs a browser" };
  }

  const params = new URLSearchParams(window.location.search);
  const payload = buildPayload(data, params);
  const body = JSON.stringify(payload);

  let error = await post(body);
  if (error) {
    await delay(RETRY_DELAY_MS);
    error = await post(body);
  }
  if (error) return { ok: false, error };

  if (isTestVisit(params)) return { ok: true };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "lead_submit", event_id: payload.event_id });
  return { ok: true };
}
