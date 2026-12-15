import catalog from "../data/catalog.json" with { type: "json" };
import seed from "../data/analysis-seed.json" with { type: "json" };
import type { Asset, Check, ReferenceDecision } from "./model.ts";
import { groupAnalysisReferences } from "./catalog.ts";
import { evaluationTable, isProductReferral } from "./evaluation-groups.ts";
import { completeFpcChecks } from "./fpc.ts";
export const serviceReferenceId = catalog.references.find(
  (r) =>
    r.sourceSheet === "Servizio - Conto di Pagamento" &&
    r.code === "Allegato 1, Sezione III, c)",
)!.id;
type SeedAnalysis = {
  checks: Omit<Check, "id">[];
  references: ReferenceDecision[];
};
function sourceAnalysis(asset: Asset, channel?: string): SeedAnalysis {
  const key =
    asset.kind === "service"
      ? channel && channel !== "Servizio"
        ? channel
        : "service"
      : asset.kind === "component"
        ? asset.categoryId || "identification"
        : "product";
  const result = (seed.analyses as unknown as Record<string, SeedAnalysis>)[
    key
  ];
  if (!result) throw new Error("Modello di analisi non disponibile.");
  return result;
}
export function importChecklist(asset: Asset, id: string, channel?: string) {
  const source = structuredClone(sourceAnalysis(asset, channel));
  // The instruction workbook defines separate observations by channel:
  // 33 UNI 5 + 55 Web + 55 documents + 78 non-Web software.
  // Technical codes are reused; their evaluations remain independent.
  if (asset.kind === "component") {
    source.checks = source.checks.flatMap((check) => {
      const contexts = check.criterionId.startsWith("wcag-")
        ? ["Web", "Documenti non Web", "Software non Web"]
        : check.criterionId.startsWith("uni-5.")
          ? ["Trasversali UNI 5"]
          : ["Software non Web"];
      return contexts.map((channel) => ({
        ...structuredClone(check),
        channel,
      }));
    });
  }
  const referralIds = new Set(
    asset.kind === "service" && (!channel || channel === "Servizio")
      ? source.references
          .filter((d) =>
            isProductReferral(
              catalog.references.find((r) => r.id === d.referenceId)?.code ||
                "",
            ),
          )
          .map((d) => d.referenceId)
      : [],
  );
  const original = source.checks
    .filter((c) => !referralIds.has(c.requirementId))
    .map((c, i) => ({
      ...c,
      technicalTable: evaluationTable(c) || undefined,
      id: `${id}-CHK-${String(i + 1).padStart(4, "0")}`,
    }));
  const extra: Check[] = [];
  for (const group of groupAnalysisReferences(source.references, original)) {
    if (group.decisions.some((d) => referralIds.has(d.referenceId))) continue;
    if (group.checks.length) continue;
    const links = catalog.tableLinks.filter((link) =>
      group.decisions.some((d) => d.referenceId === link.referenceId),
    );
    const byCriterion = new Map<string, Check>();
    for (const link of links) {
      // Where the ZB matrix specifies this reference and chapter, respect its
      // included combinations. A dash is not a criterion-level N/A outcome.
      const normalize = (value: string) =>
        value.toLowerCase().replace(/[^a-z0-9]/g, "");
      const matrix = catalog.mappings.filter(
        (mapping) =>
          mapping.kind === "matrix" &&
          mapping.sourceFile === link.file &&
          mapping.sourceSheet === link.sheet &&
          normalize(
            catalog.references.find((r) => r.id === mapping.referenceId)
              ?.code || "",
          ) === normalize(group.reference.code) &&
          (!link.chapter ||
            mapping.context.match(/Criteri\s+(\d+)/i)?.[1] === link.chapter),
      );
      for (const item of link.criteria) {
        if (
          matrix.length &&
          !matrix.some(
            (mapping) =>
              mapping.criterionId === item.criterionId && mapping.included,
          )
        )
          continue;
        const observationKey = `${link.referenceId}:${link.table}:${link.chapter || "direct"}:${item.criterionId}`;
        const existing = byCriterion.get(observationKey);
        if (existing) {
          if (!existing.catalogSource!.tables.includes(link.table))
            existing.catalogSource!.tables.push(link.table);
          if (
            !existing.catalogSource!.links.some(
              (s) =>
                s.file === link.linkFile &&
                s.sheet === link.linkSheet &&
                s.cell === link.linkCell,
            )
          )
            existing.catalogSource!.links.push({
              file: link.linkFile,
              sheet: link.linkSheet,
              cell: link.linkCell,
            });
          continue;
        }
        const decision = group.decisions.find(
          (d) => d.referenceId === link.referenceId,
        )!;
        const check: Check = {
          technicalTable: link.table,
          id: `${id}-ZB-${link.referenceId}-${link.table}-${link.chapter || "direct"}-${item.criterionId}`,
          criterionId: item.criterionId,
          channel: link.chapter
            ? `Criteri ${link.chapter}`
            : "Criteri " + link.table,
          requirementId: decision.referenceId,
          referenceIds: [decision.referenceId],
          applicability: decision.applicability,
          outcome: null,
          note: "",
          evidence: null,
          attachments: [],
          catalogSource: {
            file: link.file,
            sheet: link.sheet,
            cell: item.cell,
            sha256: link.sha256,
            tables: [link.table],
            links: [
              {
                file: link.linkFile,
                sheet: link.linkSheet,
                cell: link.linkCell,
              },
            ],
          },
        };
        byCriterion.set(observationKey, check);
        extra.push(check);
      }
    }
  }
  return {
    checks: completeFpcChecks(
      [...original, ...extra],
      source.references,
      id,
    ).filter(
      (check) =>
        !(
          asset.kind === "service" &&
          (!channel || channel === "Servizio") &&
          /Sezione III,?\s*c\)/i.test(
            catalog.references.find((r) => r.id === check.requirementId)
              ?.code || "",
          )
        ),
    ),
    references: source.references,
  };
}
export function createChecklist(asset: Asset, id: string, channel?: string) {
  const template = importChecklist(asset, id, channel);
  return {
    checks: template.checks.map((c) => ({
      ...c,
      applicability: "Da definire" as const,
      outcome: null,
      note: "",
      evidence: null,
      attachments: [],
      source: c.source
        ? { ...c.source, originalOutcome: "", action: "", owner: "", due: "" }
        : undefined,
    })),
    references: template.references.map((r) => ({
      referenceId: r.referenceId,
      applicability: "Da definire" as const,
      note: "",
    })),
  };
}
export function criterionLabel(id: string) {
  const c = catalog.criteria.find((c) => c.id === id);
  return c ? `${c.family} ${c.code} · ${c.title}` : id;
}
