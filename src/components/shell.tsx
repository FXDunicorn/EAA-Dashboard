"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "./icons";
import {
  dashboardHome,
  analysisHome,
  dashboardInterventions,
  workspaceMode,
} from "@/domain/workspace-navigation";
import { analysisHref } from "@/domain/model";
import { useStore } from "./store";
import { PlatformGuide } from "./platform-guide";
import { GuidedTour } from "./guided-tour";
import { ProfileMenu } from "./profile-menu";

export const navigation: { href: string; label: string; icon: IconName }[] = [
  {
    href: dashboardHome,
    label: "Dashboard",
    icon: "dashboard",
  },
  { href: "/services", label: "Servizi", icon: "services" },
  { href: "/products", label: "Prodotti", icon: "products" },
  {
    href: "/components",
    label: "Funzionalità trasversali",
    icon: "components",
  },
  { href: "/channels", label: "Assessment", icon: "assessments" },
  { href: "/gaps", label: "Interventi", icon: "gaps" },
];
const perimeterPaths = new Set([
  "/services",
  "/products",
  "/components",
  "/channels",
]);
function subscribeMobile(callback: () => void) {
  const media = window.matchMedia("(max-width: 760px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const mobileSnapshot = () => window.matchMedia("(max-width: 760px)").matches;
const desktopSnapshot = () => false;
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const mode = workspaceMode(pathname);
  const currentNavigation =
    mode === "selection"
      ? []
      : [
          {
            href: dashboardHome,
            label: "Dashboard",
            icon: "dashboard" as IconName,
          },
          {
            href: analysisHome,
            label: "Analisi",
            icon: "assessments" as IconName,
          },
          {
            href: "/catalog",
            label: "Catalogo normativo",
            icon: "catalog" as IconName,
          },
          {
            href: mode === "dashboard" ? dashboardInterventions : "/gaps",
            label: "Interventi",
            icon: "gaps" as IconName,
          },
        ];
  const scrollContainer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollContainer.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    mobileSnapshot,
    desktopSnapshot,
  );
  const sidebarRef = useRef<HTMLElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const hadMobileOpen = useRef(false);
  useEffect(() => {
    if (mobileOpen && isMobile)
      sidebarRef.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
    else if (hadMobileOpen.current) mobileButtonRef.current?.focus();
    hadMobileOpen.current = mobileOpen;
  }, [mobileOpen, isMobile]);
  const [query, setQuery] = useState("");
  const [help, setHelp] = useState(false);
  const [tour, setTour] = useState(false);
  const {
    assets,
    assessments,
    gaps,
    notice,
    setNotice,
    canUndoDeletion,
    undoDeleteGap,
  } = useStore();
  const legacy = pathname.startsWith("/assessments/")
    ? assessments.find((a) => a.id === pathname.split("/")[2])
    : undefined;
  const activePath =
    pathname === "/dashboard"
      ? dashboardHome
      : legacy
        ? analysisHref(legacy, assets).split("?")[0]
        : pathname === "/assessments"
          ? "/services"
          : pathname;
  const active = [
    ...currentNavigation,
    ...(mode === "analysis" ? navigation : []),
  ]
    .sort((a, b) => b.href.length - a.href.length)
    .find((n) => activePath === n.href || activePath.startsWith(`${n.href}/`));
  const perimeterActive = !!active && perimeterPaths.has(active.href);
  const results =
    query.trim().length > 1
      ? [
          ...currentNavigation.map((n) => ({
            name: n.label,
            href: n.href,
            type: "Sezione",
          })),
          ...assets.map((a) => ({
            name: a.name,
            href: `/${a.kind === "service" ? "services" : a.kind === "product" ? "products" : "components"}/${a.id}`,
            type: "Oggetto",
          })),
          ...assessments.map((a) => ({
            name: `${a.id} · ${a.name}`,
            href: analysisHref(a, assets),
            type: "Analisi",
          })),
          ...gaps.map((g) => ({
            name: `${g.id} · ${g.title}`,
            href: `/gaps/${g.id}`,
            type: "Intervento",
          })),
        ]
          .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 7)
      : [];
  function renderNavLink(n: (typeof navigation)[number]) {
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={
          active?.href === n.href ||
          (n.href === analysisHome && perimeterActive)
            ? "page"
            : undefined
        }
        className={`nav-link ${active?.href === n.href || (n.href === analysisHome && perimeterActive) ? "active" : ""}`}
        onClick={() => setMobileOpen(false)}
      >
        <Icon name={n.icon} size={19} />
        <span>{n.label}</span>
        {(n.href === "/gaps" || n.href === dashboardInterventions) && (
          <span className="nav-count">
            {gaps.filter((g) => g.status !== "Chiuso").length}
          </span>
        )}
      </Link>
    );
  }
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/legal-entities"
  ) {
    return (
      <div
        className={`entity-entry-shell${pathname !== "/legal-entities" ? " demo-login-shell" : ""}`}
      >
        <a href="#main-content" className="skip-link">
          Vai al contenuto
        </a>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="main-footer">
          EAA Evaluation Platform · Dati dimostrativi
        </footer>
      </div>
    );
  }
  return (
    <div
      className="app-shell"
      onKeyDown={(e) => {
        if (e.defaultPrevented) return;
        const target = e.target;
        if (
          target instanceof HTMLElement &&
          target.getAttribute("role") === "tab" &&
          ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
        ) {
          const tabs = Array.from(
            target
              .closest('[role="tablist"]')
              ?.querySelectorAll<HTMLButtonElement>(
                '[role="tab"]:not(:disabled)',
              ) ?? [],
          );
          const current = tabs.indexOf(target as HTMLButtonElement);
          const next =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? tabs.length - 1
                : (current + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) %
                  tabs.length;
          if (tabs[next]) {
            e.preventDefault();
            tabs[next].focus();
            tabs[next].click();
          }
        }
        if (e.key === "Escape") {
          setMobileOpen(false);
          setQuery("");
        }
      }}
    >
      <a href="#main-content" className="skip-link">
        Vai al contenuto
      </a>
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Chiudi navigazione"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        id="primary-navigation"
        ref={sidebarRef}
        inert={isMobile && !mobileOpen}
        onKeyDown={(event) => {
          if (!isMobile || !mobileOpen || event.key !== "Tab") return;
          const elements = Array.from(
            sidebarRef.current?.querySelectorAll<HTMLElement>(
              "a[href],button:not(:disabled)",
            ) || [],
          ).filter((item) => item.getClientRects().length);
          const first = elements[0],
            last = elements.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        className={`sidebar ${mobileOpen ? "is-open" : ""}`}
        aria-label="Navigazione principale"
      >
        <Link
          href={dashboardHome}
          className="brand legal-entity-sidebar-brand"
          aria-label="Dashboard Intesa Sanpaolo"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/branding/intesa-sanpaolo.svg"
            alt="Intesa Sanpaolo"
            width={356}
            height={40}
            priority
          />
        </Link>
        <nav aria-label="Sezioni della piattaforma">
          {currentNavigation.map(renderNavLink)}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-link help-link" onClick={() => setHelp(true)}>
            <Icon name="help" size={19} />
            <span>Guida</span>
            <Icon name="external" size={14} />
          </button>
          <ProfileMenu onNavigate={() => setMobileOpen(false)} />
          <div className="sidebar-footer">
            EAA <span>v0.1 · Locale</span>
          </div>
        </div>
      </aside>
      <div className="main-shell" ref={scrollContainer}>
        <header className="topbar">
          <button
            className="icon-button mobile-toggle"
            ref={mobileButtonRef}
            aria-controls="primary-navigation"
            aria-label={mobileOpen ? "Chiudi navigazione" : "Apri navigazione"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <Icon name="menu" />
          </button>
          <div className="topbar-actions">
            {mode === "analysis" && (
              <div className="global-search">
                <Icon name="search" size={17} />
                <input
                  aria-label="Cerca nel workspace"
                  placeholder="Cerca nel workspace…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    const target = e.target;
                    if (
                      target instanceof HTMLElement &&
                      target.getAttribute("role") === "tab" &&
                      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                    ) {
                      const tabs = Array.from(
                        target
                          .closest('[role="tablist"]')
                          ?.querySelectorAll<HTMLButtonElement>(
                            '[role="tab"]:not(:disabled)',
                          ) ?? [],
                      );
                      const current = tabs.indexOf(target as HTMLButtonElement);
                      const next =
                        e.key === "Home"
                          ? 0
                          : e.key === "End"
                            ? tabs.length - 1
                            : (current +
                                (e.key === "ArrowRight" ? 1 : -1) +
                                tabs.length) %
                              tabs.length;
                      if (tabs[next]) {
                        e.preventDefault();
                        tabs[next].focus();
                        tabs[next].click();
                      }
                    }
                    if (e.key === "Escape") setQuery("");
                  }}
                />
                {query && (
                  <div className="search-results">
                    {results.length ? (
                      results.map((r) => (
                        <Link
                          key={r.href}
                          href={r.href}
                          onClick={() => setQuery("")}
                        >
                          <span>{r.name}</span>
                          <small>{r.type}</small>
                        </Link>
                      ))
                    ) : (
                      <p>
                        {query.trim().length < 2
                          ? "Inserisci almeno due caratteri."
                          : "Nessun risultato."}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="main-footer">
          <span>EAA Evaluation Platform</span>
          <span>
            Dati dimostrativi · Le modifiche si azzerano ricaricando la pagina
          </span>
        </footer>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          <span>{notice}</span>
          {canUndoDeletion && mode === "analysis" && (
            <button className="undo-delete" onClick={undoDeleteGap}>
              Annulla eliminazione
            </button>
          )}
          <button onClick={() => setNotice("")} aria-label="Chiudi messaggio">
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {help && (
        <PlatformGuide
          onClose={() => setHelp(false)}
          onStartTour={() => {
            setHelp(false);
            setMobileOpen(false);
            setTour(true);
          }}
        />
      )}
      {tour && <GuidedTour onClose={() => setTour(false)} />}
    </div>
  );
}
