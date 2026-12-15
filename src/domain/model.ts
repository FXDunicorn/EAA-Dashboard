import { isBundledEvidence } from "./xme-evidence.ts";

export type Outcome = "Conforme" | "Non conforme" | "Non applicabile";
export type GapStatus =
  "Da avviare" | "In corso" | "In verifica" | "Chiuso" | "Sospeso";
export type AssetKind = "service" | "product" | "component";
export type ServiceCategoryId =
  | "credit-contracts"
  | "investment-services"
  | "payment-services"
  | "payment-account-services"
  | "e-commerce";
export type Applicability = "Sì" | "No" | "Da definire";
export type AssessmentStatus = "Bozza" | "In revisione" | "Pubblicato";
export interface Project {
  id: string;
  name: string;
  description: string;
  owner: string;
  date: string;
  status: string;
  color: string;
}
export interface Asset {
  serviceCategoryId?: ServiceCategoryId;
  legalEntityId: string;
  eaaAreaIds?: string[];
  id: string;
  name: string;
  kind: AssetKind;
  description: string;
  owner: string;
  version: string;
  channels: string[];
  projectIds: string[];
  categoryId?: string;
  linkedProductIds?: string[];
  linkedFunctionIds?: string[];
  source: string;
}
export interface ComponentType {
  id: string;
  name: string;
  description: string;
}
export interface ComponentUsage {
  id: string;
  componentId: string;
  componentVersion: string;
  parentId: string;
  parentVersion: string;
  channel: string;
  journey: string;
  status: "Da verificare" | "Verificato";
}
export interface Evidence {
  id: string;
  name: string;
  kind: "image" | "video" | "pdf" | "link" | "file";
  url: string;
  size?: number;
}
export interface SourceRecord {
  action?: string;
  owner?: string;
  due?: string;
  file: string;
  sheet: string;
  cell: string;
  sha256: string;
  originalOutcome: string;
}
export interface ReferenceDecision {
  source?: SourceRecord | null;
  outcome?: Outcome | null;
  originalOutcome?: string;
  referenceId: string;
  applicability: Applicability;
  note: string;
}
export interface Check {
  technicalTable?: string;
  catalogSource?: {
    file: string;
    sheet: string;
    cell: string;
    sha256: string;
    tables: string[];
    links: { file: string; sheet: string; cell: string }[];
  };
  source?: SourceRecord;
  id: string;
  criterionId: string;
  channel: string;
  requirementId: string;
  referenceIds: string[];
  applicability: Applicability;
  outcome: Outcome | null;
  note: string;
  evidence: string | null;
  attachments: Evidence[];
}
export interface Revision {
  version: string;
  date: string;
  status: AssessmentStatus;
  author: string;
  note: string;
  checks: Check[];
  references: ReferenceDecision[];
}
export interface Assessment {
  demoScenario?: boolean;
  id: string;
  name: string;
  assetId: string;
  assetVersion: string;
  sharedServiceIds?: string[];
  projectId: string;
  status: AssessmentStatus;
  version: string;
  date: string;
  owner: string;
  channels: string[];
  scope: string;
  checks: Check[];
  references: ReferenceDecision[];
  history: Revision[];
  templateCount?: number;
}
export interface Gap {
  deleted?: boolean;
  id: string;
  title: string;
  description: string;
  status: GapStatus;
  priority: "Alta" | "Media" | "Bassa";
  owner: string;
  due: string;
  assessmentId: string;
  checkIds: string[];
  assetIds: string[];
  action: string;
  events: { date: string; label: string }[];
  verified: boolean;
}
export interface Requirement {
  id: string;
  code: string;
  title: string;
  description: string;
  mapping: string;
  validation: string;
  source: string;
}
export function summarizeChecks(checks: Check[]) {
  const active = checks.filter((c) => c.applicability !== "No");
  const count = (o: Outcome) => active.filter((c) => c.outcome === o).length;
  const conformant = count("Conforme"),
    nonConformant = count("Non conforme");
  const completed = active.filter((c) => c.outcome !== null).length;
  return {
    total: checks.length,
    active: active.length,
    conformant,
    nonConformant,
    notApplicable: count("Non applicabile"),
    pending: active.length - completed,
    completed,
    examined: completed,
    excluded: checks.filter((c) => c.applicability === "No").length,
    pendingScope: checks.filter((c) => c.applicability === "Da definire")
      .length,
    coverage: active.length
      ? Math.round((completed / active.length) * 100)
      : null,
    conformity:
      conformant + nonConformant
        ? Math.round((conformant / (conformant + nonConformant)) * 100)
        : null,
  };
}
export function isOverdue(gap: Pick<Gap, "due" | "status">, asOf: string) {
  return Boolean(gap.due) && gap.due < asOf && gap.status !== "Chiuso";
}
export function countEvidence(
  check: Pick<Check, "attachments" | "evidence">,
): number {
  const text = check.evidence?.trim();
  return (
    check.attachments.length +
    (text && !check.attachments.some((file) => file.name === text) ? 1 : 0)
  );
}
export function validateCheck(check: Check): string | null {
  if (
    check.outcome &&
    !["Conforme", "Non conforme", "Non applicabile"].includes(check.outcome)
  )
    return "Esito non ammesso.";
  if (check.outcome === "Non applicabile" && !check.note.trim())
    return "Inserisci una motivazione per la non applicabilità.";
  if (check.outcome && check.applicability !== "Sì")
    return "Il riferimento normativo deve essere applicabile prima di assegnare un esito.";
  for (const e of check.attachments) {
    if (e.kind === "link") {
      try {
        if (!["https:", "http:"].includes(new URL(e.url).protocol))
          return "Usa un link HTTP o HTTPS.";
      } catch {
        return "Link non valido.";
      }
    } else if (!e.url.startsWith("blob:") && !isBundledEvidence(e))
      return "Evidenza locale non valida.";
  }
  return null;
}
export function updateCheck(assessment: Assessment, check: Check): Assessment {
  if (assessment.status === "Pubblicato")
    throw new Error("Le revisioni pubblicate sono in sola lettura.");
  const existing = assessment.checks.find((c) => c.id === check.id);
  if (!existing) throw new Error("Criterio non presente nell’analisi.");
  // Identity and applicability come from the template and the normative reference, never the editor.
  const next = {
    ...existing,
    outcome: check.outcome,
    note: check.note,
    evidence: check.evidence,
    attachments: check.attachments.map((e) => ({ ...e })),
  };
  const error = validateCheck(next);
  if (error) throw new Error(error);
  return {
    ...assessment,
    checks: assessment.checks.map((c) => (c.id === next.id ? next : c)),
  };
}
export function updateReference(
  assessment: Assessment,
  decision: ReferenceDecision,
): Assessment {
  if (assessment.status === "Pubblicato")
    throw new Error("Le revisioni pubblicate sono in sola lettura.");
  if (
    !assessment.references.some((r) => r.referenceId === decision.referenceId)
  )
    throw new Error("Riferimento non presente.");
  const references = assessment.references.map((r) =>
    r.referenceId === decision.referenceId ? { ...decision } : r,
  );
  const checks = assessment.checks.map((c) => {
    const applicability: Applicability =
      references.find((r) => r.referenceId === c.requirementId)
        ?.applicability || "Da definire";
    // Keep recorded results when changing scope; they are excluded from active counts until applicable again.
    return { ...c, applicability };
  });
  return { ...assessment, references, checks };
}
export function publishAssessment(a: Assessment, date: string): Assessment {
  if (a.status === "Pubblicato") throw new Error("Revisione già pubblicata.");
  if (a.references.some((r) => r.applicability === "Da definire"))
    throw new Error("Definisci l’applicabilità di tutti i riferimenti.");
  if (a.checks.some((c) => c.applicability === "Sì" && !c.outcome))
    throw new Error(
      "Completa tutti i criteri applicabili prima di pubblicare.",
    );
  for (const c of a.checks.filter((c) => c.applicability === "Sì")) {
    const error = validateCheck(c);
    if (error) throw new Error(error);
  }
  return { ...a, status: "Pubblicato", date };
}
export function createRevision(a: Assessment, date: string): Assessment {
  if (a.status !== "Pubblicato")
    throw new Error(
      "Pubblica la revisione corrente prima di crearne una nuova.",
    );
  const snapshot: Revision = {
    version: a.version,
    date: a.date,
    status: a.status,
    author: a.owner,
    note: "Revisione pubblicata",
    checks: structuredClone(a.checks),
    references: structuredClone(a.references),
  };
  const [major, minor] = a.version.split(".").map(Number);
  return {
    ...a,
    version: `${major}.${(minor || 0) + 1}`,
    status: "Bozza",
    date,
    checks: structuredClone(a.checks),
    references: structuredClone(a.references),
    history: [snapshot, ...a.history],
  };
}
export function syncGaps(
  gaps: Gap[],
  assessment: Assessment,
  date: string,
  label: (id: string) => string,
  createMissing = false,
): Gap[] {
  const result = gaps.map((g) => ({ ...g }));
  for (const c of assessment.checks) {
    const existing = result.find(
      (g) =>
        !g.deleted &&
        g.assessmentId === assessment.id &&
        g.checkIds.includes(c.id),
    );
    if (c.applicability !== "No" && c.outcome === "Non conforme") {
      if (existing) {
        if (existing.status === "Chiuso") {
          existing.status = "Da avviare";
          existing.verified = false;
          existing.events = [
            ...existing.events,
            {
              date,
              label: "Non conformità rilevata nuovamente: Intervento riaperto.",
            },
          ];
        }
        continue;
      }
      if (!createMissing) continue;
      const serial =
        Math.max(
          0,
          ...result.map((g) => Number(g.id.replace("GAP-", "")) || 0),
        ) + 1;
      result.push({
        id: `GAP-${String(serial).padStart(3, "0")}`,
        title: label(c.criterionId),
        description: c.note || "Non conformità registrata sul criterio.",
        status: "Da avviare",
        priority: "Media",
        owner:
          c.source?.owner || (c.source ? "Da assegnare" : assessment.owner),
        due: c.source?.due || "",
        assessmentId: assessment.id,
        checkIds: [c.id],
        assetIds: assessment.sharedServiceIds
          ? [...assessment.sharedServiceIds]
          : [assessment.assetId],
        action: c.source?.action || "Da definire",
        verified: false,
        events: [
          {
            date,
            label: `Intervento generato automaticamente dalla revisione ${assessment.version}.`,
          },
        ],
      });
    } else if (existing && existing.status !== "Chiuso") {
      existing.verified = false;
      if (c.applicability === "Sì" && c.outcome === "Conforme")
        existing.status = "In verifica";
    }
  }
  return result;
}
export function updateGapStatus(gap: Gap, status: GapStatus): Gap {
  if (status === "Chiuso" && !gap.verified)
    throw new Error(
      "La chiusura richiede un retest documentato su tutti i criteri.",
    );
  return { ...gap, status };
}

export function orderAnalyses(
  items: Assessment[],
  assets: Asset[],
): Assessment[] {
  const byId = new Map(assets.map((a) => [a.id, a]));
  const rank = (a: Assessment) => {
    const kind = byId.get(a.assetId)?.kind;
    if (kind === "product") return 1;
    if (kind === "component") return 2;
    return (
      ({ Servizio: 0, Web: 3, iOS: 4, Android: 5 } as Record<string, number>)[
        a.channels[0]
      ] ?? 6
    );
  };
  return [...items].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (rank(a) === 2
        ? assets.findIndex((x) => x.id === a.assetId) -
          assets.findIndex((x) => x.id === b.assetId)
        : 0) ||
      a.id.localeCompare(b.id),
  );
}

export function matchesAnalysisScope(
  a: Assessment | undefined,
  assets: Asset[],
  scope: string,
): boolean {
  if (scope === "all") return true;
  if (!a) return false;
  const kind = assets.find((x) => x.id === a.assetId)?.kind;
  if (scope === "product" || scope === "component") return kind === scope;
  if (scope === "service")
    return kind === "service" && a.channels[0] === "Servizio";
  if (scope === "app")
    return kind === "service" && ["iOS", "Android"].includes(a.channels[0]);
  return kind === "service" && a.channels[0] === scope;
}

export function createManualGap(
  gaps: Gap[],
  assessment: Assessment,
  checkId: string,
  date: string,
  label: (id: string) => string,
  input: { action: string; owner: string },
): Gap {
  const check = assessment.checks.find((c) => c.id === checkId);
  if (
    !check ||
    check.outcome !== "Non conforme" ||
    check.applicability === "No"
  )
    throw new Error(
      "Scegli un criterio non conforme nel perimetro dell’analisi.",
    );
  if (
    gaps.some(
      (g) =>
        !g.deleted &&
        g.assessmentId === assessment.id &&
        g.checkIds.includes(checkId),
    )
  )
    throw new Error("Questo criterio è già collegato a un intervento.");
  const created = syncGaps(
    gaps,
    { ...assessment, checks: [check] },
    date,
    label,
    true,
  ).find((g) => !gaps.some((old) => old.id === g.id))!;
  return {
    ...created,
    action: input.action.trim() || "Da definire",
    owner: input.owner.trim() || "Da assegnare",
    events: [
      {
        date,
        label: "Intervento creato manualmente dal criterio non conforme.",
      },
    ],
  };
}

/** Shared channel analyses are linked once and counted once in aggregate views. */
export function analysisBelongsToAsset(analysis: Assessment, assetId: string) {
  return (
    analysis.sharedServiceIds?.includes(assetId) ?? analysis.assetId === assetId
  );
}

export function clusterAnalyses(items: Assessment[], assets: Asset[]) {
  const ordered = orderAnalyses(items, assets);
  const kind = (a: Assessment) => assets.find((x) => x.id === a.assetId)?.kind;
  return [
    {
      key: "services",
      label: "Servizi",
      items: ordered.filter(
        (a) => kind(a) === "service" && a.channels[0] === "Servizio",
      ),
    },
    {
      key: "products",
      label: "Prodotti",
      items: ordered.filter((a) => kind(a) === "product"),
    },
    {
      key: "components",
      label: "Componenti",
      items: ordered.filter((a) => kind(a) === "component"),
    },
    {
      key: "channels",
      label: "Assessment",
      items: ordered.filter(
        (a) => kind(a) === "service" && a.channels[0] !== "Servizio",
      ),
    },
  ];
}

export interface EvaluationGapInput {
  description: string;
  action: string;
  owner: string;
  priority: Gap["priority"];
  due: string;
}
/** Validate both records before committing either; one active Gap per check. */
export function saveEvaluation(
  assessment: Assessment,
  gaps: Gap[],
  check: Check,
  gapInput: EvaluationGapInput | undefined,
  date: string,
  label: (id: string) => string,
) {
  if (!check.outcome) throw new Error("Seleziona un esito.");
  if (!check.note.trim()) throw new Error("Inserisci note e motivazione.");
  const updated = updateCheck(assessment, check);
  let nextGaps = syncGaps(gaps, updated, date, label);
  if (check.outcome === "Non conforme" && gapInput?.action.trim()) {
    if (!gapInput.description.trim())
      throw new Error("Descrivi la criticità rilevata.");
    if (!gapInput.action.trim() || gapInput.action.trim() === "Da definire")
      throw new Error("Inserisci l’intervento proposto per l’intervento.");
    if (!["Alta", "Media", "Bassa"].includes(gapInput.priority))
      throw new Error("Priorità non valida.");
    if (
      gapInput.due &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(gapInput.due) ||
        Number.isNaN(Date.parse(gapInput.due)) ||
        new Date(gapInput.due).toISOString().slice(0, 10) !== gapInput.due)
    )
      throw new Error("Scadenza non valida.");
    let existing = nextGaps.find(
      (g) =>
        !g.deleted &&
        g.assessmentId === assessment.id &&
        g.checkIds.includes(check.id),
    );
    if (!existing) {
      existing = createManualGap(
        nextGaps,
        updated,
        check.id,
        date,
        label,
        gapInput,
      );
      nextGaps = [...nextGaps, existing];
    }
    nextGaps = nextGaps.map((g) =>
      g.id === existing!.id
        ? {
            ...g,
            description: gapInput.description.trim(),
            action: gapInput.action.trim(),
            owner: gapInput.owner.trim() || "Da assegnare",
            priority: gapInput.priority,
            due: gapInput.due,
            events: [
              ...g.events,
              {
                date,
                label: "Intervento aggiornato dalla valutazione del criterio.",
              },
            ],
          }
        : g,
    );
  }
  return { assessment: updated, gaps: nextGaps };
}

type AnalysisContext = Pick<
  Assessment,
  "id" | "assetId" | "channels" | "sharedServiceIds"
>;
export function analysisSection(
  analysis: AnalysisContext,
  assets: Asset[],
): "services" | "products" | "components" | "channels" {
  const kind = assets.find((a) => a.id === analysis.assetId)?.kind;
  if (
    analysis.sharedServiceIds ||
    (kind === "service" && analysis.channels[0] !== "Servizio")
  )
    return "channels";
  return kind === "product"
    ? "products"
    : kind === "component"
      ? "components"
      : "services";
}
export function analysisHref(analysis: AnalysisContext, assets: Asset[]) {
  const section = analysisSection(analysis, assets);
  return `/${section}${section === "channels" ? "" : "/" + analysis.assetId}?analysis=${encodeURIComponent(analysis.id)}`;
}
