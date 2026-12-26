import Image from "next/image";
import { Star } from "lucide-react";
import { testimonials } from "../_lib/data";
import { Container } from "./ui";

export function Testimonials() {
  return (
    <section className="bg-white py-8 sm:py-10" aria-labelledby="rider-stories">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <h2 id="rider-stories" className="flex items-center gap-2 text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
            <span className="h-6 w-1 rounded-full bg-brand" aria-hidden />
            What Our Customers Say
          </h2>
          <span className="text-sm font-semibold text-brand">View All →</span>
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.slice(0, 3).map((t) => (
            <li key={t.name} className="rounded-[22px] border border-line bg-white p-5 shadow-[0_10px_24px_-20px_rgba(11,17,25,0.4)]">
              <div className="flex items-center gap-3">
                <Image src={t.avatar} alt="" width={44} height={44} unoptimized className="size-11 rounded-full object-cover" />
                <div>
                  <p className="text-[14px] font-semibold text-ink">{t.name}</p>
                  <p className="text-[12px] text-muted">{t.role}</p>
                </div>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-ink/80">&ldquo;{t.quote}&rdquo;</p>
              <p className="mt-3 flex gap-0.5 text-amber-400" aria-label="5 star rating">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" aria-hidden />
                ))}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
