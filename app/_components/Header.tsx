"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  Search,
  User,
  LogOut,
  CheckCircle2,
  Navigation,
  Loader2,
  Check,
} from "lucide-react";
import { navLinks } from "../_lib/data";
import { Logo } from "./Logo";
import { useAuth } from "../_context/AuthContext";
import { useLocation } from "../_context/LocationContext";

function subscribeScroll(onStoreChange: () => void) {
  window.addEventListener("scroll", onStoreChange, { passive: true });
  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("scroll", onStoreChange);
    window.removeEventListener("resize", onStoreChange);
  };
}

function getScrolled() {
  return window.scrollY > 10;
}

function getScrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, () => false);
  const progress = useSyncExternalStore(subscribeScroll, getScrollProgress, () => 0);
  const compact = scrolled && !open;

  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const {
    city,
    isLoading: isLocating,
    detectLocation,
    setCity,
    availableCities,
  } = useLocation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setLocationDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      setLocationDropdownOpen(false);
      setUserDropdownOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const main = document.querySelector("main");
    if (main && !main.id) main.id = "main";
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const wide = window.matchMedia("(min-width: 1024px)").matches;
      const mid = window.matchMedia("(min-width: 640px)").matches;
      const expanded = wide ? 92 : mid ? 80 : 72;
      const shrunk = wide ? 76 : mid ? 68 : 64;
      root.style.setProperty("--header-h", `${compact ? shrunk : expanded}px`);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [compact]);

  const filteredCities = availableCities.filter((c) =>
    c.toLowerCase().includes(citySearch.toLowerCase().trim())
  );

  async function handleAutoDetect() {
    await detectLocation();
    setLocationDropdownOpen(false);
  }

  function handleSelectCity(selected: string) {
    setCity(selected);
    setLocationDropdownOpen(false);
    setCitySearch("");
  }

  function closeMenu() {
    setOpen(false);
    setLocationDropdownOpen(false);
    setUserDropdownOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        compact || open
          ? "bg-white/90 shadow-[0_1px_0_rgba(15,23,42,0.06),0_12px_28px_-22px_rgba(15,23,42,0.35)] backdrop-blur-xl"
          : "bg-gradient-to-r from-white via-rose-50/50 to-orange-50/60 shadow-[0_1px_0_rgba(228,32,44,0.10)]"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-brand via-orange-400 to-amber-300 transition-transform duration-150"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <div
        className={`mx-auto flex w-full max-w-[1328px] items-center justify-between gap-3 px-5 transition-[height,padding] duration-300 ease-out sm:gap-4 sm:px-6 lg:gap-6 lg:px-6 xl:gap-8 xl:px-10 ${
          compact ? "h-16 sm:h-[68px] lg:h-[76px]" : "h-[72px] sm:h-20 lg:h-[92px]"
        }`}
      >
        <Logo compact={compact} />

        <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full border border-rose-100 bg-gradient-to-r from-rose-50/90 via-white to-orange-50/80 p-1 shadow-[0_5px_18px_-14px_rgba(228,32,44,0.6)] lg:flex">
          {navLinks.map((l) => {
            const isActive =
              pathname === l.href ||
              (l.href !== "/" && pathname?.startsWith(l.href));
            return (
              <Link
                key={l.label}
                href={l.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative whitespace-nowrap rounded-full px-3 py-2 text-[13px] tracking-[0.01em] transition-all duration-200 xl:px-3.5 ${
                  isActive ? "bg-gradient-to-r from-brand to-orange-500 font-semibold text-white shadow-md shadow-brand/20" : "font-medium text-ink/70 hover:bg-white hover:text-brand"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/vehicles"
            aria-label="Search vehicles"
            className="hidden size-10 items-center justify-center rounded-lg text-ink transition hover:bg-line/50 xl:inline-flex"
          >
            <Search className="size-4" aria-hidden />
          </Link>

          <a
            href="tel:+919876543210"
            aria-label="Call RYPP support"
            className="hidden size-10 items-center justify-center rounded-lg text-ink transition hover:bg-line/50 xl:inline-flex"
          >
            <Phone className="size-4" aria-hidden />
          </a>

          <div className="relative hidden md:block" ref={locationRef}>
            <button
              type="button"
              onClick={() => {
                setLocationDropdownOpen((v) => !v);
                setUserDropdownOpen(false);
              }}
              aria-expanded={locationDropdownOpen}
              aria-haspopup="dialog"
              className="flex items-center gap-2 rounded-full border border-rose-100 bg-white/80 px-3 py-2 text-[13px] font-semibold text-ink shadow-sm transition duration-200 hover:border-brand/30 hover:bg-rose-50 sm:px-3.5 sm:py-2.5"
              title="Change your rental location"
            >
              {isLocating ? (
                <Loader2 className="size-4 animate-spin text-brand" />
              ) : (
                <MapPin className="size-4 text-brand" aria-hidden />
              )}
              <span className="max-w-[88px] truncate xl:max-w-[110px]">{city}</span>
              <ChevronDown
                className={`size-3.5 text-muted transition-transform duration-200 ${
                  locationDropdownOpen ? "rotate-180" : ""
                }`}
                aria-hidden
              />
            </button>

            {locationDropdownOpen && (
              <div
                role="dialog"
                aria-label="Choose rental location"
                className="header-drop absolute right-0 z-50 mt-3 max-h-[min(70dvh,32rem)] w-[min(20rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-line bg-white p-4 shadow-[0_18px_40px_-24px_rgba(11,17,25,0.45)]"
              >
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <h3 className="text-xs font-bold text-ink">Rental Location</h3>
                    <p className="text-[11px] text-muted">Showing available fleet in {city}</p>
                  </div>
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-brand">
                    Active Hub
                  </span>
                </div>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleAutoDetect}
                    disabled={isLocating}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand/20 bg-brand/10 px-3 py-2.5 text-xs font-bold text-brand transition hover:bg-brand hover:text-white disabled:opacity-50"
                  >
                    {isLocating ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Navigation className="size-4" />
                    )}
                    <span>{isLocating ? "Detecting GPS / IP..." : "Detect Current Location"}</span>
                  </button>
                </div>

                <div className="relative mt-3">
                  <Search className="absolute left-3 top-2.5 size-3.5 text-muted" />
                  <input
                    type="text"
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    placeholder="Search city or hub..."
                    className="w-full rounded-xl border border-line py-2 pl-8 pr-3 text-xs text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                  />
                </div>

                <div className="mt-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Popular Cities</p>
                  <div className="mt-2 grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                    {filteredCities.map((c) => {
                      const isSelected = c.toLowerCase() === city.toLowerCase();
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleSelectCity(c)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                            isSelected
                              ? "bg-brand font-semibold text-white"
                              : "text-ink hover:bg-line/40"
                          }`}
                        >
                          <span className="truncate">{c}</span>
                          {isSelected && <Check className="size-3 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {filteredCities.length === 0 && (
                    <p className="mt-2 text-xs text-muted">No cities match that search.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {isAuthenticated && user ? (
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setUserDropdownOpen((v) => !v);
                  setLocationDropdownOpen(false);
                }}
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-lg border border-line bg-line/20 px-3 py-2 text-[13px] font-semibold text-ink transition hover:border-ink/25 hover:bg-line/40"
              >
                <div className="flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white uppercase">
                  {user.name ? user.name[0] : "U"}
                </div>
                <span className="max-w-[100px] truncate">{user.name || user.email.split("@")[0]}</span>
                <ChevronDown
                  className={`size-3.5 text-muted transition-transform duration-200 ${userDropdownOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>

              {userDropdownOpen && (
                <div
                  role="menu"
                  className="header-drop absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-line bg-white p-3 shadow-[0_18px_40px_-24px_rgba(11,17,25,0.45)]"
                >
                  <div className="border-b border-line px-2 pb-3 pt-1">
                    <p className="truncate text-xs font-bold text-ink">{user.name}</p>
                    <p className="truncate text-[11px] text-muted">{user.email}</p>
                    <div className="mt-2 flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                      <CheckCircle2 className="size-3" />
                      RYPP Verified Rider
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="hidden items-center gap-2 rounded-full border border-brand/20 bg-gradient-to-r from-rose-50 to-orange-50 px-4 py-2.5 text-[13px] font-semibold text-brand shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:from-rose-100 hover:to-orange-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 md:inline-flex"
            >
              <User className="size-4" aria-hidden />
              Sign In
            </button>
          )}

          <Link
            href="/vehicles"
            onClick={closeMenu}
            className="group relative inline-flex items-center gap-1.5 whitespace-nowrap overflow-hidden rounded-full bg-gradient-to-r from-brand via-[#ec3540] to-orange-500 px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(228,32,44,0.8)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(228,32,44,0.65)] active:translate-y-px sm:gap-2 sm:px-5"
          >
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book Now</span>
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>

          <button
            type="button"
            className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:hidden ${
              open
                ? "border-brand bg-gradient-to-br from-brand to-orange-500 p-1.5 text-white shadow-lg shadow-brand/25"
                : "border-rose-200 bg-gradient-to-br from-white to-rose-50 p-1 text-brand shadow-sm hover:-translate-y-0.5 hover:border-brand/50 hover:bg-rose-100 hover:shadow-md active:translate-y-0 active:scale-95"
            }`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => {
              setOpen((v) => !v);
              setLocationDropdownOpen(false);
            }}
          >
            <span className={`relative block transition-all duration-300 ${open ? "h-4 w-4" : "h-3.5 w-4"}`} aria-hidden>
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-ink transition duration-300 ${
                  open ? "top-1.5 rotate-45 bg-white" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 h-0.5 w-full rounded-full bg-ink transition duration-200 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-ink transition duration-300 ${
                  open ? "top-1.5 -rotate-45 bg-white" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden" inert={!open}>
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className={`max-h-[calc(100dvh-var(--header-h,72px))] overflow-y-auto border-t border-rose-100 bg-gradient-to-b from-rose-50/80 via-white to-orange-50/50 px-5 pb-6 transition-[padding] duration-300 ${open ? "pt-4" : "pt-2"}`}
          >
            <ul className="flex flex-col">
              {navLinks.map((l, index) => {
                const isActive =
                  pathname === l.href ||
                  (l.href !== "/" && pathname?.startsWith(l.href));
                return (
                  <li
                    key={l.label}
                    className={open ? "header-item" : undefined}
                    style={open ? { animationDelay: `${index * 35}ms` } : undefined}
                  >
                    <Link
                      href={l.href}
                      onClick={closeMenu}
                      className={`flex items-center justify-between border-b border-line/70 py-3.5 text-[15px] transition-colors hover:text-brand ${
                        isActive ? "font-semibold text-ink" : "font-medium text-ink/80"
                      }`}
                    >
                      {l.label}
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 space-y-2.5 md:hidden">
              <button
                type="button"
                onClick={() => setLocationDropdownOpen((v) => !v)}
                className="inline-flex w-full items-center justify-between gap-2 rounded-lg border border-line px-3.5 py-3 text-[13px] font-semibold text-ink"
                aria-expanded={locationDropdownOpen}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  {isLocating ? (
                    <Loader2 className="size-4 shrink-0 animate-spin text-brand" />
                  ) : (
                    <MapPin className="size-4 shrink-0 text-brand" aria-hidden />
                  )}
                  <span className="truncate">{city}</span>
                </span>
                <ChevronDown
                  className={`size-4 shrink-0 text-muted transition-transform duration-200 ${locationDropdownOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              {locationDropdownOpen && (
                <div className="header-drop rounded-xl border border-line bg-[#fafafa] p-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await handleAutoDetect();
                      closeMenu();
                    }}
                    disabled={isLocating}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand/20 bg-brand/10 px-3 py-2.5 text-xs font-bold text-brand disabled:opacity-50"
                  >
                    <Navigation className="size-3.5" />
                    <span>{isLocating ? "Detecting location..." : "Detect my location"}</span>
                  </button>
                  <div className="relative mt-2.5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      placeholder="Search city"
                      className="w-full rounded-lg border border-line bg-white py-2.5 pl-8 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div className="mt-2 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto">
                    {filteredCities.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          handleSelectCity(c);
                          closeMenu();
                        }}
                        className={`rounded-lg px-2.5 py-2 text-left text-xs ${
                          c.toLowerCase() === city.toLowerCase()
                            ? "bg-brand font-semibold text-white"
                            : "bg-white text-ink hover:bg-line/50"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  {filteredCities.length === 0 && (
                    <p className="mt-2 text-xs text-muted">No cities match that search.</p>
                  )}
                </div>
              )}
              {isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    closeMenu();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-[13px] font-semibold text-red-600"
                >
                  <LogOut className="size-4" aria-hidden />
                  Sign out{user.name ? ` (${user.name.split(" ")[0]})` : ""}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("login");
                    closeMenu();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand/20 bg-gradient-to-r from-rose-50 to-orange-50 px-3 py-3 text-[13px] font-semibold text-brand shadow-sm transition hover:border-brand/40 hover:shadow-md active:scale-[0.99]"
                >
                  <User className="size-4" aria-hidden />
                  Sign In
                </button>
              )}
              <a
                href="tel:+919876543210"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50 to-indigo-50 px-3 py-3 text-[13px] font-semibold text-sky-800 shadow-sm transition hover:border-sky-300 hover:shadow-md active:scale-[0.99]"
              >
                <Phone className="size-4" aria-hidden />
                Call support
              </a>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
