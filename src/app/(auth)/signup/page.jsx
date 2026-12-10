import { getT } from "@/lib/i18n/server-locale";
import SignupForm from "@/features/auth/signup/SignupForm";
import dict from "@/features/auth/signup/signup.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle") };
}
export default function SignupPage() {
    return <SignupForm />;
}
