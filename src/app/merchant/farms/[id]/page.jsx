import { getT } from "@/lib/i18n/server-locale";
import FarmEditor from "@/features/merchant/farms/FarmEditor";
import dict from "@/features/merchant/farms/farms.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaEdit"), robots: { index: false } };
}
export default async function Page({ params, searchParams }) {
    const [{ id }, sp] = await Promise.all([params, searchParams]);
    return <FarmEditor id={id} justCreated={sp.created === "1"}/>;
}
