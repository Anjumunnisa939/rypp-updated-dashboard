import Image from "next/image";
import Link from "next/link";
import { Apple } from "lucide-react";
import { PlayStoreIcon } from "./SocialIcons";
import { Container } from "./ui";

export function AppDownload() {
  return (
    <section className="bg-white py-4" aria-labelledby="download-app">
      <Container>
        <div className="flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[24px] bg-ink px-6 py-7 text-white sm:flex-row sm:px-8">
          <div className="flex items-center gap-4">
            <Image src="/images/logo-mark.png" alt="" width={72} height={42} className="h-10 w-auto" />
            <div>
              <h2 id="download-app" className="text-[22px] font-bold">
                Download the RYPP App
              </h2>
              <p className="mt-1 text-[13px] text-white/70">Book rides, manage bookings &amp; explore more on the go.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="#contact" className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-ink">
              <PlayStoreIcon className="size-5" />
              <span className="text-[10px] leading-tight">
                GET IT ON
                <span className="block text-[13px] font-semibold">Google Play</span>
              </span>
            </Link>
            <Link href="#contact" className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-ink">
              <Apple className="size-5 fill-ink" aria-hidden />
              <span className="text-[10px] leading-tight">
                Download on the
                <span className="block text-[13px] font-semibold">App Store</span>
              </span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
