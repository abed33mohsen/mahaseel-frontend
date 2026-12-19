"use client";
import Link, { useLinkStatus } from "next/link";
import Logo from "@/components/Logo";

function HomeLinkContent({ name }) {
  const { pending } = useLinkStatus();
  return (
    <span aria-busy={pending} className="relative inline-flex py-1">
      <Logo name={name} />
    </span>
  );
}

export default function HomeLink({ name }) {
  return (
    <Link
      href="/"
      prefetch={true}
      aria-label={name}
      className="shrink-0 rounded-lg"
    >
      <HomeLinkContent name={name} />
    </Link>
  );
}
