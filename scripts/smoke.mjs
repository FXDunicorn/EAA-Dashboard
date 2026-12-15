import { readFileSync } from "node:fs";
const catalog = JSON.parse(
  readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"),
);
const reference = catalog.references.find(
  (r) =>
    r.sourceSheet === "Servizio - Conto di Pagamento" &&
    r.code === "Allegato 1, Sezione III, c)",
);
const origin = process.env.AMP_TEST_ORIGIN || "http://127.0.0.1:3000";
const routes = [
  "",
  "login",
  "legal-entities",
  "legal-entities/intesa-sanpaolo",
  "legal-entities/intesa-sanpaolo/dashboard",
  "legal-entities/intesa-sanpaolo/dashboard/interventions",
  "legal-entities/intesa-sanpaolo/analysis",
  "legal-entities/intesa-sanpaolo/analysis?area=consumer-credit",
  "legal-entities/intesa-sanpaolo/analysis?area=investments",
  "legal-entities/intesa-sanpaolo/analysis?area=electronic-money",
  "eaa",
  "services?area=consumer-credit",
  "services?area=electronic-money",
  "products?area=investments",
  "dashboard",
  "projects",
  "services",
  "products",
  "components",
  "assessments",
  "channels",
  "channels?analysis=ASM-001",
  "channels?analysis=ASM-005",
  "channels?analysis=ASM-006",
  "services/SRV-001?analysis=ASM-007",
  "catalog",
  "documents",
  "gaps",
  "projects/PRJ-001",
  "services/SRV-001",
  "services/SRV-002",
  "services/SRV-003",
  "products/PRD-001",
  "components/CMP-001",
  "components/CMP-002",
  "components/CMP-003",
  "components/CMP-004",
  "assessments/ASM-001",
  "assessments/ASM-002",
  "assessments/ASM-003",
  "assessments/ASM-004",
  "assessments/ASM-005",
  "assessments/ASM-006",
  "assessments/ASM-007",
  "assessments/ASM-008",
  "assessments/ASM-009",
  "assessments/ASM-010",
  "assessments/ASM-011",
  "catalog/uni-11.8.5",
  "gaps/GAP-001",
  "catalog?tab=snapshots",
  "catalog?tab=criteria",
  `catalog/${reference.id}`,
];
for (const route of routes) {
  const response = await fetch(`${origin}/${route}`);
  if (response.status !== 200)
    throw new Error(`${route}: HTTP ${response.status}`);
  const redirected = new URL(response.url);
  const expected =
    route === "legal-entities/intesa-sanpaolo" ||
    route === "dashboard" ||
    route === "projects" ||
    route.startsWith("projects/")
      ? "/legal-entities/intesa-sanpaolo/dashboard"
      : route === "eaa" ||
          ["services", "products", "components", "assessments"].includes(
            route.split("?")[0],
          )
        ? "/legal-entities/intesa-sanpaolo/analysis"
        : route === "assessments"
          ? "/legal-entities/intesa-sanpaolo/analysis"
          : route === "assessments/ASM-007"
            ? "/services/SRV-001"
            : route === "assessments/ASM-002"
              ? "/products/PRD-001"
              : route === "assessments/ASM-003"
                ? "/components/CMP-001"
                : route === "assessments/ASM-001"
                  ? "/channels"
                  : route === "login"
                    ? "/"
                    : null;
  if (expected && redirected.pathname !== expected)
    throw new Error(`${route}: contesto finale errato ${redirected.pathname}`);
  const html = await response.text();
  if (!html.includes("main-content"))
    throw new Error(`${route}: layout mancante`);
  if ((route === "" || route === "login") && !html.includes("Accedi alla demo"))
    throw new Error(`${route}: accesso iniziale mancante`);
  if (route === "legal-entities" && !html.includes("Per quale società"))
    throw new Error(`${route}: scelta della società mancante`);
  console.log(`200 /${route}`);
}
for (const route of ["imports", "api/upload"]) {
  const response = await fetch(`${origin}/${route}`);
  if (response.status !== 404)
    throw new Error(`Funzione fuori perimetro esposta: ${route}`);
  console.log(`404 /${route} (correttamente esclusa)`);
}

for (const file of [
  "direttiva-ue-2019-882.pdf",
  "gazzetta-ufficiale-2022-152.pdf",
  "en-301-549-v4-1-1.pdf",
]) {
  const response = await fetch(`${origin}/normativa/${file}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!response.ok || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-")
    throw new Error(`PDF non valido: ${file}`);
  console.log(`PDF verificato: ${file}`);
}
