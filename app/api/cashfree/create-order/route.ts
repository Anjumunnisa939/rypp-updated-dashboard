import { NextResponse } from "next/server";
import { CashfreeError, cashfreeConfig, cashfreeFetch } from "../../../_lib/cashfree";
import { computeTripPricing } from "../../../_lib/pricing";
import { vehiclesApi } from "../../../_lib/api/vehicles";
import { TIME_SLOTS } from "../../../_lib/vehiclesData";

type Body = {
  bookingId?: string | number;
  vehicleId?: string | number;
  trip?: { pickupDate?: string; pickupTime?: string; dropDate?: string; dropTime?: string };
  customer?: { name?: string; email?: string; phone?: string };
  method?: string;
};

type CreateOrderResponse = { order_id: string; payment_session_id: string; order_status: string };

// the page's payment-method choice narrows what Cashfree's checkout offers
const METHOD_FILTER: Record<string, string> = {
  upi: "upi",
  card: "cc,dc",
  netbanking: "nb",
  wallet: "app",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request.");
  }

  const bookingId = String(body.bookingId ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 20);
  const vehicleId = String(body.vehicleId ?? "");
  const name = body.customer?.name?.trim() ?? "";
  const email = body.customer?.email?.trim() ?? "";
  const phone = body.customer?.phone?.replace(/\D/g, "") ?? "";
  const trip = body.trip;

  if (!bookingId || !vehicleId) return bad("Missing booking details.");
  if (!/^[6-9]\d{9}$/.test(phone)) return bad("Enter a valid 10-digit mobile number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Enter a valid email address.");
  if (
    !trip?.pickupDate || !trip.dropDate || !trip.pickupTime || !trip.dropTime ||
    !ISO_DATE.test(trip.pickupDate) || !ISO_DATE.test(trip.dropDate) ||
    !TIME_SLOTS.includes(trip.pickupTime) || !TIME_SLOTS.includes(trip.dropTime)
  ) {
    return bad("Invalid trip dates.");
  }

  try {
    // The charged amount comes from the vehicle's price on our backend, never from the browser.
    const { vehicle } = await vehiclesApi.getVehicleById(vehicleId);
    const pricePerDay = Number(vehicle?.pricePerDay);
    if (!vehicle || !Number.isFinite(pricePerDay) || pricePerDay <= 0) return bad("Vehicle not found.", 404);

    const pricing = computeTripPricing(pricePerDay, {
      pickupDate: trip.pickupDate,
      pickupTime: trip.pickupTime,
      dropDate: trip.dropDate,
      dropTime: trip.dropTime,
    });
    if (pricing.hours <= 0) return bad("Drop must be after pickup.");

    const { mode } = cashfreeConfig();
    // unique per attempt so a retry after a failed/cancelled payment doesn't collide (Cashfree 409s on reuse)
    const orderId = `RYPP_${bookingId}_${Date.now().toString(36)}`.slice(0, 45);
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
    const returnUrl = `${siteUrl}/vehicles/${encodeURIComponent(vehicleId)}/book/return?order_id=${orderId}&booking=${bookingId}`;

    const order = await cashfreeFetch<CreateOrderResponse>("/orders", {
      method: "POST",
      body: {
        order_id: orderId,
        order_amount: pricing.total,
        order_currency: "INR",
        order_note: `RYPP rental: ${vehicle.name}`.slice(0, 200),
        customer_details: {
          customer_id: `cust_${bookingId}`.slice(0, 50),
          customer_name: name.length >= 3 ? name.slice(0, 100) : undefined,
          customer_email: email.slice(0, 100),
          customer_phone: phone,
        },
        order_meta: {
          return_url: returnUrl,
          ...(body.method && METHOD_FILTER[body.method] ? { payment_methods: METHOD_FILTER[body.method] } : {}),
        },
      },
    });

    return NextResponse.json({
      orderId: order.order_id,
      paymentSessionId: order.payment_session_id,
      amount: pricing.total,
      mode,
    });
  } catch (err) {
    if (err instanceof CashfreeError) {
      console.error(`[Cashfree] create-order failed (${err.status} ${err.code ?? ""}): ${err.message}`);
      return bad(err.message, err.status >= 500 || err.status === 401 ? 502 : 400);
    }
    console.error("[Cashfree] create-order unexpected error:", err);
    return bad("Couldn't start the payment. Please try again.", 500);
  }
}
