import { getT } from "@/lib/i18n/server-locale";
import FarmsList from "@/features/merchant/farms/FarmsList";
import dict from "@/features/merchant/farms/farms.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle"), robots: { index: false } };
}
export default function Page() {
    return <FarmsList />;
}
