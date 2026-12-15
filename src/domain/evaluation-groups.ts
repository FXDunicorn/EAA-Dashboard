import type { Check } from "./model.ts";

export function isProductReferral(code: string) {
  return /^Allegato\s+(?:1|I),\s*Sezione\s+III,\s*a\)\s*$/i.test(code.trim());
}

export function technicalChapter(check: Check): string | null {
  const explicit = check.channel.match(/Criteri\s+(5|9|10|11)\b/i)?.[1];
  if (explicit) return explicit;
  if (check.channel === "Web") return "9";
  if (check.channel === "Documenti non Web") return "10";
  if (["Software non Web", "iOS", "Android"].includes(check.channel))
    return "11";
  if (check.channel === "Trasversali UNI 5") return "5";
  const clause = check.criterionId.match(/^uni-(5|9|10|11)\./)?.[1];
  if (clause) return clause;
  return null;
}

export function evaluationTable(
  check: Pick<Check, "technicalTable" | "catalogSource" | "source">,
) {
  if (check.technicalTable) return check.technicalTable;
  const sheet = check.catalogSource?.sheet || check.source?.sheet || "";
  return sheet.match(/\bZB[1245]\b/i)?.[0].toUpperCase() || null;
}

const chapterLabels: Record<string, string> = {
  "5": "5 · Requisiti generali",
  "9": "9 · Web",
  "10": "10 · Documenti non Web",
  "11": "11 · Software non Web",
};

export function groupTechnicalChecks(checks: Check[]) {
  const groups = new Map<
    string,
    {
      key: string;
      table: string | null;
      chapter: string | null;
      label: string;
      checks: Check[];
    }
  >();
  for (const check of checks) {
    const table = evaluationTable(check);
    const chapter = technicalChapter(check);
    const key = `${table || "direct"}:${chapter || "direct"}`;
    if (!groups.has(key))
      groups.set(key, {
        key,
        table,
        chapter,
        label: chapter ? chapterLabels[chapter] : "Criteri diretti",
        checks: [],
      });
    groups.get(key)!.checks.push(check);
  }
  return [...groups.values()].sort(
    (a, b) =>
      (a.table || "").localeCompare(b.table || "") ||
      Number(a.chapter || 0) - Number(b.chapter || 0),
  );
}

/** A view filter only: never changes applicability or recorded results. */
export function filterTechnicalChecks(
  checks: Check[],
  chapter: string,
): Check[] {
  return chapter === "all"
    ? checks
    : checks.filter((check) => technicalChapter(check) === chapter);
}
