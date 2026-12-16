
import Image from "next/image";
import Link from "next/link";
import { Play, ArrowRight } from "lucide-react";
import { images } from "../_lib/images";
import {
  TrustPeople,
  TrustShield,
  TrustSupport,
  TrustVehicles,
} from "./Icons";
import { RedButton } from "./ui";

const trust = [
  { icon: TrustPeople, top: "Trusted by", bottom: "10K+ Riders" },
  { icon: TrustVehicles, top: "Wide Range", bottom: "of Vehicles" },
  { icon: TrustShield, top: "Safe & Secure", bottom: "Rentals" },
  { icon: TrustSupport, top: "24/7", bottom: "Support" },
];

export function Hero() {
  return (
    <section
      className="overflow-hidden bg-[#f6f4f1]"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-stretch">

        {/* Hero Content */}
        <div className="order-2 flex flex-col justify-center px-5 py-10 sm:px-8 sm:py-14 lg:order-1 lg:py-16 lg:pl-[max(1.25rem,calc((100vw-1328px)/2))] lg:pr-12">

          <div className="max-w-[540px]">

            {/* Eyebrow */}
            <p className="animate-[fadeUp_0.7s_ease-out_both] text-[11px] font-semibold uppercase tracking-[0.22em] text-muted sm:text-xs">
              Explore. Ride. Belong.
            </p>

            {/* Heading */}
            <h1
              id="hero-heading"
              className="mt-3 animate-[fadeUp_0.8s_0.15s_ease-out_both] text-[32px] font-extrabold leading-[1.08] tracking-tight text-ink min-[400px]:text-[38px] sm:mt-4 sm:text-[52px] lg:text-[58px]"
            >
              India's Next Gen
              <span className="mt-1 block bg-gradient-to-r from-brand via-[#f07854] to-brand bg-clip-text text-transparent">
                Vehicle Rental Platform
              </span>
            </h1>

            {/* Description */}
            <p className="mt-4 max-w-[440px] animate-[fadeUp_0.8s_0.3s_ease-out_both] text-[15px] leading-7 text-ink/80 sm:mt-5 sm:text-lg sm:leading-8">
              Bikes, scooters and cars for every journey.
              Affordable, flexible, and ready when you are.
            </p>

            {/* Buttons */}
            <div className="mt-6 flex animate-[fadeUp_0.8s_0.45s_ease-out_both] flex-wrap items-center gap-x-5 gap-y-4 sm:mt-8">

              <div className="transition-transform duration-300 hover:-translate-y-1">
                <RedButton href="/vehicles">
                  Book Your Ride
                </RedButton>
              </div>

              <Link
                href="#how-it-works"
                className="group inline-flex items-center gap-3"
              >
                <span className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition-all duration-300 group-hover:scale-110 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                  <Play className="size-4 fill-current" aria-hidden />
                </span>

                <span className="text-left text-[13px] font-semibold leading-tight text-ink">
                  How it works
                  <span className="block font-normal text-muted">
                    Four steps
                  </span>
                </span>

                <ArrowRight className="size-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </div>
          </div>

          {/* Trust Indicators */}
          <ul className="mt-8 grid max-w-[560px] grid-cols-2 gap-x-4 gap-y-5 border-t border-ink/10 pt-6 sm:mt-10 sm:grid-cols-4 sm:gap-x-3">

            {trust.map(({ icon: Icon, top, bottom }, index) => (
              <li
                key={top}
                style={{ animationDelay: `${0.6 + index * 0.12}s` }}
                className="flex min-w-0 animate-[fadeUp_0.7s_ease-out_both] items-center gap-2.5"
              >
                <span className="grid size-9 shrink-0 place-items-center text-brand transition-transform duration-300 hover:-translate-y-1 hover:scale-110">
                  <Icon className="h-full max-w-full" />
                </span>

                <span className="min-w-0 text-[12px] leading-tight text-ink sm:text-[13px]">
                  <span className="block font-semibold">{top}</span>
                  <span className="block text-muted">{bottom}</span>
                </span>
              </li>
            ))}

          </ul>
        </div>

        {/* Hero Image */}
        <div className="group relative order-1 min-h-[240px] overflow-hidden sm:min-h-[340px] lg:order-2 lg:min-h-[620px]">

          <Image
            src={images.hero}
            alt="Vehicle rental experience"
            fill
            priority
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="object-cover object-[72%_42%] transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          />

          {/* Image Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Floating Image Label */}
          <div className="absolute bottom-5 left-5 rounded-xl border border-white/30 bg-black/35 px-4 py-3 text-white opacity-0 shadow-lg backdrop-blur-md animate-[fadeUp_0.8s_0.8s_ease-out_forwards] sm:bottom-8 sm:left-8">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
              Your journey starts here
            </p>
            <p className="mt-1 text-sm font-semibold">
              Ride beyond limits.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
