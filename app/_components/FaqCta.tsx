"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { faqs } from "../_lib/data";
import { images } from "../_lib/images";
import { Container } from "./ui";

export function FaqCta() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-white py-8 sm:py-10" aria-labelledby="faq-heading">
      <Container>
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <h2 id="faq-heading" className="flex items-center gap-2 text-[24px] font-bold tracking-tight text-ink">
              <span className="h-6 w-1 rounded-full bg-brand" aria-hidden />
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-[13px] text-muted">Find answers to common queries.</p>
            <ul className="mt-5 space-y-3">
              {faqs.map((item, index) => {
                const expanded = open === index;
                return (
                  <li key={item.q} className="overflow-hidden rounded-2xl border border-line bg-white">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? -1 : index)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[14px] font-semibold text-ink"
                    >
                      {item.q}
                      <ChevronDown className={`size-4 shrink-0 text-muted transition ${expanded ? "rotate-180" : ""}`} />
                    </button>
                    {expanded && <p className="px-4 pb-4 text-[13px] leading-relaxed text-muted">{item.a}</p>}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative min-h-[280px] overflow-hidden rounded-[24px]">
            <Image src={images.hero} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-6 text-white sm:p-8">
              <h3 className="text-[26px] font-bold leading-tight">
                Ride Smart. Travel Better.
                <span className="block">with RYPP</span>
              </h3>
              <Link
                href="/vehicles"
                className="mt-5 inline-flex w-fit rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Book Now →
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
