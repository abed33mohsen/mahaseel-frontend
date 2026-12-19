import { getT } from "@/lib/i18n/server-locale";
import dict from "./admin.translations";
export const adminMeta = (key) => async () => {
  const t = await getT(dict);
  return {
    title: `${t(key)} | ${t("navLabel")} | ${t("brand")}`,
    robots: { index: false },
  };
};
