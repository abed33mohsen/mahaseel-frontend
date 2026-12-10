import { getT } from "@/lib/i18n/server-locale";
import dict from "./admin.translations";
/** generateMetadata for an admin page: "<section> | Admin | <brand>", never indexed. */
export const adminMeta = (key) => async () => {
    const t = await getT(dict);
    return { title: `${t(key)} | ${t("navLabel")} | ${t("brand")}`, robots: { index: false } };
};
