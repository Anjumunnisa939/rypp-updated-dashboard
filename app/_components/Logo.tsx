"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";

export function LogoMark({ className = "h-5 w-8" }: { className?: string }) {
  return <Image src="/images/logo-mark.png" alt="" width={865} height={512} className={`w-auto object-contain ${className}`} aria-hidden />;
}

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const jumpHome = useRef(false);

  function scrollHomeTop() {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  function onLogoClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    jumpHome.current = true;
    if (pathname !== "/") return;
    event.preventDefault();
    if (window.location.hash || window.location.search) router.replace("/");
    jumpHome.current = false;
    scrollHomeTop();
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
    <Link href="/" aria-label="RYPP home" className="inline-flex shrink-0 flex-col leading-none transition-transform duration-300" onClick={onLogoClick}>
      <LogoMark className={`ml-0.5 transition-[height] duration-300 ${compact ? "h-[20px]" : "h-[26px]"}`} />
      <span
        className={`-mt-1 font-extrabold italic tracking-tight transition-[font-size] duration-300 ${
          compact ? "text-[22px]" : "text-[26px]"
        } ${light ? "text-white" : "text-ink"}`}
      >
        RYPP
      </span>
      <span
        className={`overflow-hidden text-[8px] font-medium italic tracking-wide transition-[opacity,max-height] duration-300 ${
          compact ? "max-h-0 opacity-0" : "max-h-4 opacity-100"
        } ${light ? "text-white/70" : "text-muted"}`}
      >
        Ride Your Way
      </span>
    </Link>
  );
}
