import { AppDownload } from "./_components/AppDownload";
import { ChooseRide } from "./_components/ChooseRide";
import { FaqCta } from "./_components/FaqCta";
import { Footer } from "./_components/Footer";
import { Header } from "./_components/Header";
import { Hero } from "./_components/Hero";
import { HowItWorks } from "./_components/HowItWorks";
import { PopularVehicles } from "./_components/PopularVehicles";
import { Testimonials } from "./_components/Testimonials";
import { WhyRypp } from "./_components/WhyRypp";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-white dark:bg-black">
        <Hero />
        <ChooseRide />
        <PopularVehicles />
        <WhyRypp />
        <HowItWorks />
        <Testimonials />
        <AppDownload />
        <FaqCta />
      </main>
      <Footer />
    </>
  );
}
