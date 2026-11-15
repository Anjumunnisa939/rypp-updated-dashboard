// Trip pricing shared by the booking page (display) and the Cashfree order route (the amount
// actually charged), so the two can never disagree.
import { SERVICE_FEE } from "./vehiclesData";

export type Trip = { pickupDate: string; pickupTime: string; dropDate: string; dropTime: string };

/** "2026-09-15" + "10:00 AM" -> local Date, or null when either part is malformed */
export function toDateTime(iso: string, time: string): Date | null {
  if (!iso || !time || typeof iso !== "string" || typeof time !== "string") return null;
  const parts = iso.split("-");
  if (parts.length !== 3) return null;
  const [y, m, d] = parts.map(Number);
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!y || !m || !d || !match) return null;
  let h = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") h += 12;
  return new Date(y, m - 1, d, h, Number(match[2]));
}

export function computeTripPricing(pricePerDay: number, trip: Trip) {
  const start = toDateTime(trip.pickupDate, trip.pickupTime);
  const end = toDateTime(trip.dropDate, trip.dropTime);
  const hours = start && end ? Math.round((end.getTime() - start.getTime()) / 3_600_000) : 0;
  const days = Math.max(1, Math.ceil(hours / 24));
  const subtotal = pricePerDay * days;
  return { start, end, hours, days, subtotal, total: subtotal + SERVICE_FEE };
}
