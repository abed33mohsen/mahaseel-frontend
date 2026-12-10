import { getT } from "@/lib/i18n/server-locale";
import BankAccounts from "@/features/merchant/wallet/BankAccounts";
import dict from "@/features/merchant/wallet/bank.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle"), robots: { index: false } };
}
export default function Page() {
    return <BankAccounts />;
}
