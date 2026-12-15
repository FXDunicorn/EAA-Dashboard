import catalog from "../data/catalog.json" with { type: "json" };
import { evaluationTable, technicalChapter } from "./evaluation-groups.ts";
import { getReference, groupAnalysisReferences } from "./catalog.ts";
import { getFpcCriterion } from "./fpc.ts";
import { excelChartParts, type ExcelChart } from "./excel-charts.ts";
import { excelDashboard } from "./excel-dashboard.ts";
import {
  countEvidence,
  summarizeChecks,
  type Assessment,
  type Gap,
} from "./model.ts";

type Cell = string | number;
export interface Sheet {
  name: string;
  rows: Cell[][];
  widths?: number[];
  charts?: ExcelChart[];
  merges?: string[];
  dashboard?: boolean;
  rowStyles?: Record<number, number>;
}
const xml = (value: Cell) =>
  String(value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .slice(0, 32767)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const column = (index: number): string =>
  index < 26
    ? String.fromCharCode(65 + index)
    : column(Math.floor(index / 26) - 1) + column(index % 26);
const utf8 = new TextEncoder();
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
/** Store-only ZIP: browser-native bytes, no server, remote service or dependency. */
function zip(files: [string, string][]) {
  const chunks: Uint8Array[] = [],
    central: Uint8Array[] = [];
  let offset = 0,
    centralSize = 0;
  for (const [path, text] of files) {
    const name = utf8.encode(path),
      data = utf8.encode(text),
      crc = crc32(data);
    const local = new Uint8Array(30 + name.length),
      l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true);
    l.setUint16(4, 20, true);
    l.setUint16(6, 0x800, true);
    l.setUint16(12, 33, true);
    l.setUint32(14, crc, true);
    l.setUint32(18, data.length, true);
    l.setUint32(22, data.length, true);
    l.setUint16(26, name.length, true);
    local.set(name, 30);
    const header = new Uint8Array(46 + name.length),
      h = new DataView(header.buffer);
    h.setUint32(0, 0x02014b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 20, true);
    h.setUint16(8, 0x800, true);
    h.setUint16(14, 33, true);
    h.setUint32(16, crc, true);
    h.setUint32(20, data.length, true);
    h.setUint32(24, data.length, true);
    h.setUint16(28, name.length, true);
    h.setUint32(42, offset, true);
    header.set(name, 46);
    chunks.push(local, data);
    central.push(header);
    centralSize += header.length;
    offset += local.length + data.length;
  }
  const end = new Uint8Array(22),
    e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, centralSize, true);
  e.setUint32(16, offset, true);
  const bytes = new Uint8Array(offset + centralSize + end.length);
  let cursor = 0;
  for (const part of [...chunks, ...central, end]) {
    bytes.set(part, cursor);
    cursor += part.length;
  }
  return bytes;
}
function evidenceUrl(url: string, origin: string) {
  if (/^https?:\/\//i.test(url)) return url;
  if (origin && url.startsWith("/evidence/")) return new URL(url, origin).href;
  return "Allegato locale disponibile nella sessione";
}
function workbook(sheets: Sheet[]) {
  const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel =
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const packageRel =
    "http://schemas.openxmlformats.org/package/2006/relationships";
  const files: [string, string][] = [
    [
      "[Content_Types].xml",
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`,
    ],
    [
      "_rels/.rels",
      `<Relationships xmlns="${packageRel}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      "xl/workbook.xml",
      `<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${xml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      `<Relationships xmlns="${packageRel}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="styles" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      "xl/styles.xml",
      `<styleSheet xmlns="${ns}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="22"/><color rgb="FF00663B"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF00663B"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFill="1" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf xfId="0" fontId="2" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ],
  ];
  let nextChartId = 1;
  sheets.forEach((sheet, i) => {
    const count = Math.max(...sheet.rows.map((row) => row.length));
    const widths = Array.from(
      { length: count },
      (_, c) => sheet.widths?.[c] || 24,
    );
    const dimension = `A1:${column(count - 1)}${sheet.rows.length}`;
    const links = sheet.rows.flatMap((row, r) =>
      row.flatMap((value, c) =>
        typeof value === "string" && /^https?:\/\/[^\s]+$/i.test(value)
          ? [{ cell: `${column(c)}${r + 1}`, url: value }]
          : [],
      ),
    );
    files.push([
      `xl/worksheets/sheet${i + 1}.xml`,
      `<worksheet xmlns="${ns}" xmlns:r="${rel}"><dimension ref="${dimension}"/><sheetViews><sheetView workbookViewId="0" showGridLines="${sheet.dashboard ? 0 : 1}"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${sheet.rows.map((row, r) => `<row r="${r + 1}" ht="${sheet.dashboard ? 24 : r === 0 ? 42 : Math.min(409, Math.max(30, ...row.map((v, c) => (Math.ceil(String(v).length / widths[c]) + String(v).split("\n").length - 1) * 15)))}" customHeight="1">${row.map((v, c) => (typeof v === "number" ? `<c r="${column(c)}${r + 1}" s="${sheet.rowStyles?.[r + 1] ?? (r === 0 && !sheet.dashboard ? 1 : 0)}"><v>${v}</v></c>` : `<c r="${column(c)}${r + 1}" t="inlineStr" s="${sheet.rowStyles?.[r + 1] ?? (r === 0 && !sheet.dashboard ? 1 : 2)}"><is><t xml:space="preserve">${xml(v)}</t></is></c>`)).join("")}</row>`).join("")}</sheetData>${sheet.rows.length > 1 && !sheet.dashboard ? `<autoFilter ref="${dimension}"/>` : ""}${sheet.merges?.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map((ref) => `<mergeCell ref="${ref}"/>`).join("")}</mergeCells>` : ""}${links.length ? `<hyperlinks>${links.map((link, l) => `<hyperlink ref="${link.cell}" r:id="link${l + 1}"/>`).join("")}</hyperlinks>` : ""}${sheet.charts?.length ? `<drawing r:id="drawing"/>` : ""}</worksheet>`,
    ]);
    if (sheet.charts?.length) {
      files.push(
        ...excelChartParts(sheet.name, sheet.charts, i + 1, nextChartId),
      );
      nextChartId += sheet.charts.length;
    }
    if (links.length || sheet.charts?.length)
      files.push([
        `xl/worksheets/_rels/sheet${i + 1}.xml.rels`,
        `<Relationships xmlns="${packageRel}">${sheet.charts?.length ? `<Relationship Id="drawing" Type="${rel}/drawing" Target="../drawings/drawing${i + 1}.xml"/>` : ""}${links.map((link, l) => `<Relationship Id="link${l + 1}" Type="${rel}/hyperlink" Target="${xml(link.url)}" TargetMode="External"/>`).join("")}</Relationships>`,
      ]);
  });
  const types = files.find(([name]) => name === "[Content_Types].xml")!;
  const extras = files
    .filter(([name]) =>
      /^xl\/(charts\/chart|drawings\/drawing)\d+\.xml$/.test(name),
    )
    .map(
      ([name]) =>
        `<Override PartName="/${name}" ContentType="application/vnd.openxmlformats-officedocument.${name.startsWith("xl/charts/") ? "drawingml.chart" : "drawing"}+xml"/>`,
    )
    .join("");
  types[1] = types[1].replace("</Types>", `${extras}</Types>`);
  return zip(files);
}
function analysisSheets(
  analysis: Assessment,
  gaps: Gap[],
  origin = "",
): Sheet[] {
  const criteria = new Map(catalog.criteria.map((c) => [c.id, c]));
  const summary = summarizeChecks(analysis.checks);
  const associated = gaps.filter(
    (g) =>
      !g.deleted &&
      g.assessmentId === analysis.id &&
      g.checkIds.some((id) => analysis.checks.some((c) => c.id === id)),
  );
  const groups = groupAnalysisReferences(analysis.references, analysis.checks);
  const sheets: Sheet[] = [
    {
      name: "Riepilogo",
      widths: [38, 90],
      rows: [
        ["Voce", "Valore"],
        ["Analisi", analysis.name],
        ["Codice", analysis.id],
        ["Revisione", analysis.version],
        ["Stato", analysis.status],
        ["Data analisi", analysis.date],
        ["Ambito", analysis.scope],
        ["Owner attività", analysis.owner],
        ["Oggetto dell’analisi", analysis.assetId],
        ["Versione oggetto", analysis.assetVersion],
        ["Progetto", analysis.projectId],
        ["Canali", analysis.channels.join(", ")],
        [
          "Servizi che condividono l’analisi",
          analysis.sharedServiceIds?.join(", ") || "",
        ],
        ["Riferimenti normativi", groups.length],
        ["Totale verifiche", summary.total],
        ["In perimetro", summary.active],
        ["Escluso dalla valutazione", summary.excluded],
        ["Presi in esame", summary.examined],
        ["Conformi", summary.conformant],
        ["Non conformi", summary.nonConformant],
        ["Non applicabili", summary.notApplicable],
        ["Da valutare", summary.pending],
        ["Interventi collegati (stato corrente)", associated.length],
        [
          "Allegati",
          "Gli allegati locali sono elencati, ma non incorporati. I link HTTP/HTTPS sono riportati nel foglio Evidenze.",
        ],
      ],
    },
    {
      name: "Riferimenti",
      widths: [48, 90, 22, 24, 65, 18, 18, 18, 18, 18, 18, 18],
      rows: [
        [
          "Riferimento",
          "Descrizione",
          "Applicabile",
          "Esito registrato sul riferimento",
          "Note sul riferimento",
          "Criteri totali",
          "Criteri esclusi",
          "Criteri valutati",
          "Conformi",
          "Non conformi",
          "Non applicabili",
          "Da valutare",
        ],
        ...groups.map((g) => {
          const totals = summarizeChecks(g.checks);
          return [
            g.reference.code,
            g.reference.description,
            g.decisions.every((d) => d.applicability === "Sì")
              ? "Sì"
              : g.decisions.every((d) => d.applicability === "No")
                ? "No"
                : "Da definire",
            [
              ...new Set(
                g.decisions.flatMap((d) => (d.outcome ? [d.outcome] : [])),
              ),
            ].join("; "),
            [...new Set(g.decisions.map((d) => d.note).filter(Boolean))].join(
              "\n",
            ),
            totals.total,
            totals.excluded,
            totals.examined,
            totals.conformant,
            totals.nonConformant,
            totals.notApplicable,
            totals.pending,
          ];
        }),
      ],
    },
    {
      name: "Criteri",
      widths: [
        38, 18, 56, 85, 48, 20, 22, 65, 65, 18, 18, 18, 38, 28, 90, 65, 24, 55,
        75, 28, 65, 50, 40, 18, 24,
      ],
      rows: [
        [
          "ID verifica",
          "Criterio",
          "Titolo",
          "Descrizione",
          "Riferimento",
          "Applicabile",
          "Esito",
          "Note / criticità",
          "Descrizione prova",
          "Evidenze",
          "Tabelle ZB",
          "Capitolo tecnico",
          "Contesto di valutazione",
          "Inclusione nei conteggi",
          "Testo del riferimento normativo",
          "Motivazione / note del riferimento",
          "Esito registrato sul riferimento",
          "Allegati",
          "Collegamenti agli allegati",
          "Interventi collegati",
          "Azioni proposte",
          "File di origine esito",
          "Foglio di origine esito",
          "Cella di origine esito",
          "Esito originale importato",
        ],
        ...analysis.checks.map((c) => {
          const criterion = criteria.get(c.criterionId);
          const fpc = getFpcCriterion(c.criterionId);
          const reference = getReference(c.requirementId);
          const decision = analysis.references.find(
            (d) => d.referenceId === c.requirementId,
          );
          const interventions = associated.filter((g) =>
            g.checkIds.includes(c.id),
          );
          return [
            c.id,
            criterion ? `${criterion.family} ${criterion.code}` : c.criterionId,
            criterion?.title || "",
            fpc?.description ||
              criterion?.description ||
              "Descrizione non disponibile",
            getReference(c.requirementId)?.code || c.requirementId,
            c.applicability,
            c.outcome ||
              (c.applicability === "No"
                ? "Escluso dalla valutazione"
                : "Da valutare"),
            c.note,
            c.evidence || "",
            countEvidence(c),
            evaluationTable(c) || "",
            technicalChapter(c) || "",
            c.channel,
            c.applicability === "No"
              ? "Escluso dalla valutazione"
              : "In perimetro",
            reference?.description || "",
            decision?.note || "",
            decision?.outcome || "",
            c.attachments.map((e) => e.name).join("\n"),
            c.attachments.map((e) => evidenceUrl(e.url, origin)).join("\n"),
            interventions.map((g) => g.id).join(", "),
            interventions.map((g) => `${g.id}: ${g.action}`).join("\n"),
            c.source?.file || "",
            c.source?.sheet || "",
            c.source?.cell || "",
            c.source?.originalOutcome || "",
          ];
        }),
      ],
    },
    {
      name: "Evidenze",
      widths: [38, 22, 28, 56, 90, 48, 22, 18, 28],
      rows: [
        [
          "ID verifica",
          "Criterio",
          "Tipo",
          "Nome",
          "Link / descrizione",
          "Riferimento normativo",
          "Esito",
          "Tabella ZB",
          "Contesto di valutazione",
        ],
        ...analysis.checks.flatMap((c) => [
          ...(c.evidence
            ? [
                [
                  c.id,
                  c.criterionId,
                  "Descrizione",
                  "",
                  c.evidence,
                  getReference(c.requirementId)?.code || c.requirementId,
                  c.outcome || "",
                  evaluationTable(c) || "",
                  c.channel,
                ],
              ]
            : []),
          ...c.attachments.map((e) => [
            c.id,
            c.criterionId,
            e.kind,
            e.name,
            evidenceUrl(e.url, origin),
            getReference(c.requirementId)?.code || c.requirementId,
            c.outcome || "",
            evaluationTable(c) || "",
            c.channel,
          ]),
        ]),
      ],
    },
    {
      name: "Interventi",
      widths: [20, 38, 55, 65, 65, 24, 20, 28, 20],
      rows: [
        [
          "Intervento",
          "Verifiche",
          "Titolo",
          "Criticità",
          "Intervento proposto",
          "Stato corrente",
          "Priorità",
          "Owner attività",
          "Scadenza",
        ],
        ...associated.map((g) => [
          g.id,
          g.checkIds.join(", "),
          g.title,
          g.description,
          g.action,
          g.status,
          g.priority,
          g.owner,
          g.due,
        ]),
      ],
    },
  ];
  return sheets;
}

export function exportAnalysis(analysis: Assessment, gaps: Gap[]) {
  return workbook(analysisSheets(analysis, gaps));
}

/** A snapshot of all included analyses, independent of the visible UI filters. */
export function exportAnalysisRecap(
  analyses: Assessment[],
  gaps: Gap[],
  origin = "",
) {
  const unique = [...new Map(analyses.map((a) => [a.id, a])).values()];
  if (!unique.length) throw new Error("Nessuna analisi da esportare");
  const reports = unique.map((a) => analysisSheets(a, gaps, origin));
  const sheets = reports[0].map((sheet, index): Sheet => ({
    name: sheet.name,
    widths: [22, 48, ...(sheet.widths || [])],
    rows: [
      ["Codice analisi", "Analisi", ...sheet.rows[0]],
      ...reports.flatMap((report, i) =>
        report[index].rows
          .slice(1)
          .map((row) => [unique[i].id, unique[i].name, ...row]),
      ),
    ],
  }));
  sheets[0].rows.push(
    [
      "",
      "",
      "Contenuto",
      "Tutti i riferimenti e criteri delle analisi incluse, indipendentemente dai filtri della pagina. Gli esiti dei riferimenti sono quelli registrati, senza dedurli dai criteri. I criteri esclusi sono distinti dagli esiti Non applicabile.",
    ],
    [
      "",
      "",
      "Assessment digitali",
      "Le analisi digitali sono condivise tra i servizi della Legal Entity e compaiono una sola volta nel file.",
    ],
    [
      "",
      "",
      "Allegati pubblicati",
      "I file pubblicati sono riportati con il loro URL nel foglio Evidenze; gli allegati non sono incorporati nel file Excel.",
    ],
  );
  const information = { ...sheets[0], name: "Informazioni analisi" };
  sheets[0] = excelDashboard(unique);
  // Keep the familiar compilation columns first, with technical traceability at the end.
  const detail = sheets[2];
  sheets[2] = {
    name: "Criteri",
    widths: [
      38, 28, 46, 85, 20, 54, 23, 65, 75, 65, 26, 20, 24, 85, 18, 18, 22, 38,
      65, 24, 28, 50, 38, 18, 24,
    ],
    rows: [
      [
        "Analisi",
        "Ambito / contesto",
        "Riferimento normativo",
        "Dettaglio requisito",
        "Applicabilità del requisito",
        "Criteri UNI / WCAG",
        "Conformità criteri UNI / WCAG",
        "Motivazione esito / note",
        "Evidenze / riferimenti",
        "Intervento",
        "Owner",
        "Data di scadenza",
        "Stato di avanzamento",
        "Spiegazione del requisito tecnico",
        "Tabella ZB",
        "Capitolo tecnico",
        "Codice analisi",
        "ID verifica",
        "Note del riferimento",
        "Esito del riferimento",
        "Inclusione nei conteggi",
        "File di origine esito",
        "Foglio di origine esito",
        "Cella di origine esito",
        "Esito originale importato",
      ],
      ...detail.rows.slice(1).map((row): Cell[] => {
        const linked = gaps.filter(
          (g) =>
            !g.deleted &&
            g.assessmentId === row[0] &&
            g.checkIds.includes(String(row[2])),
        );
        return [
          row[1],
          row[14],
          row[6],
          row[16],
          row[7],
          `${row[3]} · ${row[4]}`,
          row[8],
          row[9],
          [row[10], row[19], row[20]].filter(Boolean).join("\n"),
          row[22],
          linked.map((g) => g.owner).join("\n"),
          linked.map((g) => g.due).join("\n"),
          linked.map((g) => g.status).join("\n"),
          row[5],
          row[12],
          row[13],
          row[0],
          row[2],
          row[17],
          row[18],
          row[15],
          row[23],
          row[24],
          row[25],
          row[26],
        ];
      }),
    ],
  };
  information.rows.push([
    "",
    "",
    "Data esportazione (UTC)",
    new Date().toISOString(),
  ]);
  sheets.push(information);
  return workbook(sheets);
}
