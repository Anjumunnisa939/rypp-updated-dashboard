import { NextResponse } from "next/server";
import { CashfreeError, ORDER_ID_PATTERN, cashfreeFetch } from "../../../_lib/cashfree";

type OrderResponse = { order_id: string; order_status: string; order_amount: number };
type PaymentEntry = { cf_payment_id?: string | number; payment_status?: string };

/**
 * GET /api/cashfree/verify?order_id=...
 * Asks Cashfree directly whether the order was paid. The browser's own "payment finished"
 * signal is never trusted; this is the source of truth for marking a booking paid.
 */
export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("order_id") ?? "";
  if (!ORDER_ID_PATTERN.test(orderId)) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  try {
    const order = await cashfreeFetch<OrderResponse>(`/orders/${orderId}`);
    const paid = order.order_status === "PAID";

    let paymentId: string | undefined;
    if (paid) {
      const payments = await cashfreeFetch<PaymentEntry[]>(`/orders/${orderId}/payments`).catch(() => []);
      const ok = Array.isArray(payments) ? payments.find((p) => p.payment_status === "SUCCESS") : undefined;
      if (ok?.cf_payment_id !== undefined) paymentId = String(ok.cf_payment_id);
    }

    return NextResponse.json({ orderId, status: order.order_status, paid, amount: order.order_amount, paymentId });
  } catch (err) {
    if (err instanceof CashfreeError) {
      console.error(`[Cashfree] verify failed (${err.status} ${err.code ?? ""}): ${err.message}`);
      const status = err.status === 404 ? 404 : 502;
      return NextResponse.json({ error: status === 404 ? "Order not found." : err.message }, { status });
    }
    console.error("[Cashfree] verify unexpected error:", err);
    return NextResponse.json({ error: "Couldn't verify the payment." }, { status: 500 });
  }
}
