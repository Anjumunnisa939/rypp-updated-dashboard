"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { testimonials } from "../_lib/data";

export function Testimonials() {
  const [i, setI] = useState(0);
  const t = testimonials[i];
  const go = (d: number) => setI((v) => (v + d + testimonials.length) % testimonials.length);

  return (
    <section className="flex h-full flex-col justify-center bg-[#141a22] px-5 py-12 text-white sm:px-10 lg:px-14 lg:py-16" aria-labelledby="rider-stories">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">Riders</p>
      <h2 id="rider-stories" className="page-typewriter mt-2 text-[26px] font-bold tracking-tight sm:text-[32px]">
        What our riders say
      </h2>

      <div className="mt-8 min-h-[180px]" aria-live="polite">
        <figure key={t.name} className="quote-in max-w-[34rem]">
          <blockquote className="text-[17px] font-medium leading-relaxed sm:text-[20px] sm:leading-8">
            &ldquo;{t.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-3">
            <Image src={t.avatar} alt="" width={44} height={44} unoptimized className="size-11 rounded-full object-cover" />
            <span className="text-sm leading-tight">
              <span className="block font-semibold">{t.name}</span>
              <span className="text-white/55">{t.role}</span>
            </span>
          </figcaption>
        </figure>
      </div>

      <div className="mt-8 flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous testimonial"
          className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next testimonial"
          className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink"
        >
          <ChevronRight className="size-5" />
        </button>
        <div className="ml-3 flex gap-2" role="group" aria-label="Choose testimonial">
          {testimonials.map((x, idx) => (
            <button
              key={x.name}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Show testimonial ${idx + 1}`}
              aria-current={idx === i ? "true" : undefined}
              className={`h-1.5 rounded-full transition ${idx === i ? "w-6 bg-white" : "w-1.5 bg-white/35 hover:bg-white/70"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
