"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { Container } from "../../../../../_components/ui";
import { markBookingPaid, verifyCashfreeOrder } from "../../../../../_lib/payments";

type State =
  | { kind: "checking" }
  | { kind: "paid"; synced: boolean }
  | { kind: "unpaid"; status: string }
  | { kind: "error"; message: string };

const ORDER_ID = /^[A-Za-z0-9_-]{3,45}$/;

export function PaymentReturn({
  vehicleId,
  orderId,
  bookingId,
}: {
  vehicleId: string;
  orderId: string;
  bookingId: string;
}) {
  const validOrder = ORDER_ID.test(orderId);
  const [verified, setVerified] = useState<State>({ kind: "checking" });
  // a malformed link needs no network call, so it's derived rather than set from the effect
  const state: State = validOrder ? verified : { kind: "error", message: "This payment link isn't valid." };

  useEffect(() => {
    if (!validOrder) return;
    const setState = setVerified;
    let cancelled = false;
    (async () => {
      try {
        const result = await verifyCashfreeOrder(orderId);
        if (cancelled) return;
        if (!result.paid) {
          setState({ kind: "unpaid", status: result.status });
          return;
        }
        const synced = bookingId ? await markBookingPaid(bookingId, result) : false;
        if (!cancelled) setState({ kind: "paid", synced });
      } catch (err) {
        if (!cancelled) {
          setState({ kind: "error", message: err instanceof Error ? err.message : "Couldn't verify the payment." });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, bookingId, validOrder]);

  const tryAgain = `/vehicles/${encodeURIComponent(vehicleId)}/book`;

  return (
    <Container className="py-12 sm:py-20">
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] sm:p-8">
        {state.kind === "checking" && (
          <>
            <LoaderCircle className="mx-auto size-10 animate-spin text-brand" aria-hidden />
            <h1 className="mt-4 text-lg font-bold text-ink sm:text-xl">Confirming your payment…</h1>
            <p className="mt-1.5 text-[13px] text-muted">Please don&apos;t close this page.</p>
          </>
        )}

        {state.kind === "paid" && (
          <>
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
              <CircleCheck className="size-8" aria-hidden />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-ink sm:text-2xl">Payment received</h1>
            {bookingId && (
              <p className="mt-1.5 text-[13px] text-muted">
                Booking reference <span className="font-mono font-bold text-brand">RYPP-{bookingId}</span>
              </p>
            )}
            {!state.synced && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
                Your payment went through, but we couldn&apos;t update the booking just now. Don&apos;t pay again. Our team
                will confirm it shortly, or contact support with your reference.
              </p>
            )}
            <Link
              href="/vehicles"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-[13px] font-semibold text-white sm:text-sm"
            >
              Browse More Vehicles <ArrowRight className="size-4" aria-hidden />
            </Link>
          </>
        )}

        {(state.kind === "unpaid" || state.kind === "error") && (
          <>
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-red-50 text-brand">
              <CircleX className="size-8" aria-hidden />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-ink sm:text-2xl">
              {state.kind === "unpaid" ? "Payment not completed" : "Couldn't confirm payment"}
            </h1>
            <p className="mt-1.5 text-[13px] text-muted">
              {state.kind === "unpaid"
                ? "We didn't receive a successful payment, so you haven't been charged."
                : state.message}
            </p>
            <Link
              href={tryAgain}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-[13px] font-semibold text-white sm:text-sm"
            >
              Try Again <ArrowRight className="size-4" aria-hidden />
            </Link>
          </>
        )}
      </div>
    </Container>
  );
}
