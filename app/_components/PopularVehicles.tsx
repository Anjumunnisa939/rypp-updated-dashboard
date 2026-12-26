"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Heart, Star } from "lucide-react";
import { vehiclesApi } from "../_lib/api/vehicles";
import { ALL_VEHICLES, type Vehicle } from "../_lib/vehiclesData";
import { useLocation } from "../_context/LocationContext";
import { Container } from "./ui";

const inr = new Intl.NumberFormat("en-IN");

export function PopularVehicles() {
  const { city } = useLocation();
  const [vehicleList, setVehicleList] = useState<Vehicle[]>([]);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;
    vehiclesApi
      .getVehicles()
      .then((res) => {
        if (!isMounted) return;
        const apiVehicles = res.vehicles;
        if (apiVehicles.length >= 8) {
          setVehicleList(apiVehicles);
        } else {
          const seen = new Set(apiVehicles.map((v) => v.id));
          const extras = ALL_VEHICLES.filter((v) => !seen.has(v.id));
          setVehicleList([...apiVehicles, ...extras]);
        }
        setStatus("ready");
      })
      .catch(() => {
        if (!isMounted) return;
        setVehicleList(ALL_VEHICLES);
        setStatus("ready");
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const shown = useMemo(() => {
    const bikes = vehicleList.filter((v) => v.category === "bike");
    const others = vehicleList.filter((v) => v.category !== "bike");
    return [...bikes, ...others].slice(0, 8);
  }, [vehicleList]);

  function toggleWish(id: string) {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <section id="vehicles" className="bg-white py-8 sm:py-10" aria-labelledby="popular-vehicles">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <h2 id="popular-vehicles" className="flex items-center gap-2 text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
            <span className="h-6 w-1 rounded-full bg-brand" aria-hidden />
            Available Near You
          </h2>
          <Link href="/vehicles" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            View All <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <p className="mt-1 text-[13px] text-muted">Popular rides in {city}.</p>

        {status === "loading" ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <li key={n} className="overflow-hidden rounded-[22px] border border-line">
                <div className="aspect-[16/11] animate-pulse bg-line/70" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-line/80" />
                  <div className="h-10 animate-pulse rounded bg-line/70" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((v, index) => {
              const wished = wishlist.includes(v.id);
              const spec = v.fuelType === "Electric" ? "EV" : v.category === "car" ? "Car" : v.category === "scooter" ? "Scooter" : "Bike";
              return (
                <li
                  key={v.id}
                  className="group overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_10px_28px_-22px_rgba(11,17,25,0.45)]"
                >
                  <div className="relative aspect-[16/11] bg-surface">
                    <Link href={`/vehicles/${v.id}`} className="absolute inset-0">
                      <Image
                        src={v.image && v.image.trim() ? v.image.trim() : "/images/photos/v-himalayan.jpg"}
                        alt={v.name}
                        fill
                        sizes="(min-width: 1280px) 280px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    </Link>
                    {index % 2 === 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">
                        Popular
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWish(v.id)}
                      aria-pressed={wished}
                      aria-label={wished ? `Remove ${v.name} from wishlist` : `Save ${v.name}`}
                      className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white text-ink shadow-sm"
                    >
                      <Heart className={`size-4 ${wished ? "fill-brand text-brand" : ""}`} />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[16px] font-bold text-ink">
                      <Link href={`/vehicles/${v.id}`} className="hover:text-brand">
                        {v.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-[12px] text-muted">
                      {spec} • {v.fuelType}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-[12px] text-ink">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                      <span className="font-semibold">{v.rating.toFixed(1)}</span>
                      <span className="text-muted">({v.reviews}+)</span>
                    </p>
                    <p className="mt-3 text-[20px] font-bold text-brand">
                      ₹{inr.format(v.pricePerDay)}
                      <span className="text-sm font-medium text-muted">/day</span>
                    </p>
                    <Link
                      href={`/vehicles/${v.id}/book`}
                      className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-dark"
                    >
                      Book Now
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </section>
  );
}
