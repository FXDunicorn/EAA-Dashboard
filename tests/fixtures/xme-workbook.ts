/** Synthetic cell fixture from the previously imported source snapshot.
 * This is a technical fixture, not the user's original workbook. */
import snapshot from "../../src/data/xme-results.json" with { type: "json" };
import { getReference } from "../../src/domain/catalog.ts";
import {
  columnName,
  columnNumber,
  type ImportedWorkbook,
} from "../../src/domain/xlsx-reader.ts";

export function xmeWorkbookFixture(): ImportedWorkbook {
  const workbook: ImportedWorkbook = { sheets: {}, date1904: false };
  const put = (
    sheet: string,
    cell: string,
    value: string | null | undefined,
  ) => {
    const s = (workbook.sheets[sheet] ||= {
      cells: {},
      merges: [],
      formulas: [],
    });
    s.cells[cell] = value || "";
  };
  for (const reference of snapshot.references) {
    const { sheet, cell } = reference.source;
    put(
      sheet,
      cell,
      sheet.startsWith("Tab.")
        ? getReference(reference.referenceId)!.code
        : reference.source.originalOutcome,
    );
    if (!sheet.startsWith("Tab."))
      put(
        sheet,
        cell.replace(/^E/, "C"),
        getReference(reference.referenceId)!.code,
      );
  }
  for (const record of snapshot.checks) {
    const { sheet, cell } = record.source;
    const row = cell.replace(/\D/g, ""),
      col = cell.replace(/\d/g, "");
    const matrix = sheet.startsWith("Tab."),
      direct = !matrix && !sheet.startsWith("WCAG");
    const adjacent = (n: number) =>
      `${columnName(columnNumber(col) + n)}${row}`;
    put(
      sheet,
      `${direct ? "F" : "A"}${row}`,
      record.criterionId.toUpperCase().replace("-", " "),
    );
    if (direct) put(sheet, `C${row}`, getReference(record.requirementId)!.code);
    if (matrix) {
      const alias = Object.entries(snapshot.referenceAliases).find(
        ([, parent]) => parent === record.requirementId,
      )?.[0];
      put(sheet, `${col}2`, getReference(alias || record.requirementId)!.code);
      put(sheet, `${col}3`, record.channel);
    }
    put(sheet, cell, record.source.originalOutcome);
    put(sheet, adjacent(1), record.note);
    if (direct) put(sheet, adjacent(2), record.evidence);
    put(sheet, adjacent(direct ? 3 : 2), record.source.action);
    put(sheet, adjacent(direct ? 4 : 3), record.source.owner);
    put(sheet, adjacent(direct ? 5 : 4), record.source.due);
  }
  for (const control of snapshot.controls) {
    const { sheet, cell } = control.source;
    const row = cell.replace(/\D/g, "");
    put(sheet, cell, control.outcome);
    put(sheet, `F${row}`, control.label);
    put(sheet, `H${row}`, control.note);
    put(sheet, `I${row}`, control.evidence);
  }
  return workbook;
}
