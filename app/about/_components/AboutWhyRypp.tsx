import Image from "next/image";
import Link from "next/link";
import {
  Zap,
  IndianRupee,
  ShieldCheck,
  MapPin,
  Clock,
  Leaf,
  ArrowRight,
} from "lucide-react";
import { Container } from "@/app/_components/ui";

const features = [
  {
    icon: Zap,
    title: "Easy Booking",
    desc: "Book your bike or car in minutes. Simple, fast, and hassle-free.",
    image: "/images/photos/v-classic.jpg",
  },
  {
    icon: IndianRupee,
    title: "Transparent Pricing",
    desc: "No hidden charges. What you see is what you pay.",
    image: "/images/photos/cat-bikes.jpg",
  },
  {
    icon: ShieldCheck,
    title: "Verified Partners",
    desc: "Trusted local vendors and well-maintained vehicles.",
    image: "/images/photos/cat-cars.jpg",
  },
  {
    icon: MapPin,
    title: "Wide Availability",
    desc: "Bikes and cars in multiple locations across India.",
    image: "/images/photos/dest-manali.jpg",
  },
  {
    icon: Clock,
    title: "Flexible Rentals",
    desc: "Hourly, daily or long-term rentals — for every need.",
    image: "/images/photos/v-activa.jpg",
  },
  {
    icon: Leaf,
    title: "Sustainable Travel",
    desc: "Supporting shared mobility for a greener future.",
    image: "/images/photos/dest-bengaluru.jpg",
  },
];

export function AboutWhyRypp() {
  return (
    <section className="bg-white py-16 lg:py-24">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand">
              <span className="h-0.5 w-6 rounded bg-brand" />
              <span>WHY RYPP?</span>
            </div>

            <h2 className="mt-3 text-[22px] font-extrabold leading-tight tracking-tight text-ink sm:text-3xl lg:text-4xl">
              More than just rentals —<br className="hidden sm:inline" /> a better way to move.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-md text-xs text-muted sm:text-sm md:text-right">
              We&apos;re solving real problems in the mobility ecosystem by bringing together technology, trusted partners, and a customer-first approach.
            </p>

            <Link
              href="/#vehicles"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-6px_rgba(228,32,44,0.6)] transition hover:bg-brand-dark sm:text-sm"
            >
              Book Your Ride <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <ul className="mt-12 grid border-t border-line sm:grid-cols-2 sm:gap-x-12">
          {features.map((feat) => {
            const IconComponent = feat.icon;
            return (
              <li key={feat.title} className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-4 border-b border-line py-5 sm:grid-cols-[88px_minmax(0,1fr)]">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-[#efece8]">
                  <Image
                    src={feat.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="88px"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                    <IconComponent className="size-4 shrink-0 text-brand" aria-hidden />
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{feat.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
