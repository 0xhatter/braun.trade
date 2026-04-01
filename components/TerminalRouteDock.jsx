"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./TerminalRouteDock.module.css";

const routes = [
  { href: "/", label: "Home" },
  { href: "/braun.trade", label: "B.T" },
  { href: "/braun.tradev2", label: "B2" },
  { href: "/terminal-v2", label: "V2" },
  { href: "/terminal-v3", label: "V3" },
  { href: "/terminal-v4", label: "V4" },
  { href: "/terminal-v5", label: "V5" },
  { href: "/terminal-v6", label: "V6" },
  { href: "/terminal-v7", label: "V7" },
  { href: "/terminal-v8", label: "V8" },
  { href: "/terminal-v9", label: "V9" },
  { href: "/terminal-v10", label: "V10" },
  { href: "/terminal-v11", label: "V11" },
  { href: "/terminal-v13", label: "V13" },
];

export default function TerminalRouteDock() {
  const pathname = usePathname();

  if (pathname === "/braun.trade" || pathname === "/braun.tradev2") {
    return null;
  }

  return (
    <nav className={styles.dock} aria-label="Terminal routes">
      {routes.map((route) => {
        const isActive = pathname === route.href;

        return (
          <Link
            key={route.href}
            href={route.href}
            className={[styles.link, isActive ? styles.active : ""].filter(Boolean).join(" ")}
          >
            {route.label}
          </Link>
        );
      })}
    </nav>
  );
}
