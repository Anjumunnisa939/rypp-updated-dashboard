// Browser-side Cashfree helpers: create an order, open checkout, verify, and sync the booking.
import { load } from "@cashfreepayments/cashfree-js";
import { bookingsApi } from "./api/bookings";
import type { Trip } from "./pricing";

export type CreatedOrder = {
  orderId: string;
  paymentSessionId: string;
  amount: number;
  mode: "production" | "sandbox";
};

export type VerifiedOrder = {
  orderId: string;
  status: string;
  paid: boolean;
  amount?: number;
  paymentId?: string;
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Couldn't start the payment. Please try again.");
  return data as T;
}

export function createCashfreeOrder(input: {
  bookingId: string | number;
  vehicleId: string | number;
  trip: Trip;
  customer: { name: string; email: string; phone: string };
  method: string;
}) {
  return postJson<CreatedOrder>("/api/cashfree/create-order", input);
}

/** Opens Cashfree's checkout as an on-page popup. Resolves when it closes; always verify afterwards. */
export async function openCashfreeCheckout(order: CreatedOrder): Promise<void> {
  const cashfree = await load({ mode: order.mode });
  if (!cashfree) throw new Error("Couldn't load the payment window. Check your connection and try again.");
  await cashfree.checkout({ paymentSessionId: order.paymentSessionId, redirectTarget: "_modal" });
}

export async function verifyCashfreeOrder(orderId: string): Promise<VerifiedOrder> {
  const res = await fetch(`/api/cashfree/verify?order_id=${encodeURIComponent(orderId)}`, { cache: "no-store" });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Couldn't verify the payment.");
  return data as VerifiedOrder;
}

/**
 * Records a verified payment on the booking. Returns false (instead of throwing) when the backend
 * rejects the update, so the caller can tell the customer their payment went through regardless.
 */
export async function markBookingPaid(bookingId: string | number, order: VerifiedOrder): Promise<boolean> {
  try {
    await bookingsApi.updatePaymentStatus(bookingId, "paid", order.paymentId ?? order.orderId);
  } catch (err) {
    console.error("[Payments] Couldn't record payment on booking:", err);
    return false;
  }
  // Booking status stays Pending: the vehicle owner approves it (the backend has no "confirmed" status).
  return true;
}
