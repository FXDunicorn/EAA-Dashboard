import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import service from "../data/xme-results.json" with { type: "json" };
import product from "../data/codometro-results.json" with { type: "json" };
import seed from "../data/analysis-seed.json" with { type: "json" };
import {
  analysisBelongsToAsset,
  summarizeChecks,
  type Asset,
  type Assessment,
  type Check,
  type Gap,
} from "./model.ts";
import { getReference } from "./catalog.ts";

type FileEntry = { name: string; bytes: Uint8Array };
type Cells = Map<string, string>;
const categories = ["identification", "signature", "security", "payments"];
const componentsFile = "EAA_Funzionalita_trasversali.xlsx";
const fileName = (a: Asset) =>
  "EAA_" +
  (a.kind === "product" ? "Prodotto" : "Servizio") +
  "_" +
  (a.name + "_" + a.id)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_") +
  ".xlsx";
const xml = (value: string) =>
  value
    .replace(
      /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,
      "",
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const inline = (value: string) =>
  '<is><t xml:space="preserve">' + xml(value) + "</t></is>";
const col = (n: number): string =>
  (n > 26 ? col(Math.floor((n - 1) / 26)) : "") +
  String.fromCharCode(65 + ((n - 1) % 26));
function block(cells: Cells, addr: string, values: string[]) {
  const [, letters, row] = /^([A-Z]+)(\d+)$/.exec(addr)!;
  const start = [...letters].reduce((n, c) => 26 * n + c.charCodeAt(0) - 64, 0);
  values.forEach((v, i) => {
    if (v) cells.set(col(start + i) + row, v);
  });
}

// The packaged templates use inline text and pre-styled cells. Never edit formulas or dashes.
function populate(sheet: string, cells: Cells) {
  const result = sheet.replace(
    /<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
    (original, addr, attrs, body) => {
      const v = cells.get(addr);
      if (!v) return original;
      if (body?.includes("<f") || body?.includes(">-</t>"))
        throw Error("Cella protetta " + addr);
      cells.delete(addr);
      return (
        '<c r="' +
        addr +
        '"' +
        attrs.replace(/ t="[^"]*"/, "") +
        ' t="inlineStr">' +
        inline(v) +
        "</c>"
      );
    },
  );
  if (cells.size)
    throw Error("Cella assente nel modello " + [...cells.keys()].slice(0, 4));
  return result;
}

// Use the original import schemas only as coordinates. All exported values come from the current view.
const aliases: Record<string, string> = service.referenceAliases;
const identity = (
  c: Pick<Check, "requirementId" | "channel" | "criterionId"> & {
    technicalTable?: string | null;
  },
) =>
  [
    aliases[c.requirementId] ?? c.requirementId,
    c.technicalTable,
    c.channel,
    c.criterionId,
  ].join("|");
function locations(schema: typeof service | typeof product) {
  return {
    checks: new Map(schema.checks.map((c) => [identity(c), c.source])),
    refs: new Map(schema.references.map((r) => [r.referenceId, r.source])),
  };
}
const maps = { service: locations(service), product: locations(product) };
const componentRows = new Map<string, number>();
let common = 5,
  digital = 42;
for (const c of seed.analyses.identification.checks)
  componentRows.set(
    c.criterionId,
    c.criterionId.startsWith("uni-5.") ? common++ : digital++,
  );
function sheetNumber(sheet: string, isService: boolean) {
  if (sheet === "FPC") return isService ? 7 : 5;
  if (sheet === "WCAG - Web") return 5;
  if (sheet === "WCAG - App") return 6;
  if (/ZB[14]$/.test(sheet)) return 3;
  if (/ZB[25]$/.test(sheet)) return 4;
  return 2;
}

function viewSheet(analyses: Assessment[], header: number, extra: string[][]) {
  const rows: (string | number)[][] = [
    [
      "Analisi",
      "In perimetro",
      "Conformi",
      "Non conformi",
      "Non applicabili",
      "Da valutare",
      "Esclusi",
    ],
  ];
  function summary(name: string, checks: Check[]) {
    const s = summarizeChecks(checks);
    rows.push([
      name,
      s.active,
      s.conformant,
      s.nonConformant,
      s.notApplicable,
      s.pending,
      s.excluded,
    ]);
  }
  analyses.forEach((a) => summary(a.name, a.checks));
  summary(
    "Totale vista",
    analyses.flatMap((a) => a.checks),
  );
  const headings = [0, rows.length - 1];
  if (extra.length) {
    headings.push(rows.length + 1);
    rows.push(
      [],
      [
        "Verifiche fuori modello",
        "Riferimento",
        "Canale",
        "Criterio",
        "Esito",
        "Note ed evidenze",
        "Interventi",
        "Tabella",
      ],
      ...extra,
    );
  }
  const widths = [42, 30, 27, 22, 22, 55, 50, 16];
  return (
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>' +
    widths
      .map(
        (w, i) =>
          `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`,
      )
      .join("") +
    "</cols><sheetData>" +
    rows
      .map(
        (row, i) =>
          `<row r="${i + 1}" ht="28" customHeight="1">` +
          row
            .map(
              (v, j) =>
                `<c r="${col(j + 1)}${i + 1}" s="${headings.includes(i) ? header : 0}" ` +
                (typeof v === "number"
                  ? `t="n"><v>${v}</v>`
                  : 't="inlineStr">' + inline(v)) +
                "</c>",
            )
            .join("") +
          "</row>",
      )
      .join("") +
    "</sheetData></worksheet>"
  );
}

function build(
  template: Uint8Array,
  asset: Asset,
  assets: Asset[],
  all: Assessment[],
  gaps: Gap[],
  origin: string,
) {
  const files = unzipSync(template);
  const kind = asset.kind;
  const isService = kind === "service";
  const members =
    kind === "component" ? assets.filter((a) => a.kind === kind) : [asset];
  const sheets = Array.from({ length: 8 }, () => new Map<string, string>());
  const dashboard = sheets[1];
  const links = new Map<string, string>();
  const extra: string[][] = [];
  if (kind === "component")
    dashboard.set("B4", members.map((m) => m.name).join(" · "));
  else dashboard.set("B5", asset.name);
  if (isService) {
    const products = assets.filter(
      (p) => p.kind === "product" && asset.linkedProductIds?.includes(p.id),
    );
    dashboard.set("B6", asset.description);
    dashboard.set(
      "J5",
      products.map((p) => p.name).join(", ") || "Nessuno nella vista",
    );
    products
      .slice(0, 3)
      .forEach((p, i) => links.set("I" + (3 + i), fileName(p)));
    if (assets.some((a) => a.kind === "component"))
      links.set("I28", componentsFile);
    links.forEach((name, addr) => sheets[2].set(addr, name));
  }
  for (const member of members) {
    const analyses = all.filter((a) => analysisBelongsToAsset(a, member.id));
    for (const a of analyses) {
      if (kind !== "component" && !a.sharedServiceIds) {
        for (const ref of a.references) {
          const source = maps[kind].refs.get(
            aliases[ref.referenceId] ?? ref.referenceId,
          );
          if (!source || !/^E\d+$/.test(source.cell)) continue;
          const fields = sheets[sheetNumber(source.sheet, isService)];
          const row = source.cell.slice(1);
          if (ref.applicability !== "Da definire")
            fields.set(source.cell, ref.applicability);
          if (ref.note) fields.set("H" + row, ref.note);
          if (ref.applicability === "Sì" && ref.outcome)
            fields.set("G" + row, ref.outcome);
        }
      }
      for (const c of a.checks) {
        if (c.applicability === "No") continue;
        const interventions = gaps.filter(
          (g) => g.assessmentId === a.id && g.checkIds.includes(c.id),
        );
        const active = interventions.filter((g) => !g.deleted);
        const actions = interventions.length
          ? (["action", "owner", "due", "status"] as const).map((key) =>
              active.map((g) => g[key]).join("\n"),
            )
          : [
              c.source?.action || "",
              c.source?.owner || "",
              c.source?.due || "",
              "",
            ];
        const evidence = [
          c.evidence,
          ...c.attachments.map((e) =>
            e.url.startsWith("/") && !e.url.startsWith("//")
              ? e.name + " · " + origin + e.url
              : /^https?:\/\//i.test(e.url)
                ? e.name + " · " + e.url
                : e.name,
          ),
        ]
          .filter(Boolean)
          .join("\n");
        const note = [c.note, evidence].filter(Boolean).join("\n");
        const outcome = c.outcome || "";
        // Product ZB1 can contain separate observations for the same criterion
        // under different references. The template counts extra rows by column H.
        const additionalZb1 =
          kind === "product" &&
          c.technicalTable === "ZB1" &&
          !maps.product.checks.has(identity(c));
        if (!additionalZb1 && !outcome && !note && !actions.some(Boolean))
          continue;
        if (kind === "component") {
          const row = componentRows.get(c.criterionId),
            idx = categories.indexOf(member.categoryId || "");
          if (row && idx >= 0) {
            const column =
              c.channel === "Software non Web"
                ? "N"
                : c.channel === "Documenti non Web"
                  ? "H"
                  : "B";
            // The UNI 11-only rows reserve P:S with dashes in the original workbook.
            const fields =
              row >= 97
                ? [outcome, [note, ...actions].filter(Boolean).join("\n")]
                : [outcome, note, ...actions];
            block(sheets[idx + 2], column + row, fields);
            continue;
          }
        } else {
          const source = maps[kind].checks.get(identity(c));
          if (source) {
            const sheet = sheetNumber(source.sheet, isService);
            const main = sheet === 2 || source.sheet === "FPC";
            block(sheets[sheet], source.cell, [
              outcome,
              ...(main ? [c.note, evidence] : [note]),
              ...actions,
            ]);
            continue;
          }
        }
        extra.push([
          a.name,
          getReference(c.requirementId)?.code || c.requirementId,
          c.channel,
          c.criterionId,
          outcome || "Da valutare",
          note,
          actions.filter(Boolean).join(" · "),
          c.technicalTable || "",
        ]);
      }
    }
  }
  sheets.forEach((cells, i) => {
    if (!cells.size) return;
    const path = "xl/worksheets/sheet" + i + ".xml";
    let doc = populate(strFromU8(files[path]), cells);
    if (i === 1 && kind === "component") {
      // ROWS also counts untouched worksheets. Exclude them from the dashboard denominator.
      const sheetNames = [
        "'Metodi di identificazione'",
        "'Firme elettroniche'",
        "Sicurezza",
        "'Servizi di pagamento'",
      ];
      for (const [index, name] of sheetNames.entries()) {
        if (!members.some((m) => m.categoryId === categories[index])) {
          doc = doc.replaceAll("ROWS(" + name + "!", "0*ROWS(" + name + "!");
        }
      }
    }
    if (i === 2 && links.size) {
      const rel = "xl/worksheets/_rels/sheet2.xml.rels";
      let rels = strFromU8(files[rel]);
      links.forEach((target, addr) => {
        doc = doc.replace(
          "</hyperlinks>",
          `<hyperlink ref="${addr}" r:id="link${addr}"/></hyperlinks>`,
        );
        rels = rels.replace(
          "</Relationships>",
          `<Relationship Id="link${addr}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${target}" TargetMode="External"/></Relationships>`,
        );
      });
      files[rel] = strToU8(rels);
    }
    files[path] = strToU8(doc);
  });
  files["xl/worksheets/view.xml"] = strToU8(
    viewSheet(all, { service: 21, product: 148, component: 11 }[kind], extra),
  );
  return zipSync(files, { level: 4 });
}

export async function exportDashboard(
  assets: Asset[],
  analyses: Assessment[],
  gaps: Gap[],
  origin: string,
  load = async (kind: Asset["kind"]) => {
    const response = await fetch("/excel/" + kind + ".xlsx");
    if (!response.ok) throw Error("Modello Excel non disponibile");
    return new Uint8Array(await response.arrayBuffer());
  },
): Promise<FileEntry> {
  const selected = assets.filter((a) =>
    analyses.some((item) => analysisBelongsToAsset(item, a.id)),
  );
  const templates = new Map<Asset["kind"], Uint8Array>();
  for (const kind of new Set(selected.map((a) => a.kind)))
    templates.set(kind, await load(kind));
  const files: Record<string, Uint8Array> = {};
  for (const asset of selected) {
    const name = asset.kind === "component" ? componentsFile : fileName(asset);
    if (!files[name])
      files[name] = build(
        templates.get(asset.kind)!,
        asset,
        selected,
        analyses,
        gaps,
        origin,
      );
  }
  const names = Object.keys(files);
  if (!names.length) throw Error("Nessuna analisi selezionata");
  return names.length === 1
    ? { name: names[0], bytes: files[names[0]] }
    : { name: "EAA_Dashboard.zip", bytes: zipSync(files, { level: 0 }) };
}
