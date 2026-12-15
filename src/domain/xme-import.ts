import schema from "../data/xme-results.json" with { type: "json" };
import { getReference } from "./catalog.ts";
import { criterionLabel, serviceReferenceId } from "./templates.ts";
import {
  summarizeChecks,
  type Assessment,
  type Applicability,
  type Check,
  type Gap,
  type Outcome,
  type ReferenceDecision,
  type SourceRecord,
} from "./model.ts";
import {
  columnName,
  columnNumber,
  sheetValue,
  type ImportedWorkbook,
} from "./xlsx-reader.ts";

const targets = ["ASM-007", "ASM-001", "ASM-005", "ASM-006"];
const digital = ["Web", "iOS", "Android"];
const canonical = (value: string) =>
  value.toLocaleLowerCase("it").replace(/[^\p{L}\p{N}]/gu, "");
const criterionId = (value: string) => {
  const match = /^(WCAG|UNI)\s+(\d+(?:\.\d+)+)(?:\s|$)/i.exec(value.trim());
  return match ? `${match[1].toLowerCase()}-${match[2]}` : null;
};
const checkKey = (c: {
  requirementId: string;
  technicalTable?: string | null;
  channel: string;
  criterionId: string;
}) =>
  JSON.stringify([
    schema.referenceAliases[
      c.requirementId as keyof typeof schema.referenceAliases
    ] || c.requirementId,
    c.technicalTable || null,
    c.channel,
    c.criterionId,
  ]);
export interface XmeImportPlan {
  file: string;
  sha256: string;
  date: string;
  before: Assessment[];
  updates: Assessment[];
  warnings: string[];
  errors: string[];
  rows: {
    id: string;
    name: string;
    checks: number;
    completed: number;
    nonConformant: number;
    pending: number;
    excluded: number;
    changed: number;
  }[];
  actionCount: number;
}
export function buildXmeImport(
  workbook: ImportedWorkbook,
  assessments: Assessment[],
  info: { file: string; sha256: string; date: string },
): XmeImportPlan {
  const plan: XmeImportPlan = {
    ...info,
    before: [],
    updates: [],
    warnings: [],
    errors: [],
    rows: [],
    actionCount: 0,
  };
  const warnings = new Set<string>(),
    errors = new Set<string>();
  const required = new Set(schema.checks.map((c) => c.source.sheet));
  for (const sheet of required)
    if (!workbook.sheets[sheet])
      errors.add(`Manca il foglio “${sheet}”. Usa il template XME Conto Gold.`);
  for (const id of targets)
    if (!assessments.some((a) => a.id === id))
      errors.add(`Analisi di destinazione non disponibile: ${id}.`);
  if (errors.size) return { ...plan, errors: [...errors] };
  const value = (sheet: string, address: string, inherit = false) =>
    sheetValue(workbook.sheets[sheet], address, inherit);
  function input(sheet: string, address: string, inherit = false) {
    if (workbook.sheets[sheet].formulas.includes(address))
      errors.add(
        `${sheet}!${address}: gli esiti e l’applicabilità devono essere valori, non formule.`,
      );
    return value(sheet, address, inherit);
  }
  function outcome(sheet: string, address: string): Outcome | null {
    const raw = input(sheet, address).trim().toLowerCase();
    const valid: Record<string, Outcome> = {
      conforme: "Conforme",
      "non conforme": "Non conforme",
      "non applicabile": "Non applicabile",
    };
    if (!raw || raw === "da valutare") return null;
    if (["non verificabile", "-", "–"].includes(raw)) {
      warnings.add(
        `${sheet}!${address}: “${value(sheet, address)}” diventa Da valutare.`,
      );
      return null;
    }
    if (!valid[raw]) {
      errors.add(
        `${sheet}!${address}: esito non riconosciuto “${value(sheet, address).slice(0, 100)}”.`,
      );
      return null;
    }
    return valid[raw];
  }
  function applicability(raw: string, location: string): Applicability {
    const text = raw.toLowerCase();
    if (["si", "sì"].includes(text)) return "Sì";
    if (text === "no") return "No";
    if (!text || text === "da definire") return "Da definire";
    errors.add(
      `${location}: applicabilità non riconosciuta “${raw.slice(0, 100)}”.`,
    );
    return "Da definire";
  }
  function source(sheet: string, cell: string, raw: string): SourceRecord {
    return {
      file: info.file,
      sha256: info.sha256,
      sheet,
      cell,
      originalOutcome: raw,
    };
  }
  const decisions = new Map<string, ReferenceDecision>();
  const direct = schema.references.filter(
    (r) => !r.source.sheet.startsWith("Tab."),
  );
  for (const ref of direct) {
    const sheet = ref.source.sheet,
      row = Number(ref.source.cell.replace(/\D/g, ""));
    const expected = getReference(ref.referenceId)!.code;
    if (canonical(value(sheet, `C${row}`, true)) !== canonical(expected))
      errors.add(
        `${sheet}!C${row}: riferimento diverso da quello previsto (${expected}). La struttura del template è cambiata.`,
      );
    const raw = input(sheet, ref.source.cell, true);
    const decision: ReferenceDecision = {
      referenceId: ref.referenceId,
      applicability: applicability(raw, `${sheet}!${ref.source.cell}`),
      note: "",
      source: source(sheet, ref.source.cell, raw),
    };
    decisions.set(ref.referenceId, decision);
    const next =
      direct
        .filter((r) => r.source.sheet === sheet)
        .map((r) => Number(r.source.cell.replace(/\D/g, "")))
        .filter((r) => r > row)
        .sort((a, b) => a - b)[0] || 2000;
    const conflicting = Object.keys(workbook.sheets[sheet].cells)
      .filter(
        (a) =>
          /^E\d+$/.test(a) &&
          Number(a.slice(1)) > row &&
          Number(a.slice(1)) < next,
      )
      .some((a) => {
        const raw = value(sheet, a).toLowerCase();
        return (
          ["sì", "si", "no"].includes(raw) &&
          applicability(raw, `${sheet}!${a}`) !== decision.applicability
        );
      });
    if (conflicting)
      warnings.add(
        `${expected}: applicabilità discordante nelle righe di dettaglio. Si usa ${sheet}!${ref.source.cell}, come concordato.`,
      );
  }
  for (const ref of schema.references.filter((r) =>
    r.source.sheet.startsWith("Tab."),
  )) {
    const expected = getReference(ref.referenceId)!.code;
    if (
      canonical(value(ref.source.sheet, ref.source.cell, true)) !==
      canonical(expected)
    )
      errors.add(
        `${ref.source.sheet}!${ref.source.cell}: riferimento di matrice non riconosciuto.`,
      );
    const parents = direct.filter(
      (d) =>
        canonical(getReference(d.referenceId)!.code) === canonical(expected),
    );
    const states = new Set(
      parents.map((p) => decisions.get(p.referenceId)!.applicability),
    );
    decisions.set(ref.referenceId, {
      referenceId: ref.referenceId,
      applicability: states.size === 1 ? [...states][0] : "Da definire",
      note: "",
      source: source(ref.source.sheet, ref.source.cell, expected),
    });
  }
  // Overall controls stay on the reference; they never become extra criteria.
  const controls = new Map<
    string,
    { outcomes: Set<Outcome>; notes: string[] }
  >();
  for (const control of schema.controls) {
    const sheet = control.source.sheet,
      cell = control.source.cell,
      row = cell.replace(/\D/g, "");
    const result = outcome(sheet, cell);
    const note = value(sheet, `H${row}`),
      evidence = value(sheet, `I${row}`);
    if (!result && !note && !evidence) continue;
    const group = controls.get(control.referenceId) || {
      outcomes: new Set<Outcome>(),
      notes: [],
    };
    if (result) group.outcomes.add(result);
    if (note || evidence)
      group.notes.push(
        [value(sheet, `F${row}`), note, evidence ? `Evidenze: ${evidence}` : ""]
          .filter(Boolean)
          .join("\n"),
      );
    controls.set(control.referenceId, group);
  }
  for (const [id, control] of controls) {
    const ref = decisions.get(id);
    if (ref) {
      ref.note = control.notes.join("\n\n");
      ref.outcome =
        control.outcomes.size === 1 ? [...control.outcomes][0] : null;
    }
    if (control.outcomes.size > 1)
      warnings.add(
        `${getReference(id)?.code}: esiti complessivi discordanti; nessun esito unico dedotto.`,
      );
  }
  function dueDate(sheet: string, address: string) {
    const raw = value(sheet, address);
    if (!raw) return "";
    if (/^\d+(\.\d+)?$/.test(raw)) {
      const n = Number(raw);
      if (n > 0 && n < 150000)
        return new Date(
          Date.UTC(
            workbook.date1904 ? 1904 : 1899,
            workbook.date1904 ? 0 : 11,
            workbook.date1904 ? 1 : 30,
          ) +
            Math.floor(n) * 86400000,
        )
          .toISOString()
          .slice(0, 10);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw) && !Number.isNaN(Date.parse(raw)))
      return raw;
    const m = /^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})$/.exec(raw);
    if (m) {
      const iso = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
      const parsed = new Date(iso);
      if (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === iso
      )
        return iso;
    }
    warnings.add(
      `${sheet}!${address}: scadenza “${raw.slice(0, 80)}” non riconosciuta; nessuna scadenza impostata.`,
    );
    return "";
  }
  const allowedCells = new Set(
    schema.checks.map((c) => `${c.source.sheet}!${c.source.cell}`),
  );
  const resultColumns = new Map<string, Set<string>>();
  for (const record of schema.checks) {
    const set = resultColumns.get(record.source.sheet) || new Set<string>();
    set.add(record.source.cell.replace(/\d/g, ""));
    resultColumns.set(record.source.sheet, set);
  }
  for (const [sheet, columns] of resultColumns) {
    for (const [address, label] of Object.entries(
      workbook.sheets[sheet].cells,
    )) {
      const labelCol =
        sheet.startsWith("Tab.") || sheet.startsWith("WCAG") ? "A" : "F";
      if (
        !address.startsWith(labelCol) ||
        !new RegExp(`^${labelCol}\\d+$`).test(address) ||
        !criterionId(label)
      )
        continue;
      const row = address.replace(/\D/g, "");
      for (const col of columns) {
        const raw = value(sheet, `${col}${row}`);
        if (
          raw &&
          !["-", "–"].includes(raw) &&
          !allowedCells.has(`${sheet}!${col}${row}`)
        )
          errors.add(
            `${sheet}!${col}${row}: esito su un’occorrenza non prevista dal template supportato.`,
          );
      }
    }
  }
  for (const id of targets) {
    const original = assessments.find((a) => a.id === id)!;
    if (original.status === "Pubblicato") {
      errors.add(
        `${original.name}: l’analisi pubblicata è in sola lettura. Crea prima una revisione modificabile.`,
      );
      continue;
    }
    const channel =
      id === "ASM-007"
        ? null
        : id === "ASM-001"
          ? "Web"
          : id === "ASM-005"
            ? "iOS"
            : "Android";
    const records = schema.checks.filter((c) =>
      channel ? c.channel === channel : !digital.includes(c.channel),
    );
    const byKey = new Map(original.checks.map((c) => [checkKey(c), c]));
    const replacement = new Map<string, Check>();
    for (const record of records) {
      const old = byKey.get(checkKey(record));
      if (!old) {
        errors.add(
          `${original.name}: criterio non associabile (${record.criterionId}, ${record.channel}).`,
        );
        continue;
      }
      const sheet = record.source.sheet,
        cell = record.source.cell;
      const row = cell.replace(/\D/g, ""),
        col = cell.replace(/\d/g, "");
      const matrix = sheet.startsWith("Tab."),
        directSheet = !matrix && !sheet.startsWith("WCAG");
      const labelCell = `${directSheet ? "F" : "A"}${row}`;
      // The earlier XME template ends at UNI 11.7. Never reuse saved
      // outcomes for the later 11.8 criteria when those rows are absent.
      const missingLegacyCriterion =
        matrix &&
        /^uni-11\.8\.[1-5]$/.test(record.criterionId) &&
        !value(sheet, labelCell) &&
        !Object.keys(workbook.sheets[sheet].cells).some(
          (address) =>
            Number(address.replace(/\D/g, "")) >= Number(row) &&
            Boolean(value(sheet, address)),
        );
      if (missingLegacyCriterion)
        warnings.add(
          `${sheet}: i criteri UNI 11.8.1–11.8.5 non sono presenti in questa versione del template; restano Da valutare, senza recuperare esiti precedenti.`,
        );
      if (
        !missingLegacyCriterion &&
        criterionId(value(sheet, labelCell)) !== record.criterionId
      )
        errors.add(
          `${sheet}!${labelCell}: criterio diverso da ${record.criterionId.toUpperCase().replace("-", " ")}. Non spostare righe o colonne del template.`,
        );
      if (
        directSheet &&
        canonical(value(sheet, `C${row}`, true)) !==
          canonical(getReference(record.requirementId)!.code)
      )
        errors.add(
          `${sheet}!C${row}: il criterio è associato a un riferimento diverso.`,
        );
      if (matrix) {
        const alias = Object.entries(schema.referenceAliases).find(
          ([, parent]) => parent === record.requirementId,
        )?.[0];
        const expected = getReference(alias || record.requirementId)!.code;
        if (
          canonical(value(sheet, `${col}2`, true)) !== canonical(expected) ||
          canonical(value(sheet, `${col}3`, true)) !== canonical(record.channel)
        )
          errors.add(
            `${sheet}!${col}2: riferimento o capitolo della matrice diverso dal template.`,
          );
      }
      const adjacent = (offset: number) =>
        `${columnName(columnNumber(col) + offset)}${row}`;
      const note = input(sheet, adjacent(1));
      const evidence = directSheet ? input(sheet, adjacent(2)) || null : null;
      const action = input(sheet, adjacent(directSheet ? 3 : 2));
      const owner = input(sheet, adjacent(directSheet ? 4 : 3));
      const due = dueDate(sheet, adjacent(directSheet ? 5 : 4));
      const ref = decisions.get(record.requirementId);
      if (!ref) {
        errors.add(
          `${sheet}!${cell}: applicabilità del riferimento non trovata.`,
        );
        continue;
      }
      const imported: Check = {
        ...structuredClone(old),
        outcome: outcome(sheet, cell),
        note,
        evidence,
        applicability: ref.applicability,
        source: {
          ...source(sheet, cell, value(sheet, cell)),
          action,
          owner,
          due,
        },
      };
      replacement.set(old.id, imported);
    }
    const refs = original.references.map((r) =>
      structuredClone(decisions.get(r.referenceId) || r),
    );
    if (channel && !refs.some((r) => r.referenceId === serviceReferenceId))
      errors.add(`${original.name}: riferimento digitale non trovato.`);
    const updated = {
      ...structuredClone(original),
      date: info.date,
      references: refs,
      checks: original.checks.map(
        (c) => replacement.get(c.id) || structuredClone(c),
      ),
    };
    const changed = updated.checks.filter((c) => {
      const old = original.checks.find((o) => o.id === c.id)!;
      return (
        c.outcome !== old.outcome ||
        c.applicability !== old.applicability ||
        c.note !== old.note ||
        c.evidence !== old.evidence
      );
    }).length;
    const summary = summarizeChecks(updated.checks);
    plan.before.push(structuredClone(original));
    plan.updates.push(updated);
    plan.rows.push({
      id,
      name: original.name,
      checks: summary.active,
      completed: summary.completed,
      nonConformant: summary.nonConformant,
      pending: summary.pending,
      excluded: summary.excluded,
      changed,
    });
    plan.actionCount += updated.checks.filter(
      (c) =>
        c.applicability !== "No" &&
        c.outcome === "Non conforme" &&
        c.source?.action?.trim(),
    ).length;
  }
  plan.errors = [...errors].slice(0, 60);
  plan.warnings = [...warnings].slice(0, 60);
  if (errors.size > 60)
    plan.errors.push(
      `Altri ${errors.size - 60} errori: il file non corrisponde al template supportato.`,
    );
  return plan;
}

/** Commit all four analyses together; never close interventions based on an import. */
export function commitXmeImport(
  assessments: Assessment[],
  gaps: Gap[],
  plan: XmeImportPlan,
  importActions: boolean,
) {
  if (
    plan.errors.length ||
    plan.updates.length !== 4 ||
    new Set(plan.updates.map((a) => a.id)).size !== 4 ||
    plan.updates.some((a) => !targets.includes(a.id))
  )
    throw new Error(
      "Il file contiene errori o il piano d’importazione non è completo.",
    );
  for (const before of plan.before)
    if (
      JSON.stringify(assessments.find((a) => a.id === before.id)) !==
      JSON.stringify(before)
    )
      throw new Error(
        "Le analisi sono cambiate dopo l’anteprima. Ricarica il file per verificare i dati aggiornati.",
      );
  const next = assessments.map((a) => {
    const update = plan.updates.find((item) => item.id === a.id);
    if (!update) return a;
    return {
      ...structuredClone(update),
      history: [
        ...a.history,
        {
          version: a.version,
          date: plan.date,
          status: a.status,
          author: "Importazione Excel",
          note: `Prima dell’importazione di ${plan.file}`,
          checks: structuredClone(a.checks),
          references: structuredClone(a.references),
        },
      ],
    };
  });
  const result = structuredClone(gaps);
  if (importActions)
    for (const analysis of plan.updates)
      for (const check of analysis.checks) {
        if (
          check.applicability === "No" ||
          check.outcome !== "Non conforme" ||
          !check.source?.action?.trim()
        )
          continue;
        const existing = result.find(
          (g) =>
            !g.deleted &&
            g.assessmentId === analysis.id &&
            g.checkIds.includes(check.id),
        );
        if (existing) {
          existing.action = check.source.action;
          existing.description = check.note;
          existing.owner = check.source.owner?.trim() || existing.owner;
          existing.due = check.source.due || "";
          existing.events.push({
            date: plan.date,
            label: `Dati aggiornati da ${plan.file}; stato dell’intervento conservato.`,
          });
        } else {
          const serial =
            Math.max(
              0,
              ...result.map((g) => Number(g.id.replace("GAP-", "")) || 0),
            ) + 1;
          result.push({
            id: `GAP-${String(serial).padStart(3, "0")}`,
            title: criterionLabel(check.criterionId),
            description: check.note,
            action: check.source.action,
            owner: check.source.owner?.trim() || "Da assegnare",
            due: check.source.due || "",
            status: "Da avviare",
            priority: "Media",
            assessmentId: analysis.id,
            checkIds: [check.id],
            assetIds: analysis.sharedServiceIds || [analysis.assetId],
            verified: false,
            events: [
              {
                date: plan.date,
                label: `Azione proposta importata da ${plan.file}.`,
              },
            ],
          });
        }
      }
  return { assessments: next, gaps: result };
}
