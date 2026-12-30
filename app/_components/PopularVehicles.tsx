"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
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
  const scrollerRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef({ active: false, pointerId: -1, startX: 0, scrollLeft: 0, moved: false });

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

  useEffect(() => {
    try {
      const saved = localStorage.getItem("rypp-wishlist");
      if (!saved) return;
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string")) {
        setWishlist(parsed);
      }
    } catch {
      /* ignore unreadable saved likes */
    }
  }, []);

  function toggleWish(id: string) {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("rypp-wishlist", JSON.stringify(next));
      } catch {
        /* ignore storage write failures */
      }
      return next;
    });
  }

  function scrollByCard(direction: number) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelector("li");
    const amount = card ? card.getBoundingClientRect().width + 16 : 300;
    scroller.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  function onPointerDown(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("button, a")) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: scroller.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLUListElement>) {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const delta = event.clientX - dragRef.current.startX;
    if (!dragRef.current.moved && Math.abs(delta) > 6) {
      dragRef.current.moved = true;
      scrollerRef.current.setPointerCapture(dragRef.current.pointerId);
    }
    if (dragRef.current.moved) {
      scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - delta;
    }
  }

  function onPointerUp(event: PointerEvent<HTMLUListElement>) {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (scrollerRef.current?.hasPointerCapture(event.pointerId)) {
      scrollerRef.current.releasePointerCapture(event.pointerId);
    }
    if (dragRef.current.moved) {
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 0);
    }
  }

  function onClickCapture(event: MouseEvent<HTMLUListElement>) {
    if (!dragRef.current.moved) return;
    event.preventDefault();
    event.stopPropagation();
    dragRef.current.moved = false;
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

        <div className="relative mt-6">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous rides"
            className="absolute -left-2 top-[38%] z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-md transition hover:border-brand hover:text-brand sm:grid"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next rides"
            className="absolute -right-2 top-[38%] z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-md transition hover:border-brand hover:text-brand sm:grid"
          >
            <ChevronRight className="size-5" />
          </button>

        {status === "loading" ? (
          <ul className="flex gap-4 overflow-x-scroll pb-3 scrollbar-visible sm:overflow-x-auto sm:pb-2 sm:scrollbar-none" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <li key={n} className="w-[82vw] shrink-0 overflow-hidden rounded-[22px] border border-line sm:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-3rem)/4)]">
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
          <ul
            ref={scrollerRef}
            className="flex cursor-grab gap-4 overflow-x-scroll overscroll-x-contain pb-3 snap-x snap-mandatory scrollbar-visible touch-pan-x active:cursor-grabbing sm:overflow-x-auto sm:pb-2 sm:scrollbar-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={onClickCapture}
          >
            {shown.map((v, index) => {
              const wished = wishlist.includes(v.id);
              const spec = v.fuelType === "Electric" ? "EV" : v.category === "car" ? "Car" : v.category === "scooter" ? "Scooter" : "Bike";
              return (
                <li
                  key={v.id}
                  className="group w-[82vw] shrink-0 snap-start overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_10px_28px_-22px_rgba(11,17,25,0.45)] sm:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-3rem)/4)]"
                >
                  <div className="relative aspect-[16/11] bg-surface">
                    <Link href={`/vehicles/${v.id}`} className="absolute inset-0">
                      <Image
                        src={v.image && v.image.trim() ? v.image.trim() : "/images/photos/v-himalayan.jpg"}
                        alt={v.name}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 82vw"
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
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        toggleWish(v.id);
                      }}
                      aria-pressed={wished}
                      aria-label={wished ? `Remove ${v.name} from wishlist` : `Save ${v.name}`}
                      className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full bg-white text-ink shadow-sm"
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
        </div>
      </Container>
    </section>
  );
}
