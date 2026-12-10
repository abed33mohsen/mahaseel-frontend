import DemoCheckout from "@/features/payments/DemoCheckout";

export const metadata = { title: "Demo payment | Mahaseel", robots: { index: false } };

export default async function DemoPaymentPage({ params }) {
    const { id } = await params;
    return <DemoCheckout id={id} />;
}
