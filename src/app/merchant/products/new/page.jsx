import { getT } from "@/lib/i18n/server-locale";
import { BackToProducts } from "@/features/merchant/products/ProductEditor";
import ProductWizard from "@/features/merchant/products/ProductWizard";
import dict from "@/features/merchant/products/products.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaNew"), robots: { index: false } };
}
export default async function Page() {
    const t = await getT(dict);
    return (<div>
      <BackToProducts />
      <h1 className="mb-6 font-display text-3xl font-bold">{t("newTitle")}</h1>
      <ProductWizard />
    </div>);
}

