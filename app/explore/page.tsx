import type { Metadata } from "next";
import { Header } from "../_components/Header";
import { Footer } from "../_components/Footer";
import { ExploreContent } from "./_components/ExploreContent";

export const metadata: Metadata = {
  title: "Explore Rides | RYPP – Ride Your Way",
  description:
    "Find your perfect ride with RYPP. Explore mountain roads, city scooters, self-drive cars and weekend getaways across India.",
};

export default function ExplorePage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#1a0d12]">
        <ExploreContent />
      </main>
      <Footer />
    </>
  );
}
