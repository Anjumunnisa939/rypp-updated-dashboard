import Image from "next/image";
import Link from "next/link";
import { destinations } from "../_lib/data";
import { Container, ViewAll } from "./ui";

export function Destinations() {
  return (
    <section className="pb-14 lg:pb-16" aria-labelledby="destinations">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="destinations" className="page-typewriter text-[22px] font-bold tracking-tight text-ink sm:text-[28px] lg:text-[34px]">
              Popular Destinations
            </h2>
            <p className="mt-1.5 text-[13px] text-muted sm:text-sm">Top places our riders love to explore.</p>
          </div>
          <ViewAll href="#destinations" />
        </div>
        <ul className="reveal-stagger mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {destinations.map((d) => (
            <li key={d.name}>
              <Link href="#vehicles" className="group relative block h-[190px] overflow-hidden rounded-2xl bg-ink shadow-[0_14px_30px_-18px_rgba(11,17,25,0.65)] ring-1 ring-white/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl lg:h-[210px]">
                <Image
                  src={d.image}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 200px, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent transition-colors duration-300 group-hover:from-brand/90" />
                <div className="absolute bottom-0 left-0 p-3.5 text-white">
                  <h3 className="text-[15px] font-bold leading-tight">{d.name}</h3>
                  <p className="text-[11px] text-white/85">{d.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
