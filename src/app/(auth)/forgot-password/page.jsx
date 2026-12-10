import { getT } from "@/lib/i18n/server-locale";
import ForgotForm from "@/features/auth/forgot/ForgotPasswordForm";
import dict from "@/features/auth/forgot/forgot.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle") };
}
export default function ForgotPasswordPage() {
    return <ForgotForm />;
}
