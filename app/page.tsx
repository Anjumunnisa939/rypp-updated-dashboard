import { ChooseRide } from "./_components/ChooseRide";
import { CtaBanner } from "./_components/CtaBanner";
import { Destinations } from "./_components/Destinations";
import { Footer } from "./_components/Footer";
import { Header } from "./_components/Header";
import { Hero } from "./_components/Hero";
import { HowItWorks } from "./_components/HowItWorks";
import { PopularVehicles } from "./_components/PopularVehicles";
import { RentSmart } from "./_components/RentSmart";
import { Stats } from "./_components/Stats";
import { Testimonials } from "./_components/Testimonials";
import { Vision } from "./_components/Vision";
import { WhyRypp } from "./_components/WhyRypp";
import { Reveal } from "./_components/Reveal";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="hero-enter"><Hero /></div>
        <Reveal><ChooseRide /></Reveal>
        <Reveal delay={70}><RentSmart /></Reveal>
        <div className="bg-gradient-to-b from-rose-50/70 via-white to-white pt-14 lg:pt-16">
          <Reveal><PopularVehicles /></Reveal>
        </div>
        <Reveal><WhyRypp /></Reveal>
        <div className="bg-gradient-to-b from-white via-orange-50/40 to-rose-50/50 py-12 lg:py-16"><Reveal><Destinations /></Reveal></div>
        <Reveal><HowItWorks /></Reveal>
        <Reveal className="reveal-stagger">
          <section className="grid md:grid-cols-2 md:items-stretch" aria-label="Testimonials and vision">
            <Testimonials />
            <Vision />
          </section>
        </Reveal>
        <Reveal><Stats /></Reveal>
        <Reveal><CtaBanner /></Reveal>
      </main>
      <Footer />
    </>
  );
}
