import { getReference } from "./catalog.ts";
import source from "../data/fpc.json" with { type: "json" };
import type { Check, ReferenceDecision } from "./model.ts";

export const fpcSource = source;
export const getFpcCriterion = (id: string) =>
  source.criteria.find((criterion) => criterion.criterionId === id);

export const isFpcReference = (id: string) =>
  getReference(id)?.sourceSheet === "FPC";

// The latest supplied FPC sheet explicitly maps all eleven criteria. Preserve
// existing evaluations and complete missing observations in older templates.
export function completeFpcChecks(
  checks: Check[],
  references: ReferenceDecision[],
  assessmentId: string,
): Check[] {
  const result = [...checks];
  for (const definition of source.criteria) {
    const decision = references.find(
      (reference) =>
        isFpcReference(reference.referenceId) &&
        getReference(reference.referenceId)?.code === definition.referenceCode,
    );
    if (
      !decision ||
      result.some(
        (check) =>
          check.requirementId === decision.referenceId &&
          check.criterionId === definition.criterionId,
      )
    )
      continue;
    result.push({
      id: `${assessmentId}-FPC-${definition.code}`,
      criterionId: definition.criterionId,
      requirementId: decision.referenceId,
      referenceIds: [decision.referenceId],
      channel: "FPC",
      applicability: "Da definire",
      outcome: null,
      note: "",
      evidence: null,
      attachments: [],
      catalogSource: {
        file: source.sourceFile,
        sheet: source.sourceSheet,
        cell: definition.sourceCell,
        sha256: source.sha256,
        tables: [],
        links: [],
      },
    });
  }
  return result;
}
