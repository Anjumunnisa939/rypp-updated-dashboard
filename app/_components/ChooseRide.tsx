import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "../_lib/data";
import { Container } from "./ui";

export function ChooseRide() {
  return (
    <section className="bg-white pb-8 pt-10 sm:pt-12" aria-labelledby="choose-ride">
      <Container>
        <div className="mb-5 flex items-end justify-between">
          <h2 id="choose-ride" className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">
            <span className="h-6 w-1 rounded-full bg-brand" aria-hidden />
            Choose Your Ride
          </h2>
          <Link href="/explore" className="text-sm font-semibold text-brand hover:underline">
            Explore All →
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((c) => (
            <li key={c.name}>
              <Link
                href={c.href}
                className="group flex items-center gap-3 rounded-[22px] border border-[#f3d5d8] bg-[#fff7f7] px-3 py-3 shadow-[0_10px_24px_-20px_rgba(228,32,44,0.45)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_28px_-18px_rgba(228,32,44,0.4)] dark:border-white/12 dark:bg-[#161616]"
              >
                <span className="relative h-[88px] w-[124px] shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-black">
                  <Image src={c.image} alt="" fill sizes="124px" className="object-contain object-center" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-bold text-ink dark:text-white">{c.name}</span>
                  <span className="mt-0.5 block text-[12px] text-muted dark:text-white/70">{c.tagline}</span>
                </span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
