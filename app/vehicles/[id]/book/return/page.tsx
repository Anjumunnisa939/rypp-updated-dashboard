import type { Metadata } from "next";
import { Header } from "../../../../_components/Header";
import { Footer } from "../../../../_components/Footer";
import { PaymentReturn } from "./_components/PaymentReturn";

export const metadata: Metadata = {
  title: "Payment Status | RYPP",
  robots: { index: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function PaymentReturnPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#f8f9fa]">
        <PaymentReturn vehicleId={id} orderId={first(query.order_id)} bookingId={first(query.booking)} />
      </main>
      <Footer />
    </>
  );
}
