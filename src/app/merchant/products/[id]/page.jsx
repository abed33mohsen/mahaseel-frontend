import { getT } from "@/lib/i18n/server-locale";
import ProductEditor from "@/features/merchant/products/ProductEditor";
import dict from "@/features/merchant/products/products.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaEdit"), robots: { index: false } };
}
export default async function Page({ params, searchParams }) {
    const [{ id }, sp] = await Promise.all([params, searchParams]);
    return <ProductEditor id={id} justCreated={sp.created === "1"}/>;
}
