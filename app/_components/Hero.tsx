"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Bike, Calendar, ChevronDown, ChevronLeft, ChevronRight, Clock, MapPin, Search } from "lucide-react";
import { images } from "../_lib/images";
import { useAuth } from "../_context/AuthContext";
import { useLocation } from "../_context/LocationContext";

const slides = images.heroSlides;

const vehicleOptions = [
  { value: "all", label: "All Vehicles" },
  { value: "bike", label: "Bike" },
  { value: "car", label: "Car" },
  { value: "scooter", label: "Scooter" },
  { value: "ev", label: "EV" },
] as const;

function wishForHour(hour: number) {
  if (hour >= 5 && hour < 12) return { text: "Good Morning", icon: "☀️" };
  if (hour >= 12 && hour < 17) return { text: "Good Afternoon", icon: "☀️" };
  if (hour >= 17 && hour < 21) return { text: "Good Evening", icon: "🌆" };
  return { text: "Good Night", icon: "🌙" };
}

export function Hero() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { city, stateName, availableCities, setCity } = useLocation();
  const [slide, setSlide] = useState(0);
  const [wish, setWish] = useState(() => wishForHour(new Date().getHours()));
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [vehicle, setVehicle] = useState<(typeof vehicleOptions)[number]["value"]>("all");
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const vehicleRef = useRef<HTMLDivElement>(null);
  const vehicleLabel = vehicleOptions.find((option) => option.value === vehicle)?.label ?? "All Vehicles";

  const displayName = useMemo(() => {
    if (isAuthenticated && user) return user.name?.trim() || user.email.split("@")[0];
    return "Rider";
  }, [isAuthenticated, user]);

  useEffect(() => {
    const updateWish = () => setWish(wishForHour(new Date().getHours()));
    updateWish();
    const id = window.setInterval(updateWish, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setSlide((v) => (v + 1) % slides.length), 6500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!vehicleOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!vehicleRef.current?.contains(event.target as Node)) setVehicleOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setVehicleOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [vehicleOpen]);

  function go(delta: number) {
    setSlide((v) => (v + delta + slides.length) % slides.length);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (vehicle === "ev") params.set("fuel", "Electric");
    else if (vehicle !== "all") params.set("type", vehicle);
    if (pickupDate) params.set("pickup", pickupDate);
    if (pickupTime) params.set("time", pickupTime);
    const query = params.toString();
    router.push(query ? `/vehicles?${query}` : "/vehicles");
  }

  return (
    <section className="relative bg-white" aria-labelledby="hero-heading">
      <div className="relative overflow-hidden">
        <div className="relative aspect-[16/9] w-full bg-black sm:aspect-auto sm:min-h-[580px] lg:min-h-[640px]">
          {slides.map((src, index) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              className={`object-cover object-[100%_68%] transition-opacity duration-700 sm:object-[70%_45%] ${
                index === slide ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 via-black/35 to-black/10 sm:block" />

          <div className="absolute inset-x-0 bottom-28 z-10 hidden justify-center gap-2 sm:flex" role="tablist" aria-label="Hero slides">
            {slides.map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === slide ? "true" : undefined}
                onClick={() => setSlide(index)}
                className={`h-2.5 rounded-full transition ${index === slide ? "w-2.5 bg-brand" : "w-2.5 bg-white/70"}`}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 px-5 pb-8 pt-4 max-sm:bg-[#0b1119] sm:absolute sm:inset-0 sm:mx-auto sm:flex sm:max-w-[1328px] sm:flex-col sm:justify-center sm:px-8 sm:pb-28 sm:pt-16 lg:pb-32">
          <div className="mb-4 flex justify-center gap-2 sm:hidden" role="tablist" aria-label="Hero slides">
            {slides.map((src, index) => (
              <button
                key={`mobile-${src}`}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === slide ? "true" : undefined}
                onClick={() => setSlide(index)}
                className={`h-2.5 rounded-full transition ${index === slide ? "w-2.5 bg-brand" : "w-2.5 bg-white/70"}`}
              />
            ))}
          </div>
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-white/90 sm:text-[13px]" suppressHydrationWarning>
            {wish.text}
            <span aria-hidden>{wish.icon}</span>
          </p>
          <h1 id="hero-heading" className="mt-3 text-[32px] font-extrabold leading-[1.05] tracking-tight text-white sm:text-[56px] lg:text-[68px]">
            {displayName.split(" ")[0]}{" "}
            <span className="text-brand">{displayName.split(" ").slice(1).join(" ") || ""}</span>
          </h1>
          <p className="mt-3 text-[20px] font-semibold text-white sm:text-[28px]">Where would you ride today?</p>
          <p className="mt-3 max-w-[520px] text-[14px] text-white/85 sm:text-[16px]">
            Rent Bikes, Cars, Scooters &amp; EVs – Explore the Freedom of Travel
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(228,32,44,0.8)] transition hover:bg-brand-dark sm:mt-6"
          >
            Explore Now
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <p
          className="pointer-events-none absolute right-8 top-16 hidden -rotate-6 text-right font-script text-[42px] leading-[1.05] text-white drop-shadow-lg lg:block xl:right-16 xl:text-[52px]"
          aria-hidden
        >
          Ride
          <br />
          Your Way
          <span className="mt-1 block h-1 w-24 rounded-full bg-brand" />
        </p>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous slide"
          className="absolute left-3 top-[42%] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white sm:grid sm:left-5"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next slide"
          className="absolute right-3 top-[42%] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white sm:grid sm:right-5"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="relative z-10 mx-auto mt-4 max-w-[1180px] px-4 sm:-mt-14 sm:px-6">
        <form
          onSubmit={submitSearch}
          className="grid gap-3 rounded-[28px] border border-white/70 bg-[#ffffff] p-3 shadow-[0_24px_50px_-28px_rgba(11,17,25,0.45)] dark:border-white/15 dark:bg-[#141414] sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto] lg:items-center lg:gap-0 lg:rounded-full lg:p-2"
        >
          <label className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2 lg:border-r lg:border-line lg:py-1">
            <MapPin className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-ink dark:text-white">Pickup Location</span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-transparent text-[13px] text-muted outline-none dark:text-white/85"
              >
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                    {c === city && stateName ? `, ${stateName}` : ""}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2 lg:border-r lg:border-line lg:py-1">
            <Calendar className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-ink dark:text-white">Pickup Date</span>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full bg-transparent text-[13px] text-muted outline-none dark:text-white/85"
              />
            </span>
          </label>

          <label className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2 lg:border-r lg:border-line lg:py-1">
            <Clock className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-ink dark:text-white">Pickup Time</span>
              <input
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full bg-transparent text-[13px] text-muted outline-none dark:text-white/85"
              />
            </span>
          </label>

          <div className="relative flex min-w-0 items-center gap-3 rounded-2xl px-3 py-2 lg:py-1" ref={vehicleRef}>
            <Bike className="size-5 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-ink dark:text-white" id="hero-vehicle-label">
                Select Vehicle
              </span>
              <button
                type="button"
                aria-labelledby="hero-vehicle-label"
                aria-haspopup="listbox"
                aria-expanded={vehicleOpen}
                onClick={() => setVehicleOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-2 bg-transparent text-left text-[13px] text-muted outline-none dark:text-white/85"
              >
                <span className="truncate">{vehicleLabel}</span>
                <ChevronDown className={`size-4 shrink-0 transition-transform ${vehicleOpen ? "rotate-180" : ""}`} aria-hidden />
              </button>
            </span>
            {vehicleOpen && (
              <ul
                role="listbox"
                aria-labelledby="hero-vehicle-label"
                className="absolute inset-x-2 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-line bg-[#ffffff] py-1 shadow-[0_18px_40px_-24px_rgba(11,17,25,0.55)] dark:border-white/15 dark:bg-[#141414]"
              >
                {vehicleOptions.map((option) => {
                  const selected = option.value === vehicle;
                  return (
                    <li key={option.value} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          setVehicle(option.value);
                          setVehicleOpen(false);
                        }}
                        className={`flex w-full px-3 py-2.5 text-left text-[13px] transition ${
                          selected ? "bg-brand font-semibold text-white" : "text-ink hover:bg-brand/10 hover:text-brand dark:text-white/85 dark:hover:text-brand"
                        }`}
                      >
                        {option.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white transition hover:bg-brand-dark lg:ml-2"
          >
            <Search className="size-4" aria-hidden />
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
