import { Suspense } from "react";
import { getT } from "@/lib/i18n/server-locale";
import OrdersList from "@/features/orders/OrdersList";
import dict from "@/features/orders/orders.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle"), robots: { index: false } };
}
export default function OrdersPage() {
    return (<Suspense>
      <OrdersList />
    </Suspense>);
}
