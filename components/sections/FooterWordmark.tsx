"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import styles from "./Footer.module.css";

export default function FooterWordmark() {
  const pathname = usePathname();

  // A link to the page you're already on goes nowhere, so on the homepage scroll up instead.
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const newTab = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (pathname !== "/" || newTab) return;
    e.preventDefault();
    window.scrollTo({ top: 0 });
  };

  return (
    <Link className={styles.wordmark} href="/" aria-label="Slidez home" onClick={onClick}>
      Slidez
    </Link>
  );
}
