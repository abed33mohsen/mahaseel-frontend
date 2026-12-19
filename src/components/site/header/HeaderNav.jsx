"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNavItems } from "./use-nav-items";
export default function HeaderNav({ links }) {
  const items = useNavItems(links);
  const pathname = usePathname();
  return (
    <nav className="ms-3 hidden min-w-0 items-center gap-1 text-sm lg:flex xl:ms-6 xl:gap-2">
      {items.map((link) => {
        const active =
          !link.href.includes("#") &&
          (pathname === link.href || pathname.startsWith(link.href + "/"));
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-xl px-3 py-2.5 transition-colors ${active ? "bg-grove-soft font-bold text-grove" : "text-muted hover:bg-grove-soft/60 hover:text-grove"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
