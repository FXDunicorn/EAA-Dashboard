import snapshot from "../data/xme-results.json" with { type: "json" };
import { xmeEvidence } from "./xme-evidence.ts";
import { getReference } from "./catalog.ts";
import { criterionLabel, serviceReferenceId } from "./templates.ts";
import type { Assessment, Check, Gap, ReferenceDecision } from "./model.ts";

type ImportedCheck = Omit<
  Check,
  "id" | "applicability" | "referenceIds" | "attachments" | "technicalTable"
> & { technicalTable: string | null; interventionStatus: string };
type Results = {
  applicabilityPolicy: string;
  references: ReferenceDecision[];
  checks: ImportedCheck[];
  referenceAliases: Record<string, string>;
};
const results = snapshot as unknown as Results;
const importedIds = new Set(["ASM-007", "ASM-001", "ASM-005", "ASM-006"]);
const key = (
  check: Pick<Check, "requirementId" | "channel" | "criterionId"> & {
    technicalTable?: string | null;
  },
) =>
  JSON.stringify([
    results.referenceAliases[check.requirementId] || check.requirementId,
    check.technicalTable || null,
    check.channel,
    check.criterionId,
  ]);

/** Apply only the explicitly supplied service snapshot and its unique channels.
 * Other services, products, functions and new checklists keep their blank start.
 */
export function applyXmeResults(assessment: Assessment): Assessment {
  if (!importedIds.has(assessment.id)) return assessment;
  if (results.applicabilityPolicy !== "header")
    throw new Error(
      "Confermare la regola di applicabilità del caricamento XME.",
    );
  const digital = ["Web", "iOS", "Android"].includes(assessment.channels[0]);
  const records = results.checks.filter((check) =>
    digital
      ? check.channel === assessment.channels[0]
      : !["Web", "iOS", "Android"].includes(check.channel),
  );
  const references = structuredClone(
    results.references.filter((reference) =>
      digital ? reference.referenceId === serviceReferenceId : true,
    ),
  );
  const referenceMap = new Map(references.map((r) => [r.referenceId, r]));
  const templates = new Map(assessment.checks.map((c) => [key(c), c]));
  const seen = new Set<string>();
  const checks = records.map((record): Check => {
    const identity = key(record);
    const template = templates.get(identity);
    const reference = referenceMap.get(record.requirementId);
    if (!template || !reference || !getReference(record.requirementId))
      throw new Error(`Valutazione XME senza associazione: ${identity}`);
    if (seen.has(identity)) throw new Error("Valutazione XME duplicata.");
    seen.add(identity);
    return {
      ...template,
      requirementId: record.requirementId,
      referenceIds: [record.requirementId],
      technicalTable: record.technicalTable || undefined,
      applicability: reference.applicability,
      outcome: record.outcome,
      note: record.note,
      evidence: record.evidence,
      source: structuredClone(record.source),
      attachments: xmeEvidence(
        record.source,
        record.criterionId,
        record.channel,
      ),
    };
  });
  return { ...assessment, references, checks, date: "2026-11-11" };
}

/** Only actual proposed actions in the workbook create initial interventions. */
export function xmeInterventions(assessments: Assessment[]): Gap[] {
  const interventions: Gap[] = [];
  for (const assessment of assessments.filter((a) => importedIds.has(a.id))) {
    for (const check of assessment.checks) {
      if (
        check.applicability !== "Sì" ||
        check.outcome !== "Non conforme" ||
        !check.source?.action?.trim()
      )
        continue;
      const record = results.checks.find((c) => key(c) === key(check));
      const status = record?.interventionStatus;
      if (status && status !== "Da avviare")
        throw new Error("Stato intervento XME da riconciliare.");
      interventions.push({
        id: `GAP-${String(interventions.length + 1).padStart(3, "0")}`,
        title: criterionLabel(check.criterionId),
        description: check.note,
        action: check.source.action,
        owner: check.source.owner?.trim() || "Da assegnare",
        due: check.source.due || "",
        status: "Da avviare",
        priority: "Media",
        assessmentId: assessment.id,
        checkIds: [check.id],
        assetIds: assessment.sharedServiceIds || [assessment.assetId],
        verified: false,
        events: [
          {
            date: "2026-11-11",
            label: "Intervento caricato dal file XME Conto Gold.",
          },
        ],
      });
    }
  }
  return interventions;
}
