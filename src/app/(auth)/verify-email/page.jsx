import { Suspense } from "react";
import { getT } from "@/lib/i18n/server-locale";
import VerifyForm from "@/features/auth/verify/VerifyEmailForm";
import dict from "@/features/auth/verify/verify.translations";
export async function generateMetadata() {
    return { title: (await getT(dict))("metaTitle") };
}
export default function VerifyEmailPage() {
    return (<Suspense>
      <VerifyForm />
    </Suspense>);
}
