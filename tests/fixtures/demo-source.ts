import {
  importChecklist,
  createChecklist,
  criterionLabel,
} from "../../src/domain/templates.ts";
import { createManualGap } from "../../src/domain/model.ts";
import type {
  Assessment,
  Asset,
  ComponentType,
  ComponentUsage,
  Gap,
  Project,
} from "../../src/domain/model";

export const demoDate = "2026-10-26";
export const projects: Project[] = [
  {
    id: "PRJ-001",
    name: "Accessibilità servizi retail",
    description:
      "Analisi indipendenti di servizi e prodotti bancari, con esiti dai file di riferimento.",
    owner: "Elena Rossi",
    date: "2026-11-30",
    status: "In corso",
    color: "purple",
  },
  {
    id: "PRJ-002",
    name: "Funzionalità trasversali e canali digitali",
    description:
      "Valutazioni autonome delle funzionalità trasversali di accessibilità.",
    owner: "Marco Bianchi",
    date: "2026-12-15",
    status: "In corso",
    color: "blue",
  },
];
export const componentTypes: ComponentType[] = [
  {
    id: "identification",
    name: "Metodi di identificazione",
    description:
      "Identificazione dell’utente nel percorso di fruizione del servizio.",
  },
  {
    id: "signature",
    name: "Firme elettroniche",
    description: "Funzioni e percorsi per la sottoscrizione elettronica.",
  },
  {
    id: "security",
    name: "Sicurezza",
    description:
      "Accessibilità delle funzioni di sicurezza nel servizio bancario.",
  },
  {
    id: "payments",
    name: "Servizi di pagamento",
    description: "Funzionalità e percorsi di pagamento del consumatore.",
  },
];
export const assets: Asset[] = [
  {
    id: "SRV-001",
    eaaAreaIds: ["payment-accounts"],
    name: "XME Conto Gold",
    legalEntityId: "intesa-sanpaolo",
    kind: "service",
    description:
      "Valutazioni indipendenti del servizio e dei canali Web, App iOS e App Android.",
    owner: "Elena Rossi",
    version: "1.0-demo",
    channels: ["Servizio", "Web", "iOS", "Android"],
    projectIds: ["PRJ-001", "PRJ-002"],
    linkedProductIds: ["PRD-001"],
    linkedFunctionIds: ["CMP-001", "CMP-002", "CMP-003", "CMP-004"],
    source:
      "Nome e perimetro dal file Servizio; owner e versione sono dimostrativi.",
  },
  {
    id: "SRV-002",
    eaaAreaIds: ["consumer-credit"],
    name: "XME Mutuo",
    legalEntityId: "intesa-sanpaolo",
    kind: "service",
    description:
      "Servizio dimostrativo con uno scenario di valutazione fittizio, distinto dagli assessment digitali condivisi.",
    owner: "Da assegnare",
    version: "1.0-demo",
    channels: ["Servizio", "Web", "iOS", "Android"],
    projectIds: ["PRJ-001"],
    linkedProductIds: ["PRD-001"],
    linkedFunctionIds: ["CMP-001", "CMP-002", "CMP-003", "CMP-004"],
    source:
      "Servizio dimostrativo richiesto per provare la gestione di più servizi; nessun esito reale disponibile.",
  },
  {
    id: "SRV-003",
    eaaAreaIds: ["investments"],
    name: "Global Multimanager",
    legalEntityId: "intesa-sanpaolo",
    kind: "service",
    description:
      "Servizio dimostrativo con uno scenario di valutazione fittizio, distinto dagli assessment digitali condivisi.",
    owner: "Da assegnare",
    version: "1.0-demo",
    channels: ["Servizio", "Web", "iOS", "Android"],
    projectIds: ["PRJ-001"],
    linkedProductIds: ["PRD-001"],
    linkedFunctionIds: ["CMP-001", "CMP-002", "CMP-003", "CMP-004"],
    source:
      "Servizio dimostrativo richiesto per provare la gestione di più servizi; nessun esito reale disponibile.",
  },
  {
    id: "PRD-001",
    eaaAreaIds: ["payment-accounts", "consumer-credit", "investments"],
    name: "Codometro",
    legalEntityId: "intesa-sanpaolo",
    kind: "product",
    description:
      "Prodotto con hardware, software non Web, documentazione e servizi di supporto.",
    owner: "Luca Ferri",
    version: "1.0-demo",
    channels: ["Hardware", "Software non Web", "Documenti"],
    projectIds: ["PRJ-001"],
    source:
      "Nome e natura dal file Prodotto; owner e versione sono dimostrativi.",
  },
  {
    id: "CMP-001",
    name: "Metodi di identificazione",
    legalEntityId: "intesa-sanpaolo",
    kind: "component",
    categoryId: "identification",
    description: "Componente per l’identificazione, valutata autonomamente.",
    owner: "Marco Bianchi",
    version: "2.1-demo",
    channels: ["Web", "iOS", "Android"],
    projectIds: ["PRJ-002", "PRJ-001"],
    source:
      "Implementazione interamente dimostrativa; categoria dal file Componenti.",
  },
  {
    id: "CMP-002",
    name: "Firme elettroniche",
    legalEntityId: "intesa-sanpaolo",
    kind: "component",
    categoryId: "signature",
    description:
      "Modulo di firma di esempio, distinto dalla categoria funzionale Firme elettroniche.",
    owner: "Sara Conti",
    version: "1.2-demo",
    channels: ["Web"],
    projectIds: ["PRJ-002"],
    source:
      "Implementazione interamente dimostrativa; categoria dal file Componenti.",
  },
  {
    id: "CMP-003",
    name: "Sicurezza",
    legalEntityId: "intesa-sanpaolo",
    kind: "component",
    categoryId: "security",
    description: "Valutazione autonoma delle funzioni di sicurezza.",
    owner: "Da assegnare",
    version: "1.0",
    channels: ["Componente"],
    projectIds: ["PRJ-002"],
    source:
      "Foglio Sicurezza del file Componenti; implementazione da specificare.",
  },
  {
    id: "CMP-004",
    name: "Servizi di pagamento",
    legalEntityId: "intesa-sanpaolo",
    kind: "component",
    categoryId: "payments",
    description: "Valutazione autonoma delle funzionalità di pagamento.",
    owner: "Da assegnare",
    version: "1.0",
    channels: ["Componente"],
    projectIds: ["PRJ-002"],
    source:
      "Foglio Servizi di pagamento del file Componenti; implementazione da specificare.",
  },
];
export const usages: ComponentUsage[] = [];

function buildAssessment(
  id: string,
  assetId: string,
  name: string,
  channel?: string,
): Assessment {
  const asset = assets.find((a) => a.id === assetId)!;
  const template = importChecklist(asset, id, channel);
  const checks = template.checks;
  return {
    id,
    name,
    assetId,
    assetVersion: asset.version,
    projectId: asset.projectIds[0],
    status: "Bozza",
    version: "1.0",
    date: demoDate,
    owner: asset.owner,
    channels:
      asset.kind === "service"
        ? [channel!]
        : asset.kind === "component"
          ? ["Componente"]
          : ["Prodotto"],
    scope:
      asset.kind === "service"
        ? channel === "Servizio"
          ? "Riferimenti e criteri generali del servizio XME Conto Gold"
          : "Allegato 1, Sezione III, c)"
        : asset.kind === "component"
          ? "Allegato 1, Sezione IV, d) — Servizi bancari per i consumatori"
          : "Riferimenti e criteri del file Codometro",
    checks,
    references: template.references,
    history: [],
  };
}
export const assessments: Assessment[] = [
  buildAssessment("ASM-001", "SRV-001", "XME Conto Gold · Web", "Web"),
  buildAssessment("ASM-002", "PRD-001", "Codometro"),
  buildAssessment("ASM-003", "CMP-001", "Metodi di identificazione"),
  buildAssessment("ASM-004", "CMP-002", "Firme elettroniche"),
  buildAssessment("ASM-005", "SRV-001", "XME Conto Gold · App iOS", "iOS"),
  buildAssessment(
    "ASM-006",
    "SRV-001",
    "XME Conto Gold · App Android",
    "Android",
  ),
  buildAssessment(
    "ASM-007",
    "SRV-001",
    "XME Conto Gold · Servizio",
    "Servizio",
  ),
];
assessments.push(
  buildAssessment("ASM-008", "CMP-003", "Sicurezza"),
  buildAssessment("ASM-009", "CMP-004", "Servizi di pagamento"),
);
for (const [assetId, id] of [
  ["SRV-002", "ASM-010"],
  ["SRV-003", "ASM-011"],
]) {
  const asset = assets.find((a) => a.id === assetId)!;
  assessments.push({
    ...buildAssessment(id, assetId, `${asset.name} · Servizio`, "Servizio"),
    ...createChecklist(asset, id, "Servizio"),
    scope: "Analisi di prova: definire applicabilità e perimetro del servizio.",
  });
}
// One shared analysis per digital channel; original Excel provenance stays on checks.
for (const analysis of assessments.filter((a) =>
  ["Web", "iOS", "Android"].includes(a.channels[0]),
)) {
  analysis.sharedServiceIds = ["SRV-001", "SRV-002", "SRV-003"];
  analysis.name =
    analysis.channels[0] === "Web" ? "Web" : `App ${analysis.channels[0]}`;
  analysis.scope =
    "Analisi trasversale ai servizi · Allegato 1, Sezione III, c)";
}
// Explicitly fictional scenarios: never reuse source outcomes for these services.
for (const id of ["ASM-010", "ASM-011"]) {
  const analysis = assessments.find((a) => a.id === id)!;
  analysis.demoScenario = true;
  analysis.scope =
    "Scenario dimostrativo: esiti fittizi per presentare il flusso di valutazione.";
  const sample = analysis.checks.slice(0, 4);
  const referenceIds = new Set(sample.flatMap((check) => check.referenceIds));
  analysis.references = analysis.references.map((reference) =>
    referenceIds.has(reference.referenceId)
      ? { ...reference, applicability: "Sì" }
      : reference,
  );
  analysis.checks = analysis.checks.map((check) => {
    const index = sample.findIndex((item) => item.id === check.id);
    if (index < 0) return check;
    return {
      ...check,
      applicability: "Sì",
      outcome:
        index === 2
          ? "Non conforme"
          : index === 3
            ? "Non applicabile"
            : "Conforme",
      note:
        index === 2
          ? "ESEMPIO FITTIZIO: le istruzioni nel percorso di richiesta non sono disponibili in un formato accessibile equivalente."
          : "ESEMPIO FITTIZIO: esito inserito esclusivamente per dimostrare la piattaforma; non costituisce una verifica del servizio reale.",
    };
  });
}
export const gaps: Gap[] = [];
for (const [i, id] of ["ASM-001", "ASM-002", "ASM-007"].entries()) {
  const a = assessments.find((a) => a.id === id)!;
  const c = a.checks.find(
    (c) => c.outcome === "Non conforme" && c.applicability !== "No",
  )!;
  const g = createManualGap(gaps, a, c.id, demoDate, criterionLabel, {
    action:
      c.source?.action || "Definire l’intervento e documentare il retest.",
    owner: i === 1 ? "Team Prodotti (esempio)" : "Da assegnare",
  });
  gaps.push({
    ...g,
    status: i === 1 ? "In corso" : i === 2 ? "In verifica" : "Da avviare",
    description: "Esempio di Intervento da completare. " + g.description,
  });
}
for (const id of ["ASM-010", "ASM-011"]) {
  const analysis = assessments.find((a) => a.id === id)!;
  const check = analysis.checks.find((c) => c.outcome === "Non conforme")!;
  const intervention = createManualGap(
    gaps,
    analysis,
    check.id,
    demoDate,
    criterionLabel,
    {
      action:
        "ESEMPIO FITTIZIO: predisporre istruzioni accessibili equivalenti e verificare il percorso con un retest documentato.",
      owner:
        id === "ASM-010"
          ? "Team Mutui (esempio)"
          : "Team Investimenti (esempio)",
    },
  );
  gaps.push({
    ...intervention,
    status: "In corso",
    priority: "Alta",
    description: check.note,
  });
}
export const snapshots = [
  {
    name: "Servizio",
    total: 1053,
    conformant: 364,
    nonConformant: 263,
    notVerifiable: 18,
    notApplicable: 408,
    pending: 0,
  },
  {
    name: "Prodotto",
    total: 316,
    conformant: 56,
    nonConformant: 94,
    notVerifiable: 9,
    notApplicable: 157,
    pending: 0,
  },
  {
    name: "Componenti",
    total: 444,
    conformant: 0,
    nonConformant: 0,
    notVerifiable: 0,
    notApplicable: 0,
    pending: 444,
  },
];
export const ambiguities = [
  [
    "A27",
    "Descrizioni da completare e verificare",
    "32 codici non hanno testo esplicativo. Esistono descrizioni discordanti tra fogli: per WCAG si mostrano prioritariamente i testi dei fogli WCAG, conservando le varianti.",
  ],
  [
    "A01 / A02",
    "Baseline normativa",
    "Fonte legislativa completa, edizione UNI/EN e livello WCAG da confermare.",
  ],
  [
    "A03 / A21",
    "Valutazione delle componenti",
    "Il servizio riporta Non conforme, mentre le quattro checklist Componenti non contengono esiti.",
  ],
  [
    "A05",
    "Rimandi non coerenti",
    "Alcuni riferimenti testuali a fogli e colonne richiedono riconciliazione.",
  ],
  [
    "A07",
    "Terminali self-service",
    "Lo stesso localizzatore q)(i) identifica più sottorequisiti; servono ID distinti.",
  ],
  [
    "A19 / A20",
    "Conteggi e applicabilità",
    "Il file Componenti conta un riferimento comune ma non contiene decisioni di applicabilità.",
  ],
  [
    "A22",
    "Ultima riga della checklist",
    "UNI 11.8.5 è incluso nel catalogo, anche se le convalide Excel si fermano alla riga precedente.",
  ],
  [
    "A24 / A25",
    "Mapping e riuso",
    "Perimetro operativo confermato: ogni componente è valutata solo su Allegato 1, Sezione IV, d). Il testo completo e l’edizione restano da validare.",
  ],
];
