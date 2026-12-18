import Image from "next/image";
import { steps } from "../_lib/data";
import { Container } from "./ui";

// literal class names so Tailwind can see them; white-on-badge colours all pass 4.5:1
const tones = [
  { bar: "bg-blue-600", badge: "bg-blue-600", label: "text-blue-700 dark:text-blue-300" },
  { bar: "bg-violet-600", badge: "bg-violet-600", label: "text-violet-700 dark:text-violet-300" },
  { bar: "bg-amber-500", badge: "bg-amber-700", label: "text-amber-700 dark:text-amber-300" },
  { bar: "bg-emerald-600", badge: "bg-emerald-700", label: "text-emerald-700 dark:text-emerald-300" },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="pb-14 lg:pb-16" aria-labelledby="how-heading">
      <Container>
        <h2 id="how-heading" className="page-typewriter text-[22px] font-bold tracking-tight text-ink sm:text-[28px] lg:text-[34px]">
          How It Works
        </h2>
        <p className="mt-1.5 text-[13px] text-muted sm:text-sm">Get on the road in just a few simple steps.</p>

        <ol className="reveal-stagger mt-7 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {steps.map((s, i) => {
            const tone = tones[i % tones.length];
            return (
              <li
                key={s.n}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_-20px_rgba(11,17,25,0.4)] transition-shadow duration-300 hover:shadow-[0_16px_32px_-22px_rgba(11,17,25,0.45)]"
              >
                <span aria-hidden className={`h-1 w-full ${tone.bar}`} />
                <div className="relative m-2 mb-0 aspect-[16/10] overflow-hidden rounded-xl border border-line bg-surface min-[480px]:aspect-[4/3]">
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 300px, (min-width: 480px) 50vw, 100vw"
                    className="object-cover transition duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span
                    className={`absolute left-3 top-3 grid size-10 place-items-center rounded-full text-sm font-bold text-white shadow-[0_6px_14px_-6px_rgba(11,17,25,0.6)] ring-2 ring-white ${tone.badge}`}
                  >
                    {s.n}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${tone.label}`}>Step {i + 1}</p>
                  <h3 className="mt-1 text-[15px] font-bold leading-snug text-ink sm:text-base">{s.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
