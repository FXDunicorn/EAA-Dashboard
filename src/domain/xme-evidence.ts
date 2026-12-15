import manifest from "../data/xme-evidence.json" with { type: "json" };
import productManifest from "../data/codometro-evidence.json" with { type: "json" };
import type { Assessment, Evidence, SourceRecord } from "./model.ts";

export function applyCodometroEvidence(assessment: Assessment): Assessment {
  if (assessment.id !== "ASM-002") return assessment;
  return {
    ...assessment,
    checks: assessment.checks.map((check) => {
      const matches = productManifest.associations.filter(
        (a) =>
          a.requirementId === check.requirementId &&
          a.criterionId === check.criterionId &&
          a.channel === check.channel &&
          !check.technicalTable,
      );
      return {
        ...check,
        attachments: matches.map((a) => {
          const file = productManifest.files.find(
            (f) => f.id === a.evidenceId,
          )!;
          return {
            id: file.id,
            name: file.name,
            kind: file.kind as Evidence["kind"],
            url: file.url,
            size: file.size,
          };
        }),
      };
    }),
  };
}

export function xmeEvidence(
  source: SourceRecord | undefined,
  criterionId: string,
  channel: string,
): Evidence[] {
  if (!source || source.sha256 !== manifest.workbookSha256) return [];
  return manifest.associations
    .filter(
      (a) =>
        a.sheet === source.sheet &&
        a.cell === source.cell &&
        a.criterionId === criterionId &&
        a.channel === channel,
    )
    .map((a) => {
      const file = manifest.files.find((f) => f.id === a.evidenceId)!;
      return {
        id: file.id,
        name: file.name,
        kind: file.kind as Evidence["kind"],
        url: file.url,
        size: file.size,
      };
    });
}

export function isBundledEvidence(evidence: Evidence): boolean {
  return [...manifest.files, ...productManifest.files].some(
    (file) =>
      file.id === evidence.id &&
      file.url === evidence.url &&
      file.kind === evidence.kind &&
      file.name === evidence.name,
  );
}
