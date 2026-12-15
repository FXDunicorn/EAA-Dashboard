"use client";
import { useEffect, useRef, useId, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "./icons";

export function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: string;
}) {
  const value = String(children);
  const inferred =
    value === "Conforme" || value === "Pubblicato" || value === "Chiuso"
      ? "green"
      : ["Non conforme", "Alta", "Scaduto"].includes(value)
        ? "red"
        : ["In corso", "In revisione", "In verifica"].includes(value)
          ? "purple"
          : [
                "Da valutare",
                "Da avviare",
                "Da definire",
                "Media",
                "Da validare",
              ].includes(value)
            ? "amber"
            : "gray";
  return (
    <span className={`badge ${tone || inferred}`}>
      <span className="status-dot" />
      {children}
    </span>
  );
}
export function Panel({
  title,
  eyebrow,
  children,
  action,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="text-link">
      {children}
      <Icon name="arrow" size={15} />
    </Link>
  );
}
export function Empty({
  title = "Nessun risultato",
  text = "Prova a modificare i filtri di ricerca.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="empty">
      <Icon name="search" size={28} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
export function Info({ children }: { children: ReactNode }) {
  return (
    <div className="info-box">
      <Icon name="info" size={18} />
      <div>{children}</div>
    </div>
  );
}
export function Progress({ value }: { value: number | null }) {
  return (
    <div className="progress-cell">
      <div
        className="progress-track"
        role="progressbar"
        aria-label={
          value === null ? "Avanzamento non definito" : "Criteri valutati"
        }
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value ?? undefined}
      >
        <div style={{ width: `${value ?? 0}%` }} />
      </div>
      <span>{value === null ? "—" : `${value}%`}</span>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const el = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    el?.showModal();
    return () => {
      el?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${drawer ? "drawer" : ""}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-head">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          aria-label="Chiudi finestra"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function DateText({ date }: { date: string }) {
  return (
    <>
      {new Intl.DateTimeFormat("it-IT", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Europe/Rome",
      }).format(new Date(date + "T12:00:00Z"))}
    </>
  );
}
