import Link from "next/link";
import Logo from "@/components/Logo";
import LocaleToggle from "@/components/locale-toggle/LocaleToggle";
import ThemeToggle from "@/components/theme-toggle/ThemeToggle";
import { getT } from "@/lib/i18n/server-locale";
import dict from "@/features/auth/shell/auth-shell.translations";
import RopeEntrance from "@/features/auth/shell/RopeEntrance";
export default async function AuthLayout({ children }) {
    const t = await getT(dict);
    return <div className="min-h-dvh">
        <header className="relative z-20 flex h-20 items-center justify-between border-b border-line/60 bg-paper px-5 sm:px-10 lg:px-14">
            <Link href="/" aria-label={t("brand")}><Logo name={t("brand")}/></Link>
            <div className="flex items-center gap-2"><LocaleToggle/><ThemeToggle/></div>
        </header>
        <RopeEntrance>{children}</RopeEntrance>
    </div>;
}
