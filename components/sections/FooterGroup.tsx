"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./Footer.module.css";

export default function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.group}>
      <h3 className={styles.heading}>
        <span>{title}</span>
        <button
          type="button"
          aria-label={title}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(value => !value)}
        >
          {title}
        </button>
      </h3>
      <ul id={panelId} className={styles.items} data-open={open}>
        {children}
      </ul>
    </div>
  );
}
