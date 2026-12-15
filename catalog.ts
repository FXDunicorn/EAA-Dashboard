import catalog from "../data/catalog.json" with { type: "json" };

export type CatalogReference = (typeof catalog.references)[number];
export type CatalogMapping = (typeof catalog.mappings)[number];
const criteriaById = new Map(catalog.criteria.map((c) => [c.id, c]));
const referencesById = new Map(catalog.references.map((r) => [r.id, r]));
const byReference = new Map<string, CatalogMapping[]>();
const byCriterion = new Map<string, CatalogMapping[]>();
for (const mapping of catalog.mappings) {
  if (!byReference.has(mapping.referenceId))
    byReference.set(mapping.referenceId, []);
  if (!byCriterion.has(mapping.criterionId))
    byCriterion.set(mapping.criterionId, []);
  byReference.get(mapping.referenceId)!.push(mapping);
  byCriterion.get(mapping.criterionId)!.push(mapping);
}
// Expand catalog pointers in memory; avoid duplicating thousands of JSON records.
for (const link of catalog.tableLinks)
  for (const item of link.criteria) {
    const mapping: CatalogMapping = {
      referenceId: link.referenceId,
      criterionId: item.criterionId,
      kind: "table_reference",
      context: link.table,
      included: true,
      viaReferenceId: null,
      sourceFile: link.file,
      sourceSheet: link.sheet,
      sourceCell: item.cell,
    };
    if (!byReference.has(mapping.referenceId))
      byReference.set(mapping.referenceId, []);
    if (!byCriterion.has(mapping.criterionId))
      byCriterion.set(mapping.criterionId, []);
    byReference.get(mapping.referenceId)!.push(mapping);
    byCriterion.get(mapping.criterionId)!.push(mapping);
  }
export function getReference(id: string) {
  return referencesById.get(id);
}
export function getReferenceCriteria(id: string, includeExcluded = false) {
  const grouped = new Map<string, CatalogMapping[]>();
  for (const mapping of byReference.get(id) || []) {
    if (!includeExcluded && !mapping.included) continue;
    if (!grouped.has(mapping.criterionId)) grouped.set(mapping.criterionId, []);
    grouped.get(mapping.criterionId)!.push(mapping);
  }
  return [...grouped.entries()].flatMap(([id, mappings]) => {
    const criterion = criteriaById.get(id);
    return criterion
      ? [
          {
            criterion,
            mappings,
            contexts: [
              ...new Set(mappings.map((m) => m.context || "Criterio diretto")),
            ],
            included: mappings.some((m) => m.included),
          },
        ]
      : [];
  });
}
export function getCriterionReferences(id: string) {
  return [
    ...new Set(
      (byCriterion.get(id) || [])
        .filter((m) => m.included)
        .map((m) => m.referenceId),
    ),
  ].flatMap((id) => {
    const reference = getReference(id);
    return reference ? [reference] : [];
  });
}

import type { Check, ReferenceDecision } from "./model.ts";
export function groupAnalysisReferences(
  decisions: ReferenceDecision[],
  checks: Check[],
) {
  const groups = new Map<
    string,
    {
      key: string;
      reference: CatalogReference;
      decisions: ReferenceDecision[];
      checks: Check[];
    }
  >();
  for (const decision of decisions) {
    const reference = getReference(decision.referenceId);
    if (!reference) continue;
    const code = reference.code.toLowerCase().replace(/[^a-z0-9]/g, "");
    const key =
      code === "allegato4" || /sezioneiqi/.test(code) ? reference.id : code;
    let group = groups.get(key);
    if (!group) {
      group = { key, reference, decisions: [], checks: [] };
      groups.set(key, group);
    }
    if (!group.reference.description && reference.description)
      group.reference = reference;
    group.decisions.push(decision);
  }
  const byReference = new Map(
    [...groups.values()].flatMap((g) =>
      g.decisions.map((d) => [d.referenceId, g] as const),
    ),
  );
  for (const c of checks) byReference.get(c.requirementId)?.checks.push(c);
  return [...groups.values()];
}
export function summarizeReferenceDecisions(
  decisions: ReferenceDecision[],
): ReferenceDecision[] {
  return groupAnalysisReferences(decisions, []).map((g) => ({
    ...g.decisions[0],
    referenceId: g.reference.id,
    applicability: g.decisions.every((d) => d.applicability === "Sì")
      ? "Sì"
      : g.decisions.every((d) => d.applicability === "No")
        ? "No"
        : "Da definire",
  }));
}
