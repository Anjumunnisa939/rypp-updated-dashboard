// Server-side Cashfree Payments client. Only import this from route handlers / server code:
// it reads the secret key, which must never reach the browser (hence no NEXT_PUBLIC_ prefix).

const API_VERSION = "2026-01-01";

export type CashfreeMode = "production" | "sandbox";

export class CashfreeError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "CashfreeError";
    this.status = status;
    this.code = code;
  }
}

export function cashfreeConfig() {
  const appId = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!appId || !secret) {
    throw new CashfreeError("Payment gateway is not configured.", 500, "not_configured");
  }
  const mode: CashfreeMode = process.env.CASHFREE_ENV === "sandbox" ? "sandbox" : "production";
  const baseUrl = mode === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  return { appId, secret, mode, baseUrl };
}

/** Calls the Cashfree PG API and returns the parsed JSON, throwing CashfreeError on any non-2xx. */
export async function cashfreeFetch<T>(path: string, init: { method?: "GET" | "POST"; body?: unknown } = {}): Promise<T> {
  const { appId, secret, baseUrl } = cashfreeConfig();

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method: init.method ?? "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-api-version": API_VERSION,
        "x-client-id": appId,
        "x-client-secret": secret,
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new CashfreeError("Couldn't reach the payment gateway. Please try again.", 502, "network");
  }

  const data = (await res.json().catch(() => null)) as (T & { message?: string; code?: string; type?: string }) | null;
  if (!res.ok) {
    // never echo credentials; Cashfree's own message/code is safe and useful
    throw new CashfreeError(data?.message || `Payment gateway error (${res.status}).`, res.status, data?.code);
  }
  return data as T;
}

/** Cashfree order ids: 3-45 chars, alphanumerics / underscore / hyphen only. */
export const ORDER_ID_PATTERN = /^[A-Za-z0-9_-]{3,45}$/;
