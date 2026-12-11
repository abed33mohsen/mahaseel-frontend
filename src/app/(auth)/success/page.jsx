import { redirect } from "next/navigation";

/** Old OAuth links must not exchange unsupported codes or change an existing session. */
export default function GoogleSuccessPage() {
    redirect("/login?google=unavailable");
}
