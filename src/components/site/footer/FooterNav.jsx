"use client";
import Link from "next/link";
import { useSignedIn } from "@/features/auth/use-signed-in";
export default function FooterNav({ links, authLinks, }) {
    const signedIn = useSignedIn();
    // Signed-in users only get the marketplace link: no landing anchors, no login/signup.
    const items = signedIn
        ? links.filter((l) => l.href === "/market")
        : [...links, ...authLinks];
    return (<nav className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      {items.map((l) => (<Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center rounded-lg px-1 text-muted hover:text-ink">
          {l.label}
        </Link>))}
    </nav>);
}
