import FavoritesPage from "@/features/favorites/FavoritesPage";
import { getT } from "@/lib/i18n/server-locale";
import dict from "@/features/favorites/favorites.translations";
export async function generateMetadata() {
    const t = await getT(dict);
    return { title: t("title"), robots: { index: false } };
}
export default function Page() { return <FavoritesPage />; }
