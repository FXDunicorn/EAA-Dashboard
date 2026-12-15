import snapshot from "../data/codometro-results.json" with { type: "json" };
import type { Assessment, Check, ReferenceDecision } from "./model.ts";

type RecordCheck = Omit<
  Check,
  "id" | "attachments" | "applicability" | "referenceIds" | "technicalTable"
> & { technicalTable: string | null };
const records = snapshot.checks as unknown as RecordCheck[];
const key = (check: {
  requirementId: string;
  criterionId: string;
  channel: string;
  technicalTable?: string | null;
}) =>
  JSON.stringify([
    check.requirementId,
    check.technicalTable || null,
    check.channel,
    check.criterionId,
  ]);

/** Load this product only; associated services continue to use its unique analysis. */
export function applyCodometroResults(assessment: Assessment): Assessment {
  if (assessment.id !== "ASM-002") return assessment;
  const templates = new Map(
    assessment.checks.map((check) => [key(check), check]),
  );
  const references = structuredClone(
    snapshot.references,
  ) as ReferenceDecision[];
  const decisions = new Map(references.map((r) => [r.referenceId, r]));
  const checks = records.map((record): Check => {
    const template = templates.get(key(record));
    const decision = decisions.get(record.requirementId);
    if (!template || !decision)
      throw new Error(
        `Valutazione Codometro senza associazione: ${key(record)}`,
      );
    return {
      ...template,
      applicability: decision.applicability,
      outcome: record.outcome,
      note: record.note,
      evidence: record.evidence,
      source: structuredClone(record.source),
      attachments: [],
    };
  });
  return {
    ...assessment,
    // A section title without an applicability decision is not another requirement.
    references: references.filter(
      (r) =>
        r.applicability !== "Da definire" ||
        checks.some((c) => c.requirementId === r.referenceId),
    ),
    checks,
    date: "2026-11-12",
  };
}
