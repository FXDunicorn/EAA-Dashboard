/** Read values only in the browser. Macros, links and formulas are never executed. */
export interface WorkbookSheet {
  cells: Record<string, string>;
  merges: string[];
  formulas: string[];
}
export interface ImportedWorkbook {
  sheets: Record<string, WorkbookSheet>;
  date1904: boolean;
}
const MAX_XML = 20 * 1024 * 1024;
const MAX_TOTAL = 80 * 1024 * 1024;
const decoder = new TextDecoder();
function fail(message: string): never {
  throw new Error(message);
}

export function columnNumber(column: string) {
  return [...column].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
}
export function columnName(n: number): string {
  return n > 26
    ? columnName(Math.floor((n - 1) / 26)) +
        String.fromCharCode(65 + ((n - 1) % 26))
    : String.fromCharCode(64 + n);
}
export function sheetValue(
  sheet: WorkbookSheet,
  address: string,
  inherit = false,
) {
  if (!inherit) return (sheet.cells[address] || "").trim();
  const row = Number(address.replace(/\D/g, ""));
  const col = columnNumber(address.replace(/\d/g, ""));
  for (const range of sheet.merges) {
    const [start, end] = range.split(":");
    const sr = Number(start.replace(/\D/g, "")),
      er = Number(end.replace(/\D/g, ""));
    const sc = columnNumber(start.replace(/\d/g, "")),
      ec = columnNumber(end.replace(/\d/g, ""));
    if (row >= sr && row <= er && col >= sc && col <= ec)
      return (sheet.cells[start] || "").trim();
  }
  return (sheet.cells[address] || "").trim();
}
function xml(text: string) {
  if (/<!DOCTYPE|<!ENTITY/i.test(text))
    fail("Il file contiene definizioni XML non supportate.");
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror").length)
    fail("Il file Excel contiene XML non valido.");
  return doc;
}
function all(node: Document | Element, tag: string) {
  return Array.from(node.getElementsByTagNameNS("*", tag));
}
function text(node: Element, tag: string) {
  return all(node, tag)
    .map((el) => el.textContent || "")
    .join("");
}
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
async function unzip(buffer: ArrayBuffer) {
  if (buffer.byteLength > 30 * 1024 * 1024)
    fail("Il file supera il limite di 30 MB.");
  const view = new DataView(buffer),
    bytes = new Uint8Array(buffer);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (
      view.getUint32(i, true) === 0x06054b50 &&
      i + 22 + view.getUint16(i + 20, true) === bytes.length
    ) {
      end = i;
      break;
    }
  }
  if (end < 0 || view.getUint16(end + 4, true) || view.getUint16(end + 6, true))
    fail("Seleziona un file .xlsx valido, non protetto da password.");
  const count = view.getUint16(end + 10, true);
  if (count > 3000 || count === 0xffff)
    fail("Archivio Excel troppo complesso.");
  let pos = view.getUint32(end + 16, true),
    total = 0;
  const files = new Map<string, () => Promise<string>>();
  for (let i = 0; i < count; i++) {
    if (pos + 46 > end || view.getUint32(pos, true) !== 0x02014b50)
      fail("Archivio Excel danneggiato.");
    const flags = view.getUint16(pos + 8, true),
      method = view.getUint16(pos + 10, true);
    const crc = view.getUint32(pos + 16, true),
      compressed = view.getUint32(pos + 20, true),
      size = view.getUint32(pos + 24, true);
    const nameSize = view.getUint16(pos + 28, true),
      extra = view.getUint16(pos + 30, true),
      comment = view.getUint16(pos + 32, true);
    const offset = view.getUint32(pos + 42, true);
    const name = decoder.decode(bytes.slice(pos + 46, pos + 46 + nameSize));
    pos += 46 + nameSize + extra + comment;
    total += size;
    if (flags & 1 || total > MAX_TOTAL || offset + 30 > buffer.byteLength)
      fail("File cifrato, danneggiato o troppo grande dopo la decompressione.");
    if (name.includes("..") || name.startsWith("/") || files.has(name))
      fail("Struttura dell’archivio non valida.");
    if (!name.endsWith(".xml") && !name.endsWith(".rels")) continue;
    if (size > MAX_XML || ![0, 8].includes(method))
      fail("Formato di compressione o dimensione XML non supportati.");
    if (view.getUint32(offset, true) !== 0x04034b50)
      fail("Archivio Excel danneggiato.");
    const start =
      offset +
      30 +
      view.getUint16(offset + 26, true) +
      view.getUint16(offset + 28, true);
    if (start + compressed > buffer.byteLength)
      fail("Archivio Excel incompleto.");
    files.set(name, async () => {
      let result: Uint8Array;
      if (method === 0) result = bytes.slice(start, start + compressed);
      else {
        const stream = new Blob([buffer.slice(start, start + compressed)])
          .stream()
          .pipeThrough(new DecompressionStream("deflate-raw"));
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        let length = 0;
        for (;;) {
          const part = await reader.read();
          if (part.done) break;
          length += part.value.byteLength;
          if (length > size || length > MAX_XML) {
            await reader.cancel();
            fail("Dimensione XML non valida.");
          }
          chunks.push(part.value);
        }
        result = new Uint8Array(length);
        let at = 0;
        for (const chunk of chunks) {
          result.set(chunk, at);
          at += chunk.byteLength;
        }
      }
      if (result.length !== size || crc32(result) !== crc)
        fail("Il file Excel è danneggiato (controllo di integrità).");
      return decoder.decode(result);
    });
  }
  return files;
}
export async function readXlsx(buffer: ArrayBuffer): Promise<ImportedWorkbook> {
  try {
    const files = await unzip(buffer);
    const read = async (path: string) => {
      const entry = files.get(path);
      if (!entry) fail(`Manca una parte del file Excel: ${path}.`);
      return xml(await entry());
    };
    const workbook = await read("xl/workbook.xml");
    const rels = all(await read("xl/_rels/workbook.xml.rels"), "Relationship");
    const shared = files.has("xl/sharedStrings.xml")
      ? all(await read("xl/sharedStrings.xml"), "si").map((si) => text(si, "t"))
      : [];
    const sheets: ImportedWorkbook["sheets"] = {};
    for (const sheet of all(workbook, "sheet")) {
      const name = sheet.getAttribute("name") || "";
      const id = sheet.getAttributeNS(
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
        "id",
      );
      const rel = rels.find((el) => el.getAttribute("Id") === id);
      if (!rel || rel.getAttribute("TargetMode") === "External")
        fail("Collegamento del foglio non valido.");
      const target = rel.getAttribute("Target") || "";
      const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
      if (path.includes("..") || !path.startsWith("xl/"))
        fail("Percorso del foglio non supportato.");
      const doc = await read(path);
      const cells: Record<string, string> = {},
        formulas: string[] = [];
      for (const cell of all(doc, "c")) {
        const address = cell.getAttribute("r") || "";
        if (!/^[A-Z]{1,3}\d{1,7}$/.test(address))
          fail("Indirizzo di cella non valido.");
        const type = cell.getAttribute("t");
        const value = text(cell, "v");
        if (all(cell, "f").length) formulas.push(address);
        if (type === "e") cells[address] = `ERRORE EXCEL: ${value}`;
        else if (type === "s") {
          if (shared[Number(value)] === undefined)
            fail("Testo condiviso non valido.");
          cells[address] = shared[Number(value)];
        } else cells[address] = type === "inlineStr" ? text(cell, "t") : value;
      }
      if (sheets[name]) fail("Due fogli hanno lo stesso nome.");
      sheets[name] = {
        cells,
        formulas,
        merges: all(doc, "mergeCell")
          .map((el) => el.getAttribute("ref") || "")
          .filter((r) => /^[A-Z]+\d+:[A-Z]+\d+$/.test(r)),
      };
    }
    return {
      sheets,
      date1904: ["1", "true"].includes(
        all(workbook, "workbookPr")[0]?.getAttribute("date1904") || "",
      ),
    };
  } catch (error) {
    if (error instanceof Error && !/invalid|bounds|format/i.test(error.message))
      throw error;
    throw new Error(
      "Il file non è un Excel .xlsx leggibile. Verifica che non sia danneggiato o protetto da password.",
    );
  }
}
