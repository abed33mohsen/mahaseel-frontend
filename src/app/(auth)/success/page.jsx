import { redirect } from "next/navigation";

export default function GoogleSuccessPage() {
    redirect("/login?google=unavailable");
}
