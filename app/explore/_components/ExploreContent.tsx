"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { images } from "../../_lib/images";

const filters = [
  { id: "for-you", label: "For You" },
  { id: "mountain", label: "Mountain" },
  { id: "adventure", label: "Adventure" },
  { id: "city", label: "City" },
  { id: "self-drive", label: "Self-drive" },
  { id: "week", label: "7-day" },
  { id: "offer", label: "First ride offer" },
] as const;

const cards = [
  {
    title: "Mountain rides",
    meta: "Hills · 12 rides",
    image: images.destinations.manali,
    href: "/vehicles?type=bike",
    tags: ["for-you", "mountain"],
  },
  {
    title: "Adventure bikes",
    meta: "Trails · 9 rides",
    image: images.categories.bikes,
    href: "/vehicles?type=bike",
    tags: ["for-you", "adventure", "mountain"],
  },
  {
    title: "City scooters",
    meta: "Daily · 16 rides",
    image: images.categories.scooters,
    href: "/vehicles?type=scooter",
    tags: ["for-you", "city"],
  },
  {
    title: "Self-drive cars",
    meta: "Road trips · 11 rides",
    image: images.categories.cars,
    href: "/vehicles?type=car",
    tags: ["for-you", "self-drive"],
  },
  {
    title: "7-day bookings",
    meta: "Save more · weekly",
    image: images.destinations.goa,
    href: "/vehicles",
    tags: ["for-you", "week"],
  },
  {
    title: "First ride offer",
    meta: "New riders · deal",
    image: images.redMountains,
    href: "/vehicles",
    tags: ["for-you", "offer"],
  },
];

export function ExploreContent() {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("for-you");
  const shown = useMemo(() => cards.filter((card) => card.tags.includes(filter)), [filter]);

  return (
    <div className="bg-[#1a0d12] text-white">
      <div className="mx-auto max-w-[1328px] px-5 pb-8 pt-8 sm:px-8">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                filter === item.id ? "bg-white text-ink" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {shown.map((card) => (
            <li key={card.title}>
              <Link href={card.href} className="group relative block h-[180px] overflow-hidden rounded-2xl sm:h-[210px]">
                <Image src={card.image} alt="" fill sizes="(min-width: 1280px) 200px, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                  Ride
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <h2 className="text-[15px] font-bold">{card.title}</h2>
                  <p className="text-[11px] text-white/80">{card.meta}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <section className="relative min-h-[420px] overflow-hidden">
        <Image src={images.hero} alt="" fill sizes="100vw" className="object-cover object-[70%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/20" />
        <div className="relative mx-auto flex min-h-[420px] max-w-[1328px] flex-col justify-center px-5 py-16 sm:px-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/70">Ride · Car · Rentals</p>
          <h1 className="mt-3 max-w-xl text-[40px] font-extrabold leading-[1.05] sm:text-[56px]">
            Find Your
            <span className="block text-brand">Perfect Ride</span>
          </h1>
          <p className="mt-4 max-w-lg text-[15px] text-white/85">
            Choose from a wide range of bikes, scooters and cars for every journey. Affordable. Flexible. Reliable.
          </p>
          <Link
            href="/vehicles"
            className="mt-6 inline-flex w-fit rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Browse vehicles
          </Link>
        </div>
        <p className="pointer-events-none absolute right-8 top-16 hidden -rotate-6 text-right font-script text-[40px] leading-[1.05] text-white lg:block" aria-hidden>
          Ride
          <br />
          Explore
          <br />
          Belong
        </p>
      </section>
    </div>
  );
}
