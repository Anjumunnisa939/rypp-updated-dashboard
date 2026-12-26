import type { Metadata } from "next";
import { Header } from "../_components/Header";
import { Footer } from "../_components/Footer";
import { VehiclesPageContent } from "./_components/VehiclesPageContent";
import type { FuelType, VehicleCategory } from "../_lib/vehiclesData";

export const metadata: Metadata = {
  title: "Vehicles – Rent Bikes, Scooters & Cars | RYPP",
  description:
    "Explore wide range of bikes, scooters and cars available for rent in Bengaluru. Flexible pricing, verified vehicles, instant booking.",
};

const categories: readonly VehicleCategory[] = ["bike", "scooter", "car"];
const fuels: readonly FuelType[] = ["Petrol", "Diesel", "Electric"];

function firstParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const search = firstParam(params.q).trim().slice(0, 80);
  const type = firstParam(params.type) as VehicleCategory;
  const category = categories.includes(type) ? type : "all";
  const fuelParam = firstParam(params.fuel) as FuelType;
  const fuel = fuels.includes(fuelParam) ? fuelParam : undefined;

  return (
    <>
      <Header />
      <main className="flex-1">
        <VehiclesPageContent
          key={`${search}|${category}|${fuel ?? ""}`}
          initialSearch={search}
          initialCategory={category}
          initialFuel={fuel}
        />
      </main>
      <Footer />
    </>
  );
}
