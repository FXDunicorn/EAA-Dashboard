import { groupAnalysisReferences } from "./catalog.ts";
import { summarizeChecks, type Assessment } from "./model.ts";
import type { Sheet } from "./analysis-export.ts";
import type { ExcelChart } from "./excel-charts.ts";

/** Dashboard layout inspired by the user's XME workbook, populated only from app data. */
export function excelDashboard(analyses: Assessment[]): Sheet {
  const main = analyses[0];
  const all = summarizeChecks(analyses.flatMap((a) => a.checks));
  const references = groupAnalysisReferences(main.references, main.checks);
  const yes = references.filter((g) =>
    g.decisions.every((d) => d.applicability === "Sì"),
  ).length;
  const no = references.filter((g) =>
    g.decisions.every((d) => d.applicability === "No"),
  ).length;
  const pending = references.length - yes - no;
  const rows: (string | number)[][] = Array.from(
    { length: Math.max(79, 62 + analyses.length * 2) },
    () => Array(15).fill(""),
  );
  const set = (row: number, col: number, value: string | number) => {
    rows[row - 1][col - 1] = value;
  };
  const merges = [
    "A1:L2",
    "A4:F4",
    "G4:L4",
    "A5:F6",
    "G5:L6",
    "A8:F8",
    "G8:L8",
    "A10:B10",
    "C10:D10",
    "E10:F10",
    "G10:H10",
    "I10:J10",
    "K10:L10",
    "A11:B11",
    "C11:D11",
    "E11:F11",
    "G11:H11",
    "I11:J11",
    "K11:L11",
    "A12:F12",
    "G12:L12",
    "A29:L29",
  ];
  set(1, 1, "Dashboard dell’analisi");
  set(4, 1, "ANALISI");
  set(4, 7, "PERIMETRO DOCUMENTATO");
  set(5, 1, main.name);
  set(5, 7, analyses.map((a) => a.name).join(" · "));
  set(8, 1, "1. RIFERIMENTI NORMATIVI");
  set(8, 7, "2. ESITI UNI / WCAG DEL PERIMETRO");
  set(10, 1, "Riferimenti totali");
  set(10, 3, "Applicabili");
  set(10, 5, "Non applicabili");
  set(11, 1, references.length);
  set(11, 3, yes);
  set(11, 5, no);
  set(12, 1, `Da definire: ${pending}. Riferimenti dell’analisi principale.`);
  set(10, 7, "Criteri in perimetro");
  set(10, 9, "Valutati");
  set(10, 11, "Da valutare");
  set(11, 7, all.active);
  set(11, 9, all.completed);
  set(11, 11, all.pending);
  set(
    12,
    7,
    `${all.excluded} occorrenze escluse dai conteggi per applicabilità.`,
  );
  const labels = [
    "Conformi",
    "Non conformi",
    "N/A del criterio",
    "Da valutare",
  ];
  const colors = ["1B7756", "C45E7D", "B7BDCA", "DAB879"];
  const values = (a: ReturnType<typeof summarizeChecks>) => [
    a.conformant,
    a.nonConformant,
    a.notApplicable,
    a.pending,
  ];
  const charts: ExcelChart[] = [
    {
      title: "Applicabilità dei riferimenti normativi",
      labels: ["Applicabili", "Non applicabili", "Da definire"],
      values: [yes, no, pending],
      colors: ["1B7756", "B7BDCA", "DAB879"],
      dataRow: 2,
      from: [0, 13],
      to: [6, 27],
    },
    {
      title: all.active
        ? "Esiti dei criteri del perimetro"
        : "Nessun criterio nel perimetro",
      labels,
      values: values(all),
      colors,
      dataRow: 8,
      from: [6, 13],
      to: [12, 27],
    },
  ];
  set(29, 1, "3. DETTAGLIO DEGLI ESITI PER ANALISI");
  const tableRows = [31, ...analyses.map((_, i) => 32 + i)];
  for (const row of tableRows)
    for (const range of ["A:D", "E:F", "G:H", "I:J", "K:L"]) {
      const [a, b] = range.split(":");
      merges.push(`${a}${row}:${b}${row}`);
    }
  ["Analisi", ...labels].forEach((label, i) =>
    set(31, [1, 5, 7, 9, 11][i], label),
  );
  analyses.forEach((a, i) => {
    set(32 + i, 1, a.name);
    values(summarizeChecks(a.checks)).forEach((v, c) =>
      set(32 + i, 5 + c * 2, v),
    );
  });
  const start = Math.max(39, 34 + analyses.length);
  analyses.slice(1).forEach((a, i) => {
    const top = start + Math.floor(i / 2) * 17;
    const left = (i % 2) * 6;
    charts.push({
      title: `${a.name}: esiti dei criteri`,
      labels,
      values: values(summarizeChecks(a.checks)),
      colors,
      dataRow: 15 + i * 7,
      from: [left, top],
      to: [left + 6, top + 14],
    });
  });
  charts.forEach((chart) =>
    chart.labels.forEach((label, i) => {
      set(chart.dataRow + i, 14, label);
      set(chart.dataRow + i, 15, chart.values[i]);
    }),
  );
  const footer = Math.max(
    77,
    start + Math.ceil((analyses.length - 1) / 2) * 17 + 2,
  );
  while (rows.length < footer + 1) rows.push(Array(15).fill(""));
  set(
    footer,
    1,
    "N/A del criterio ed esclusione per non applicabilità del riferimento sono conteggi distinti.",
  );
  set(
    footer + 1,
    1,
    `Esportato il ${new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome" })}. Dettagli nei fogli Riferimenti e Criteri.`,
  );
  merges.push(`A${footer}:L${footer}`, `A${footer + 1}:L${footer + 1}`);
  return {
    name: "Riepilogo",
    dashboard: true,
    rows,
    widths: [...Array(12).fill(14), 3, 24, 14],
    charts,
    merges,
    rowStyles: { 1: 3, 4: 1, 8: 1, 11: 3, 29: 1, 31: 1 },
  };
}
