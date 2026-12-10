import "@/lib/fonts";
import "./globals.css";
import { dirFor } from "@/lib/i18n/locale";
import { getServerLocale, getT } from "@/lib/i18n/server-locale";
import QueryProvider from "@/components/providers/QueryProvider";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { themeScript } from "@/lib/theme/theme-script";
import metaDict from "./meta.translations";
export const viewport = {
    colorScheme: "light dark",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#f7f5fc" },
        { media: "(prefers-color-scheme: dark)", color: "#120d1c" },
    ],
};
export async function generateMetadata() {
    const t = await getT(metaDict);
    return { title: t("title"), description: t("description"), openGraph: { title: t("title"), description: t("description"), type: "website" } };
}
export default async function RootLayout({ children }) {
    const locale = await getServerLocale();
    return (<html lang={locale} dir={dirFor(locale)} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }}/>
      </head>
      <body className="min-h-dvh">
        <LocaleProvider initial={locale}>
          <QueryProvider>{children}</QueryProvider>
        </LocaleProvider>
      </body>
    </html>);
}
