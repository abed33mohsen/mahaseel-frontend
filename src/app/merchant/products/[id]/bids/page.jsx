import { getT } from "@/lib/i18n/server-locale";
import ProductBids from "@/features/merchant/products/ProductBids";
import dict from "@/features/merchant/products/products.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaBids"), robots: { index: false } };
}
export default async function Page({ params }) {
    const { id } = await params;
    return <ProductBids productId={id}/>;
}
