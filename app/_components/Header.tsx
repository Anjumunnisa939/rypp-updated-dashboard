"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent as ReactMouseEvent } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  LogOut,
  MapPin,
  Moon,
  Navigation,
  Phone,
  Search,
  Sun,
  User,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import { navLinks } from "../_lib/data";
import { useAuth } from "../_context/AuthContext";
import { useLocation } from "../_context/LocationContext";

const SUPPORT_PHONE = "+919876543210";

const searchShortcuts = [
  { label: "Bikes", type: "bike" },
  { label: "Scooters", type: "scooter" },
  { label: "Cars", type: "car" },
] as const;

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

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getIsDark() {
  return document.documentElement.classList.contains("dark");
}

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  const animate = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (animate) root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  try {
    localStorage.setItem("rypp-theme", dark ? "dark" : "light");
  } catch {
    // storage blocked (private mode); the theme still applies for this visit
  }
  if (animate) window.setTimeout(() => root.classList.remove("theme-switching"), 350);
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function initials(name: string | undefined, email: string) {
  const source = name?.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source.slice(0, 1);
  return letters.toUpperCase();
}

function CityPicker({
  city,
  cities,
  search,
  onSearch,
  onSelect,
  onDetect,
  isLocating,
  error,
}: {
  city: string;
  cities: string[];
  search: string;
  onSearch: (value: string) => void;
  onSelect: (city: string) => void;
  onDetect: () => void;
  isLocating: boolean;
  error: string | null;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onDetect}
        disabled={isLocating}
        className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-left transition hover:border-ink/20 hover:bg-[#fafafa] disabled:opacity-60"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
          {isLocating ? <Loader2 className="size-4 animate-spin" /> : <Navigation className="size-4" />}
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold text-ink">
            {isLocating ? "Finding your location…" : "Use my current location"}
          </span>
          <span className="block text-[12px] text-muted">GPS first, then network estimate</span>
        </span>
      </button>
      {error && <p className="mt-2 text-[12px] leading-snug text-muted">{error}</p>}

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <label htmlFor="city-search" className="sr-only">
          Search city
        </label>
        <input
          id="city-search"
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search city"
          className="w-full rounded-xl border border-line bg-white py-2.5 pl-9 pr-3 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none sm:text-sm"
        />
      </div>

      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Cities</p>
      <ul className="mt-2 grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto">
        {cities.map((c) => {
          const selected = c.toLowerCase() === city.toLowerCase();
          return (
            <li key={c}>
              <button
                type="button"
                onClick={() => onSelect(c)}
                aria-pressed={selected}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                  selected ? "bg-brand font-semibold text-white" : "text-ink hover:bg-brand/10 hover:text-brand"
                }`}
              >
                <span className="truncate">{c}</span>
                {selected && <Check className="size-3.5 shrink-0" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
      {cities.length === 0 && <p className="mt-2 text-[13px] text-muted">No cities match that search.</p>}
    </div>
  );
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [mobileCityOpen, setMobileCityOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const [term, setTerm] = useState("");

  const accountRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, () => false);
  const progress = useSyncExternalStore(subscribeScroll, getScrollProgress, () => 0);
  const isDark = useSyncExternalStore(subscribeTheme, getIsDark, () => false);
  const compact = scrolled && !menuOpen && !searchOpen;

  const { user, isAuthenticated, isLoading: authLoading, logout, openAuthModal } = useAuth();
  const { city, stateName, isLoading: isLocating, error: locationError, detectLocation, setCity, availableCities } = useLocation();

  const filteredCities = availableCities.filter((c) => c.toLowerCase().includes(citySearch.toLowerCase().trim()));
  const displayName = user ? user.name?.trim() || user.email.split("@")[0] : "";

  function closeAll() {
    setMenuOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
    setLocationOpen(false);
    setMobileCityOpen(false);
  }

  function openSearch() {
    setAccountOpen(false);
    setLocationOpen(false);
    setMenuOpen(false);
    setSearchOpen(true);
    requestAnimationFrame(() => searchInputRef.current?.focus());
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = term.trim();
    router.push(q ? `/vehicles?q=${encodeURIComponent(q)}` : "/vehicles");
    setTerm("");
    closeAll();
  }

  function selectCity(selected: string) {
    setCity(selected);
    setCitySearch("");
    setLocationOpen(false);
    setMobileCityOpen(false);
  }

  async function detectCity() {
    const detected = await detectLocation();
    if (detected) {
      setLocationOpen(false);
      setMobileCityOpen(false);
    }
  }

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
      if (locationRef.current && !locationRef.current.contains(target)) setLocationOpen(false);
      if (
        searchPanelRef.current &&
        !searchPanelRef.current.contains(target) &&
        !searchButtonRef.current?.contains(target)
      ) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setAccountOpen(false);
        setLocationOpen(false);
        return;
      }
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !isTypingTarget(event.target)) {
        event.preventDefault();
        setMenuOpen(false);
        setSearchOpen(true);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function onChange(event: MediaQueryListEvent) {
      if (event.matches) setMenuOpen(false);
    }
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  useEffect(() => {
    const main = document.querySelector("main");
    if (main && !main.id) main.id = "main";
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const wide = window.matchMedia("(min-width: 1024px)").matches;
      const mid = window.matchMedia("(min-width: 640px)").matches;
      const expanded = wide ? 84 : mid ? 76 : 68;
      const shrunk = wide ? 72 : mid ? 66 : 62;
      root.style.setProperty("--header-h", `${compact ? shrunk : expanded}px`);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [compact]);

  const isActive = (href: string) => pathname === href || (href !== "/" && !href.includes("#") && pathname?.startsWith(href));
  const jumpHome = useRef(false);

  function scrollHomeTop() {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  function onLogoClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    closeAll();
    jumpHome.current = true;
    if (pathname === "/") {
      event.preventDefault();
      if (window.location.hash || window.location.search) router.replace("/");
      jumpHome.current = false;
      scrollHomeTop();
    }
  }

  useEffect(() => {
    if (!jumpHome.current || pathname !== "/") return;
    jumpHome.current = false;
    scrollHomeTop();
    const frame = requestAnimationFrame(scrollHomeTop);
    const timer = window.setTimeout(scrollHomeTop, 80);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
        compact
          ? "border-transparent bg-white/90 shadow-[0_10px_30px_-24px_rgba(11,17,25,0.45)] backdrop-blur-xl dark:bg-black/90"
          : "border-line bg-white dark:border-white/10 dark:bg-black"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left bg-brand transition-transform duration-150 motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <div
        className={`mx-auto flex w-full max-w-[1328px] items-center gap-2 px-5 transition-[height] duration-300 ease-out min-[380px]:px-6 sm:gap-3 sm:px-7 lg:gap-4 xl:gap-6 xl:px-10 ${
          compact ? "h-[62px] sm:h-[66px] lg:h-[72px]" : "h-[68px] sm:h-[76px] lg:h-[84px]"
        }`}
      >
        <Link
          href="/"
          aria-label="RYPP home"
          className={`relative inline-flex shrink-0 items-center overflow-hidden ${
            compact ? "h-11 w-[51px]" : "h-[52px] w-[60px] sm:h-14 sm:w-[65px]"
          }`}
          onClick={onLogoClick}
        >
          <Image
            src={isDark ? "/images/logo-nav-dark.png" : "/images/logo-nav.png"}
            alt="RYPP"
            fill
            sizes="65px"
            className="object-contain object-left"
            loading="eager"
          />
        </Link>

        <div className="relative hidden md:block" ref={locationRef}>
          <button
            type="button"
            onClick={() => {
              setLocationOpen((v) => !v);
              setAccountOpen(false);
              setSearchOpen(false);
            }}
            aria-expanded={locationOpen}
            aria-haspopup="dialog"
            className={`flex h-10 items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold text-ink transition hover:text-brand ${
              locationOpen ? "bg-brand/10 text-brand" : "hover:bg-brand/[0.08]"
            }`}
          >
            {isLocating ? (
              <Loader2 className="size-4 animate-spin text-accent" />
            ) : (
              <MapPin className="size-4 text-accent" aria-hidden />
            )}
            <span className="sr-only">Rental city: </span>
            <span className="max-w-[160px] truncate">
              {city}
              {stateName ? `, ${stateName}` : ""}
            </span>
            <ChevronDown
              className={`size-3.5 text-muted transition-transform duration-200 ${locationOpen ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>

          {locationOpen && (
            <div
              role="dialog"
              aria-label="Choose rental city"
              className="header-drop absolute left-0 top-full z-50 mt-3 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl border border-line bg-white p-4 shadow-[0_24px_48px_-28px_rgba(11,17,25,0.5)]"
            >
              <div className="mb-3">
                <p className="text-sm font-semibold text-ink">Where are you riding?</p>
                <p className="text-[12px] text-muted">Showing the fleet for {city}</p>
              </div>
              <CityPicker
                city={city}
                cities={filteredCities}
                search={citySearch}
                onSearch={setCitySearch}
                onSelect={selectCity}
                onDetect={detectCity}
                isLocating={isLocating}
                error={locationError}
              />
            </div>
          )}
        </div>

        <nav aria-label="Primary" className="ml-2 hidden items-center lg:flex xl:ml-6">
          {navLinks.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.label}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap px-2 py-2 text-[13.5px] transition-colors duration-200 xl:px-3.5 ${
                  active ? "font-semibold text-brand" : "font-medium text-ink/80 hover:text-brand dark:text-white/85 dark:hover:text-brand"
                }`}
              >
                {l.label}
                {active && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand" aria-hidden />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            ref={searchButtonRef}
            type="button"
            onClick={() => (searchOpen ? setSearchOpen(false) : openSearch())}
            aria-expanded={searchOpen}
            aria-controls="header-search"
            className="sr-only"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => applyTheme(!isDark)}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Light mode" : "Dark mode"}
            className="relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-ink transition hover:bg-brand/[0.08] hover:text-brand"
          >
            <Sun
              className={`absolute size-[18px] text-accent transition duration-300 ${
                isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
              }`}
              aria-hidden
            />
            <Moon
              className={`absolute size-[18px] transition duration-300 ${
                isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
              aria-hidden
            />
          </button>

          <div className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line px-3 py-1.5 md:flex">
            <span className="grid size-8 place-items-center rounded-full bg-accent/10 text-accent">
              <Wallet className="size-4" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] text-muted">Wallet Balance</span>
              <span className="block text-[13px] font-bold text-ink">₹ 2000</span>
            </span>
          </div>

          <div className="relative hidden md:block" ref={accountRef}>
            {authLoading ? (
              <span className="block size-10 animate-pulse rounded-full bg-line" aria-label="Loading account" />
            ) : isAuthenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((v) => !v);
                    setLocationOpen(false);
                    setSearchOpen(false);
                  }}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label={`Account menu for ${displayName}`}
                  className={`flex h-10 items-center gap-2 rounded-full border pl-1 pr-1 transition xl:pr-3 ${
                    accountOpen ? "border-ink" : "border-line hover:border-ink/25"
                  }`}
                >
                  <span className="grid size-8 place-items-center rounded-full bg-ink text-[12px] font-semibold text-white">
                    {initials(user.name, user.email)}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-[13px] font-semibold text-ink xl:block">{displayName}</span>
                  <ChevronDown
                    className={`hidden size-3.5 text-muted transition-transform duration-200 xl:block ${accountOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="header-drop absolute right-0 top-full z-50 mt-3 w-72 rounded-2xl border border-line bg-white p-2 shadow-[0_24px_48px_-28px_rgba(11,17,25,0.5)]"
                  >
                    <div className="flex items-center gap-3 px-3 pb-3 pt-2">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
                        {initials(user.name, user.email)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                        <p className="truncate text-[12px] text-muted">{user.email}</p>
                        {user.phone && <p className="truncate text-[12px] text-muted">{user.phone}</p>}
                      </div>
                    </div>
                    {user.is_verified && (
                      <p className="mx-3 mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="size-3.5" aria-hidden />
                        Verified account
                      </p>
                    )}
                    <div className="border-t border-line pt-1.5">
                      <Link
                        href="/vehicles"
                        role="menuitem"
                        onClick={closeAll}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-ink hover:bg-brand/10 hover:text-brand"
                      >
                        <Search className="size-4 text-muted" aria-hidden />
                        Browse vehicles
                      </Link>
                      <a
                        href={`tel:${SUPPORT_PHONE}`}
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-ink hover:bg-brand/10 hover:text-brand"
                      >
                        <Phone className="size-4 text-muted" aria-hidden />
                        Call support
                      </a>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          logout();
                          closeAll();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="size-4" aria-hidden />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                aria-label="Login or signup"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[13px] font-semibold text-white transition hover:bg-brand-dark"
              >
                <User className="size-4" aria-hidden />
                Login / Signup
              </button>
            )}
          </div>

          <button
            type="button"
            className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition lg:hidden ${
              menuOpen ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-brand/40 hover:text-brand"
            }`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => {
              setMenuOpen((v) => !v);
              setSearchOpen(false);
              setMobileCityOpen(false);
            }}
          >
            <span className="relative block h-3 w-4" aria-hidden>
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition duration-300 ${
                  menuOpen ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-[5px] h-0.5 w-full rounded-full bg-current transition duration-200 ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition duration-300 ${
                  menuOpen ? "top-[5px] -rotate-45" : "top-2.5"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div
          id="header-search"
          ref={searchPanelRef}
          className="header-drop absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_24px_48px_-32px_rgba(11,17,25,0.45)]"
        >
          <div className="mx-auto w-full max-w-[760px] px-4 py-4 min-[380px]:px-5 sm:px-6 sm:py-5">
            <form onSubmit={submitSearch} role="search" className="flex items-center gap-2">
              <label htmlFor="header-search-input" className="sr-only">
                Search vehicles
              </label>
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" aria-hidden />
                <input
                  ref={searchInputRef}
                  id="header-search-input"
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search by model or brand, e.g. Classic 350"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-12 w-full rounded-full border border-line bg-[#f6f6f6] pl-11 pr-4 text-base text-ink placeholder:text-muted/80 focus:border-ink focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-black active:scale-[0.98]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="hidden size-12 shrink-0 place-items-center rounded-full text-muted hover:bg-line/60 hover:text-ink sm:grid"
              >
                <X className="size-5" aria-hidden />
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-muted">Browse:</span>
              {searchShortcuts.map((s) => (
                <Link
                  key={s.type}
                  href={`/vehicles?type=${s.type}`}
                  onClick={closeAll}
                  className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-brand hover:bg-brand/10 hover:text-brand"
                >
                  {s.label}
                </Link>
              ))}
              <span className="ml-auto hidden text-[12px] text-muted md:inline">
                Showing fleet for <span className="font-medium text-ink">{city}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      <div
        className={`fixed inset-x-0 bottom-0 top-[var(--header-h,68px)] z-40 bg-ink/35 transition-opacity duration-300 lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden
      />

      <div
        id="mobile-nav"
        inert={!menuOpen}
        className={`fixed inset-x-0 top-[var(--header-h,68px)] z-50 max-h-[calc(100dvh-var(--header-h,68px))] overflow-y-auto overscroll-contain border-t border-line bg-white transition duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          menuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="mx-auto w-full max-w-[640px] px-4 pb-6 pt-4 min-[380px]:px-5 sm:px-6">
          <section aria-label="Account" className="md:hidden">
            {authLoading ? (
              <div className="h-[68px] animate-pulse rounded-2xl bg-line/60" />
            ) : isAuthenticated && user ? (
              <div className="flex items-center gap-3 rounded-2xl bg-[#f6f6f6] p-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
                  {initials(user.name, user.email)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-ink">
                    <span className="truncate">{displayName}</span>
                    {user.is_verified && <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" aria-label="Verified" />}
                  </p>
                  <p className="truncate text-[12px] text-muted">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    closeAll();
                  }}
                  className="shrink-0 rounded-full border border-line bg-white px-3 py-2 text-[12px] font-semibold text-red-600"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("login");
                    closeAll();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-[13px] font-semibold text-white"
                >
                  <User className="size-4" aria-hidden />
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("register");
                    closeAll();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-brand text-[13px] font-semibold text-brand"
                >
                  <UserPlus className="size-4" aria-hidden />
                  Create account
                </button>
              </div>
            )}
          </section>

          <section aria-label="Rental city" className="mt-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileCityOpen((v) => !v)}
              aria-expanded={mobileCityOpen}
              className="flex w-full items-center gap-3 rounded-2xl border border-line px-3.5 py-3 text-left"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                {isLocating ? <Loader2 className="size-4 animate-spin" /> : <MapPin className="size-4" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] text-muted">Riding in</span>
                <span className="block truncate text-sm font-semibold text-ink">{city}</span>
              </span>
              <ChevronDown
                className={`size-4 shrink-0 text-muted transition-transform duration-200 ${mobileCityOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
            {mobileCityOpen && (
              <div className="header-drop mt-2 rounded-2xl bg-[#f6f6f6] p-3">
                <CityPicker
                  city={city}
                  cities={filteredCities}
                  search={citySearch}
                  onSearch={setCitySearch}
                  onSelect={selectCity}
                  onDetect={detectCity}
                  isLocating={isLocating}
                  error={locationError}
                />
              </div>
            )}
          </section>

          <button
            type="button"
            onClick={() => applyTheme(!isDark)}
            className="mt-3 flex w-full items-center justify-between rounded-xl px-3 py-3.5 text-left text-[15px] font-medium text-ink/80 transition-colors hover:bg-brand/10 hover:text-brand dark:text-white/85 dark:hover:text-brand lg:hidden"
          >
            <span>{isDark ? "Light mode" : "Dark mode"}</span>
            {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
          </button>

          <nav aria-label="Mobile" className="mt-4">
            <ul className="grid gap-0.5 sm:grid-cols-2 sm:gap-x-4">
              {navLinks.map((l, index) => {
                const active = isActive(l.href);
                return (
                  <li
                    key={l.label}
                    className={menuOpen ? "header-item" : undefined}
                    style={menuOpen ? { animationDelay: `${index * 30}ms` } : undefined}
                  >
                    <Link
                      href={l.href}
                      onClick={closeAll}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-3 py-3.5 text-[15px] transition-colors ${
                        active ? "bg-brand/10 font-semibold text-brand" : "font-medium text-ink/80 hover:bg-brand/10 hover:text-brand dark:text-white/85 dark:hover:text-brand"
                      }`}
                    >
                      {l.label}
                      {active ? (
                        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                      ) : (
                        <ArrowRight className="size-4 text-muted/70" aria-hidden />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
            <Link
              href="/vehicles"
              onClick={closeAll}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white active:scale-[0.99]"
            >
              Book a ride
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a
              href={`tel:${SUPPORT_PHONE}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink"
            >
              <Phone className="size-4" aria-hidden />
              Call support
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
