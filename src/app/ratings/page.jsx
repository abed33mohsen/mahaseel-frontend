import { getT } from "@/lib/i18n/server-locale";
import RatingsPage from "@/features/ratings/RatingsPage";
import dict from "@/features/ratings/ratings.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle"), robots: { index: false } };
}
export default function Page() {
    return <RatingsPage />;
}
