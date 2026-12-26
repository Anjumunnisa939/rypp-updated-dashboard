import Link from "next/link";
import { Headphones, ShieldCheck, Tag, Zap } from "lucide-react";
import { STORY_VIDEO_ID } from "../_lib/data";
import { StoryVideo } from "./StoryVideo";
import { Container } from "./ui";

const reasons = [
  { icon: Tag, title: "Affordable Prices", text: "Great vehicles, budget-friendly." },
  { icon: ShieldCheck, title: "Trusted & Secure", text: "Your safety, our priority." },
  { icon: Zap, title: "Quick Booking", text: "Book in just a few clicks." },
  { icon: Headphones, title: "24/7 Support", text: "We're always here." },
];

export function WhyRypp() {
  return (
    <section className="bg-white py-8 sm:py-10" aria-labelledby="why-rypp">
      <Container>
        <div className="grid gap-5">
          <div className="rounded-[24px] border border-[#f3d5d8] bg-[#fff7f7] p-5 sm:p-6 dark:border-white/12 dark:bg-[#161616]">
            <h2 id="why-rypp" className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-ink dark:text-white sm:text-[26px]">
              <span className="h-6 w-1 rounded-full bg-brand" aria-hidden />
              Why Choose RYPP?
            </h2>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted dark:text-white/70">
              A smarter way to rent, a better way to travel.
            </p>
            <Link
              href="/about"
              className="mt-4 inline-flex rounded-full bg-brand px-4 py-2 text-[13px] font-semibold text-white hover:bg-brand-dark"
            >
              Learn More
            </Link>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {reasons.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-white p-4 shadow-[0_8px_20px_-18px_rgba(11,17,25,0.4)] dark:bg-black">
                  <span className="grid size-10 place-items-center rounded-full bg-brand/10 text-brand">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-3 text-[14px] font-semibold text-ink dark:text-white">{title}</h3>
                  <p className="mt-1 text-[12px] text-muted dark:text-white/70">{text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid overflow-hidden rounded-[24px] border border-line bg-white lg:grid-cols-[1.15fr_0.85fr]">
            <StoryVideo videoId={STORY_VIDEO_ID} />
            <div className="flex flex-col justify-center p-5 sm:p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand">About RYPP</p>
              <h3 className="mt-1 text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">Ride More. Worry Less.</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                RYPP is a mobility platform designed to make vehicle rentals simple, affordable and reliable. Whether
                it&rsquo;s a short trip in the city or an adventurous ride in the hills, we&rsquo;ve got you covered.
              </p>
              <Link
                href="/about"
                className="mt-4 inline-flex w-fit rounded-full bg-brand px-4 py-2 text-[13px] font-semibold text-white hover:bg-brand-dark"
              >
                Explore More →
              </Link>
              <ul className="mt-5 grid gap-2 text-[13px] sm:grid-cols-3 lg:grid-cols-1">
                <li className="font-semibold text-ink">
                  <span className="text-brand">10K+</span> Happy Riders
                </li>
                <li className="font-semibold text-ink">
                  <span className="text-brand">500+</span> Vehicles
                </li>
                <li className="font-semibold text-ink">
                  <span className="text-brand">20+</span> Locations
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
