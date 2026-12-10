import { getT } from "@/lib/i18n/server-locale";
import OrderDetail from "@/features/orders/OrderDetail";
import dict from "@/features/orders/order-detail.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle"), robots: { index: false } };
}
export default async function OrderPage({ params }) {
    const { id } = await params;
    return <OrderDetail id={id}/>;
}
