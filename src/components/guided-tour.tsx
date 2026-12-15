"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "./store";
import { analysisHome, dashboardHome } from "@/domain/workspace-navigation";

export function GuidedTour({ onClose }: { onClose: () => void }) {
  const { assets } = useStore();
  const service = assets.find(
    (asset) =>
      asset.kind === "service" && asset.legalEntityId === "intesa-sanpaolo",
  );
  const servicePath = service ? `/services/${service.id}` : analysisHome;
  const steps = [
    {
      title: "La Dashboard riepiloga lo stato dell’analisi",
      route: dashboardHome,
      selector: ".dashboard-combobox",
      text: "La Dashboard serve a riepilogare lo stato dell’analisi. Nella prima tendina scegli la tipologia di servizio oppure Prodotti o Funzionalità trasversali; nella seconda scegli tutti gli elementi della tipologia oppure un singolo elemento. Trovi l’avanzamento, l’applicabilità dei riferimenti normativi, gli esiti dei criteri e gli interventi aperti. Per i servizi puoi includere anche gli elementi collegati. Questa sezione è in sola lettura; per compilare, passa ad Analisi.",
    },
    {
      title: "Parti dall’oggetto da analizzare",
      route: analysisHome,
      selector: '[data-tour="analysis-services"]',
      text: "Qui trovi i servizi, organizzati per ambito EAA. Più sotto sono disponibili prodotti e funzionalità trasversali. Puoi aprire un’analisi esistente o aggiungere un servizio.",
    },
    {
      title: "La compilazione del servizio",
      route: servicePath,
      selector: '[data-tour="analysis-tabs"]',
      text: "Servizio raccoglie i riferimenti del servizio. Assessment digitali contiene Web, iOS e Android. Il tab FPC è riservato ai criteri funzionali, in attesa del documento da integrare.",
    },
    {
      title: "Leggi il riferimento normativo",
      route: servicePath,
      selector: '[data-tour="reference-heading"]',
      section: "evaluation",
      text: "Ogni accordion contiene un riferimento normativo con la sua descrizione e i criteri collegati. Aprilo per iniziare: i riferimenti possono essere affrontati nell’ordine che preferisci.",
    },
    {
      title: "Prima l’applicabilità",
      route: servicePath,
      selector: '[data-tour="applicability"]',
      section: "evaluation",
      expand: true,
      text: "Scegli Sì se il riferimento riguarda il servizio, No se l’intero blocco è escluso. Il tour non imposta risposte: la decisione rimane tua. Puoi continuare il tour anche senza compilare.",
    },
    {
      title: "Poi i singoli criteri",
      route: servicePath,
      selector: '[data-tour="criterion-row"]',
      section: "evaluation",
      expand: true,
      text: "Quando il riferimento è applicabile, Valuta apre il criterio. Esito e motivazione sono obbligatori. Puoi allegare file o link e, per una non conformità, descrivere un intervento facoltativo. Nessuna valutazione viene salvata dal tour.",
    },
    {
      title: "Gli assessment digitali",
      route: servicePath,
      selector: ".digital-assessment-accordion > summary",
      section: "digital",
      text: "Apri Web, App iOS o App Android per valutarli separatamente. Ogni canale mantiene un’analisi unica collegata ai servizi di Intesa Sanpaolo: non devi ricompilarla da ciascun servizio.",
    },
    {
      title: "L’archivio dell’analisi",
      route: servicePath,
      selector: '[data-tour="archive"]',
      section: "evaluation",
      text: "Valutazioni salvate raccoglie i criteri già valutati con esito, motivazione ed eventuali file e link. È una raccolta consultabile della singola analisi. Gli interventi si gestiscono dalla voce dedicata nella sidebar.",
    },
    {
      title: "Gestisci gli interventi",
      route: "/gaps",
      selector: ".interventions-toolbar",
      text: "Durante la valutazione, scegli Non conforme e descrivi la criticità. Se compili anche l’intervento proposto, viene salvato insieme alla valutazione e compare qui. Puoi poi assegnare l’owner attività, modificare priorità, scadenza e stato. Evidenze e intervento sono facoltativi; prima di chiudere un intervento, documenta il retest. I filtri aiutano a ritrovare le attività da seguire.",
    },
  ];
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);
  const [missing, setMissing] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const step = steps[index];
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [index, onClose]);
  useEffect(() => {
    let frame = 0;
    let disposed = false;
    let found: HTMLElement | null = null;
    let scrolled = false;
    const reset = requestAnimationFrame(() => {
      setRect(null);
      setMissing(false);
    });
    if (pathname !== step.route) {
      router.push(step.route);
      return () => cancelAnimationFrame(reset);
    }
    function update() {
      if (disposed) return;
      if (step.section) {
        const tab = document.getElementById(`analysis-tab-${step.section}`);
        if (tab?.getAttribute("aria-selected") === "false") {
          tab.click();
          return;
        }
      }
      if (step.expand) {
        const accordion = document.querySelector<HTMLDetailsElement>(
          '#analysis-section .evaluation-accordion:has([data-tour="criterion-row"])',
        );
        if (accordion && !accordion.open) {
          accordion.querySelector("summary")?.click();
          return;
        }
      }
      found = document.querySelector<HTMLElement>(step.selector);
      if (!found) return;
      if (!scrolled) {
        found.scrollIntoView({ block: "center", behavior: "instant" });
        scrolled = true;
      }
      const box = found.getBoundingClientRect();
      const next = {
        top: Math.max(8, box.top - 5),
        left: Math.max(8, box.left - 5),
        width: Math.min(box.width + 10, window.innerWidth - 16),
        height: Math.min(box.height + 10, window.innerHeight - 16),
      };
      setRect((previous) =>
        previous &&
        Object.keys(next).every(
          (key) =>
            previous[key as keyof typeof next] ===
            next[key as keyof typeof next],
        )
          ? previous
          : next,
      );
      setMissing(false);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    const observer = new MutationObserver(schedule);
    observer.observe(document.getElementById("main-content") || document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "aria-selected"],
    });
    window.addEventListener("resize", schedule);
    document.addEventListener("scroll", schedule, true);
    frame = requestAnimationFrame(update);
    const timeout = setTimeout(() => {
      if (!found) setMissing(true);
    }, 5000);
    return () => {
      disposed = true;
      cancelAnimationFrame(reset);
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("scroll", schedule, true);
    };
  }, [
    index,
    pathname,
    step.route,
    step.selector,
    step.section,
    step.expand,
    router,
  ]);
  return (
    <div className="guided-tour-layer">
      {rect && (
        <div
          aria-hidden="true"
          className="guided-tour-highlight"
          style={rect}
        />
      )}
      <div
        ref={card}
        role="region"
        aria-label="Tour guidato della piattaforma"
        className="guided-tour-card"
      >
        <div className="guide-step-count">
          Tour guidato · {index + 1} di {steps.length}
        </div>
        <h2 ref={heading} tabIndex={-1}>
          {step.title}
        </h2>
        <p>{step.text}</p>
        {missing && (
          <p role="status">
            Questo elemento non è disponibile in questa vista. Puoi passare al
            prossimo punto.
          </p>
        )}
        <div className="guided-tour-actions">
          <button type="button" className="text-link" onClick={onClose}>
            Termina tour
          </button>
          <button
            type="button"
            className="button secondary small"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          >
            Indietro
          </button>
          <button
            type="button"
            className="button primary small"
            onClick={() =>
              index === steps.length - 1 ? onClose() : setIndex(index + 1)
            }
          >
            {index === steps.length - 1 ? "Fine" : "Avanti"}
          </button>
        </div>
      </div>
    </div>
  );
}
