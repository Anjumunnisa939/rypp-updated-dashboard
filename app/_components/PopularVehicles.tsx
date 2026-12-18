"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { vehiclesApi } from "../_lib/api/vehicles";
import type { Vehicle } from "../_lib/vehiclesData";
import { Container, ViewAll } from "./ui";

type Tab = "bike" | "scooter" | "car";

const tabs: { id: Tab; label: string }[] = [
  { id: "bike", label: "Bikes" },
  { id: "scooter", label: "Scooters" },
  { id: "car", label: "Cars" },
];

const categoryBadge: Record<Tab, string> = {
  bike: "Bike",
  scooter: "Scooter",
  car: "Car",
};

const inr = new Intl.NumberFormat("en-IN");

export function PopularVehicles() {
  // null = the mixed lineup shown on first load
  const [tab, setTab] = useState<Tab | null>(null);
  const [vehicleList, setVehicleList] = useState<Vehicle[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let isMounted = true;
    vehiclesApi
      .getVehicles()
      .then((res) => {
        if (isMounted) {
          console.log("%c[PopularVehicles] Loaded DB Vehicles:", "color: #10b981; font-weight: bold;", res.vehicles);
          setVehicleList(res.vehicles);
          setStatus("ready");
        }
      })
      .catch((err) => {
        console.error("[PopularVehicles] Failed to fetch vehicles from DB:", err);
        if (isMounted) setStatus("error");
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const shown = tab
    ? vehicleList.filter((v) => v.category === tab)
    : vehicleList.some((v) => v.featured)
      ? vehicleList.filter((v) => v.featured)
      : vehicleList;

  return (
    <section id="vehicles" className="pb-14 pt-2 sm:pb-16 lg:pb-20" aria-labelledby="popular-vehicles">
      <Container>
        <div className="flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="popular-vehicles" className="page-typewriter text-[26px] font-bold leading-none tracking-tight text-ink sm:text-[32px]">
              Popular Vehicles
            </h2>
            <p className="mt-2 text-sm text-muted">Daily rates from the live fleet. Pick a ride, then book or read the spec sheet.</p>
          </div>
          <ViewAll href="/vehicles" />
        </div>

        <div role="group" aria-label="Vehicle type" className="mt-4 flex gap-2 overflow-x-auto scrollbar-none">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                tab === t.id
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink/75 hover:border-ink/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {status === "loading" ? (
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
            {[0, 1, 2].map((n) => (
              <li key={n} className="overflow-hidden rounded-2xl border border-line">
                <div className="aspect-[16/10] animate-pulse bg-line/70" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-line/80" />
                  <div className="h-10 animate-pulse rounded bg-line/70" />
                </div>
              </li>
            ))}
          </ul>
        ) : status === "error" && shown.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-line px-5 py-10 text-center">
            <p className="text-sm text-muted">The fleet couldn&rsquo;t be loaded just now.</p>
            <Link href="/vehicles" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
              Open the vehicles page <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : shown.length === 0 ? (
          <p className="mt-8 text-sm text-muted">
            Nothing in this category right now.{" "}
            <Link href="/vehicles" className="font-semibold text-accent hover:underline">
              Browse the full fleet
            </Link>
            .
          </p>
        ) : (
          <ul className="reveal-stagger mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((v) => (
              <li
                key={v.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_-20px_rgba(11,17,25,0.4)] transition-[border-color,box-shadow] duration-300 hover:border-accent/30 hover:shadow-[0_16px_32px_-22px_rgba(11,17,25,0.45)]"
              >
                <Link
                  href={`/vehicles/${v.id}`}
                  className="relative m-2 mb-0 block aspect-[16/10] overflow-hidden rounded-xl border border-line bg-surface"
                >
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink">
                    {categoryBadge[v.category]}
                  </span>
                  <Image
                    src={v.image && v.image.trim() ? v.image.trim() : "/images/photos/v-himalayan.jpg"}
                    alt={v.name || "Vehicle"}
                    fill
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{v.brand}</p>
                  <h3 className="mt-1 text-[17px] font-bold leading-snug text-ink">
                    <Link href={`/vehicles/${v.id}`} className="transition-colors hover:text-accent">
                      {v.name}
                    </Link>
                  </h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
                    <span className="inline-flex items-center gap-1 text-ink">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                      <span className="font-semibold">{v.rating.toFixed(1)}</span>
                    </span>
                    <span>({v.reviews} reviews)</span>
                    <span aria-hidden>·</span>
                    <span>{v.fuelType}</span>
                    <span aria-hidden>·</span>
                    <span>{v.transmission}</span>
                  </p>
                  <p className="mt-4 text-[20px] font-bold tracking-tight text-ink">
                    ₹{inr.format(v.pricePerDay)}
                    <span className="text-sm font-medium text-muted"> / day</span>
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      href={`/vehicles/${v.id}`}
                      className="inline-flex items-center justify-center rounded-md border border-line px-3 py-2.5 text-center text-[13px] font-semibold text-ink transition hover:border-ink"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/vehicles/${v.id}/book`}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-brand px-3 py-2.5 text-center text-[13px] font-semibold text-white transition hover:bg-brand-dark active:translate-y-px"
                    >
                      Book Now
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
