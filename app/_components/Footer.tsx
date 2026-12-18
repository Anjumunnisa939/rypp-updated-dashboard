"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUp, Bike, Check, Mail, MapPin, Phone, Send } from "lucide-react";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon, YoutubeIcon } from "./SocialIcons";
import { Container } from "./ui";
import { useLocation } from "../_context/LocationContext";

const quick = [
  { label: "Home", href: "/" },
  { label: "Vehicles", href: "/#vehicles" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
  { label: "Career", href: "/#contact" },
  { label: "Contact", href: "/#contact" },
];
const support = ["Help Center", "Booking Guide", "Cancellation Policy", "Terms & Conditions", "Privacy Policy"];
const socials = [
  { label: "LinkedIn", Icon: LinkedinIcon },
  { label: "Instagram", Icon: InstagramIcon },
  { label: "X", Icon: XIcon },
  { label: "Facebook", Icon: FacebookIcon },
  { label: "YouTube", Icon: YoutubeIcon },
];

const colTitle = "text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50";
const link = "group/link inline-flex items-center gap-1.5 text-[13px] text-white/75 transition-colors hover:text-white";

export function Footer() {
  const [done, setDone] = useState(false);
  const { city, setCity, availableCities } = useLocation();

  function subscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDone(true);
    e.currentTarget.reset();
  }

  return (
    <footer id="contact" className="relative overflow-hidden bg-ink text-white">
      <Container className="relative">
        {/* ride banner */}
        <div className="relative mt-10 grid gap-6 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:mt-14 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:p-10">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-white/80">
              <MapPin className="size-3.5 text-blue-300" aria-hidden />
              Riding in <span className="font-semibold text-white">{city}</span>
            </p>
            <h2 className="mt-4 text-[24px] font-bold leading-tight tracking-tight sm:text-[30px] lg:text-[36px]">
              Your next ride is a few taps away.
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/65 sm:text-sm">
              Pick a bike, scooter or car, choose your dates and you&rsquo;re set. Questions? Our team picks up the phone.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 min-[420px]:flex-row md:flex-col lg:flex-row">
            <Link
              href="/vehicles"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-dark active:translate-y-px"
            >
              Browse vehicles
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a
              href="tel:+919876543210"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-6 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/[0.06]"
            >
              <Phone className="size-4" aria-hidden />
              Call support
            </a>
          </div>
        </div>

        {/* road divider: lane markings scroll past a parked bike */}
        <div aria-hidden className="relative my-10 flex items-center gap-3 sm:my-12">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-blue-300">
            <Bike className="size-4" />
          </span>
          <div className="relative h-6 flex-1 overflow-hidden rounded-full bg-white/[0.04]">
            <div className="road-lane absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2" />
          </div>
          <span className="size-2 shrink-0 rounded-full bg-blue-300" />
        </div>

        {/* phones: brand, then link lists side by side, then contact + newsletter; desktop: 5 columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-10 sm:grid-cols-3 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1.1fr_1.4fr] lg:gap-10 lg:pb-12">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo light />
            <p className="mt-3 max-w-[240px] text-[13px] leading-relaxed text-white/70">
              India&rsquo;s smart mobility platform for bikes, scooters and cars.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {socials.map(({ label, Icon }) => (
                <li key={label}>
                  <Link
                    href="#contact"
                    aria-label={label}
                    className="grid size-10 place-items-center rounded-xl border border-white/15 text-white/80 transition duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-[#fff] hover:text-[#0b1119]"
                  >
                    <Icon className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Quick links">
            <h3 className={colTitle}>Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {quick.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={link}>
                    <span className="h-px w-0 bg-blue-300 transition-all duration-300 group-hover/link:w-3" aria-hidden />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support">
            <h3 className={colTitle}>Support</h3>
            <ul className="mt-4 space-y-2.5">
              {support.map((l) => (
                <li key={l}>
                  <Link href="#contact" className={link}>
                    <span className="h-px w-0 bg-blue-300 transition-all duration-300 group-hover/link:w-3" aria-hidden />
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 sm:col-span-1">
            <h3 className={colTitle}>Contact</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <a href="tel:+919876543210" className="group flex items-center gap-3 rounded-xl p-1.5 -m-1.5 text-[13px] text-white/80 transition hover:bg-white/[0.05] hover:text-white">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-blue-300">
                    <Phone className="size-3.5" aria-hidden />
                  </span>
                  +91 98765 43210
                </a>
              </li>
              <li>
                <a href="mailto:hello@rypp.in" className="group flex items-center gap-3 rounded-xl p-1.5 -m-1.5 text-[13px] text-white/80 transition hover:bg-white/[0.05] hover:text-white">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-blue-300">
                    <Mail className="size-3.5" aria-hidden />
                  </span>
                  hello@rypp.in
                </a>
              </li>
              <li className="flex items-center gap-3 p-1.5 -m-1.5 text-[13px] text-white/80">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-blue-300">
                  <MapPin className="size-3.5" aria-hidden />
                </span>
                Bengaluru, India
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h3 className={colTitle}>Newsletter</h3>
            <p className="mt-4 text-[13px] text-white/75">Offers and new cities, straight to your inbox.</p>
            <form
              onSubmit={subscribe}
              className="mt-3 flex max-w-md items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-1.5 transition-colors focus-within:border-white/35 lg:max-w-none"
            >
              <label htmlFor="newsletter" className="sr-only">Email address</label>
              <input
                id="newsletter"
                type="email"
                required
                placeholder="you@example.com"
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-white placeholder:text-white/45 focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#fff] text-[#0b1119] transition hover:bg-blue-100"
              >
                {done ? <Check className="size-4" aria-hidden /> : <Send className="size-4" aria-hidden />}
              </button>
            </form>
            <p role="status" className="mt-2 min-h-4 text-[12px] text-blue-200">
              {done ? "Thanks for subscribing!" : ""}
            </p>
          </div>
        </div>

        {/* cities: picking one updates the rental city used across the site */}
        <div className="border-t border-white/10 py-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
            <h3 className={`${colTitle} shrink-0`}>Choose your city</h3>
            <ul className="flex flex-wrap gap-2">
              {availableCities.map((c) => {
                const active = c.toLowerCase() === city.toLowerCase();
                return (
                  <li key={c}>
                    <button
                      type="button"
                      onClick={() => setCity(c)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
                        active
                          ? "border-white bg-[#fff] text-[#0b1119]"
                          : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"
                      }`}
                    >
                      {c}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-center text-[12px] text-white/60 sm:flex-row sm:text-left">
          <p>&copy; 2026 RYPP. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
            <Link href="/api-tester" className="font-medium text-white/80 underline-offset-2 hover:text-white hover:underline">
              API Integration Console
            </Link>
            <span className="hidden sm:inline">Ride Your Way. Explore More.</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0 })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-medium text-white/80 transition hover:border-white/40 hover:text-white"
            >
              <ArrowUp className="size-3.5" aria-hidden />
              Back to top
            </button>
          </div>
        </div>
      </Container>

      <p
        aria-hidden
        className="pointer-events-none -mb-[0.18em] select-none text-center text-[26vw] font-extrabold italic leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.09)] lg:text-[18vw]"
      >
        RYPP
      </p>
    </footer>
  );
}
