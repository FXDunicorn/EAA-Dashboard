export interface ExcelChart {
  title: string;
  labels: string[];
  values: number[];
  colors: string[];
  dataRow: number;
  from: [number, number];
  to: [number, number];
}

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const chartNs = "http://schemas.openxmlformats.org/drawingml/2006/chart";
const drawingNs = "http://schemas.openxmlformats.org/drawingml/2006/main";
const relNs =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageNs =
  "http://schemas.openxmlformats.org/package/2006/relationships";

/** Native Excel charts: editable, backed by worksheet cells and cached values. */
export function excelChartParts(
  sheet: string,
  charts: ExcelChart[],
  sheetNumber: number,
  firstId: number,
) {
  const files: [string, string][] = [];
  const drawingId = sheetNumber;
  const sheetRef = `'${sheet.replace(/'/g, "''")}'`;
  charts.forEach((chart, index) => {
    const id = firstId + index;
    const endRow = chart.dataRow + chart.values.length - 1;
    const categories = `${sheetRef}!$N$${chart.dataRow}:$N$${endRow}`;
    const values = `${sheetRef}!$O$${chart.dataRow}:$O$${endRow}`;
    files.push([
      `xl/charts/chart${id}.xml`,
      `<c:chartSpace xmlns:c="${chartNs}" xmlns:a="${drawingNs}" xmlns:r="${relNs}"><c:lang val="it-IT"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="it-IT" sz="1400" b="1"/><a:t>${escape(chart.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:doughnutChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/>${chart.colors.map((color, i) => `<c:dPt><c:idx val="${i}"/><c:spPr><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:ln><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>`).join("")}<c:cat><c:strRef><c:f>${escape(categories)}</c:f><c:strCache><c:ptCount val="${chart.labels.length}"/>${chart.labels.map((label, i) => `<c:pt idx="${i}"><c:v>${escape(label)}</c:v></c:pt>`).join("")}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>${escape(values)}</c:f><c:numCache><c:formatCode>0</c:formatCode><c:ptCount val="${chart.values.length}"/>${chart.values.map((value, i) => `<c:pt idx="${i}"><c:v>${value}</c:v></c:pt>`).join("")}</c:numCache></c:numRef></c:val></c:ser><c:dLbls><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showPercent val="0"/></c:dLbls><c:firstSliceAng val="270"/><c:holeSize val="60"/></c:doughnutChart></c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="0"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln><a:solidFill><a:srgbClr val="D5DFDB"/></a:solidFill></a:ln></c:spPr></c:chartSpace>`,
    ]);
  });
  const marker = (name: string, point: [number, number]) =>
    `<xdr:${name}><xdr:col>${point[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${point[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:${name}>`;
  files.push([
    `xl/drawings/drawing${drawingId}.xml`,
    `<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="${drawingNs}">${charts.map((chart, i) => `<xdr:twoCellAnchor>${marker("from", chart.from)}${marker("to", chart.to)}<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i + 1}" name="${escape(chart.title)}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${chartNs}"><c:chart xmlns:c="${chartNs}" xmlns:r="${relNs}" r:id="chart${i + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join("")}</xdr:wsDr>`,
  ]);
  files.push([
    `xl/drawings/_rels/drawing${drawingId}.xml.rels`,
    `<Relationships xmlns="${packageNs}">${charts.map((_, i) => `<Relationship Id="chart${i + 1}" Type="${relNs}/chart" Target="../charts/chart${firstId + i}.xml"/>`).join("")}</Relationships>`,
  ]);
  return files;
}
