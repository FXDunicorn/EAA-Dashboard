"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import catalog from "@/data/catalog.json";
import {
  eaaAreas,
  areaName,
  validArea,
  assetsForArea,
  analysesForAssets,
  dashboardSelection,
  analysisAreaIds,
  sharedServiceAnalyses,
} from "@/domain/organization";
import {
  analysisHome,
  dashboardInterventions,
} from "@/domain/workspace-navigation";
import { DashboardAssetPicker } from "./dashboard-asset-picker";
import {
  getDashboardType,
  dashboardAssetsForType,
} from "@/domain/dashboard-filters";
import { DashboardOverview } from "./dashboard-overview";
import { AssessmentOutcomeCharts } from "./assessment-outcome-charts";
import { CatalogButton } from "./catalog-panel";
import { demoDate } from "@/data/demo";
import { exportAnalysisRecap } from "@/domain/analysis-export";
import {
  isOverdue,
  summarizeChecks,
  orderAnalyses,
  analysisBelongsToAsset,
  analysisHref,
  matchesAnalysisScope,
  type Asset,
  type Assessment,
  type Gap,
  type GapStatus,
} from "@/domain/model";
import { useStore } from "./store";
import {
  AssessmentWorkspace as AssessmentDetail,
  CriterionDescription,
  DigitalAssessmentAccordions,
} from "./assessment-workspace";
import { Icon } from "./icons";
import {
  CatalogView,
  ReferenceDetail,
  CriterionReferences,
} from "./catalog-view";
import {
  Badge,
  DateText,
  Empty,
  Info,
  Modal,
  Panel,
  Progress,
  TextLink,
} from "./ui";

type Section =
  | "dashboard"
  | "projects"
  | "services"
  | "products"
  | "components"
  | "assessments"
  | "channels"
  | "catalog"
  | "gaps";
const sectionNames: Record<Section, string> = {
  dashboard: "Dashboard",
  projects: "Progetti",
  services: "Servizi",
  products: "Prodotti",
  components: "Funzionalità trasversali",
  assessments: "Analisi",
  channels: "Assessment",
  catalog: "Catalogo normativo",
  gaps: "Interventi",
};
const descriptions: Record<Section, string> = {
  dashboard:
    "Una visione d’insieme, dai requisiti agli interventi di accessibilità.",
  projects:
    "Coordina il perimetro, le valutazioni e le priorità dei tuoi progetti.",
  services:
    "Governa l’accessibilità dei servizi e dei loro canali di erogazione.",
  products:
    "Monitora prodotti, documentazione e funzionalità nel loro contesto d’uso.",
  components: "Valuta ogni funzionalità trasversale sulla propria checklist.",
  assessments: "Definisci l’applicabilità e valuta i criteri associati.",
  channels: "Web, App iOS e App Android condivisi tra i servizi.",
  catalog:
    "Un punto di riferimento per requisiti, criteri e relazioni normative.",
  gaps: "Trasforma le osservazioni in interventi tracciabili e verificabili.",
};
const assetPath = (id: string) =>
  `/${id.startsWith("SRV-") ? "services" : id.startsWith("PRD-") ? "products" : "components"}/${id}`;
const kindLabel = (kind: string) =>
  kind === "service"
    ? "Servizio"
    : kind === "product"
      ? "Prodotto"
      : "Funzionalità trasversale";
const criterion = (id: string) => catalog.criteria.find((c) => c.id === id);
const initial = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function Heading({
  section,
  title,
  subtitle,
  action,
  back,
}: {
  section: Section;
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  back?: string;
}) {
  return (
    <div className="page-heading">
      <div>
        {back && (
          <Link className="back-link" href={back}>
            ← Torna indietro
          </Link>
        )}
        <h1>{title || sectionNames[section]}</h1>
        {section !== "dashboard" && <p>{subtitle || descriptions[section]}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}
function Search({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="search-input">
      <Icon name="search" size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        placeholder={placeholder}
      />
    </div>
  );
}
function Person({ name }: { name: string }) {
  if (name === "Da assegnare")
    return <span className="muted">Da assegnare</span>;
  return (
    <span className="person">
      <span className="person-avatar">{initial(name)}</span>
      <span>{name}</span>
    </span>
  );
}
function AssessmentTable({
  items,
  readOnly = false,
  hideStatus = false,
  contextServices,
}: {
  items: Assessment[];
  readOnly?: boolean;
  hideStatus?: boolean;
  contextServices?: Asset[];
}) {
  const { assets } = useStore();
  return (
    <div
      className={`table-scroll ${readOnly ? "readonly-analysis-table" : ""}`}
    >
      <table>
        <thead>
          <tr>
            <th>Analisi / oggetto</th>
            <th>Ambito EAA</th>
            {!hideStatus && <th>Stato</th>}
            <th>Copertura</th>
            {!readOnly && (
              <th>
                <span className="sr-only">Dettaglio</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {orderAnalyses(items, assets).map((a) => (
            <tr key={a.id}>
              <td>
                {readOnly ? (
                  <strong className="table-title">{a.name}</strong>
                ) : (
                  <Link className="table-title" href={analysisHref(a, assets)}>
                    {a.name}
                  </Link>
                )}
                <span className="table-sub">
                  {!readOnly && a.id}
                  {a.sharedServiceIds && (
                    <span className="table-sub">
                      {a.sharedServiceIds
                        .map((id) => assets.find((x) => x.id === id)?.name)
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </span>
              </td>
              <td>
                <span className="subtle">
                  {analysisAreaIds(a, assets, contextServices)
                    .map(areaName)
                    .join(" · ") ||
                    (assets.find((asset) => asset.id === a.assetId)?.kind ===
                    "component"
                      ? "Trasversale"
                      : "Da definire")}
                </span>
              </td>
              {!hideStatus && (
                <td>
                  <Badge>{a.status}</Badge>
                </td>
              )}
              <td>
                <Progress value={summarizeChecks(a.checks).coverage} />
              </td>
              {!readOnly && (
                <td>
                  <Link
                    href={analysisHref(a, assets)}
                    className="table-arrow"
                    aria-label={`Apri ${a.name}`}
                  >
                    <Icon name="arrow" size={17} />
                  </Link>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <Empty />}
    </div>
  );
}

function Dashboard() {
  const {
    assets,
    assessments,
    gaps,
    dashboardType,
    setDashboardType,
    dashboardAsset: scopeAsset,
    setDashboardAsset: setScopeAsset,
  } = useStore();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const selectionType = getDashboardType(dashboardType);
  const kind = selectionType.kind;
  const [includeProducts, setIncludeProducts] = useState(false);
  const [includeFunctions, setIncludeFunctions] = useState(false);
  const [inclusionsOpen, setInclusionsOpen] = useState(false);
  const [draftProducts, setDraftProducts] = useState(false);
  const [draftFunctions, setDraftFunctions] = useState(false);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [draftProductIds, setDraftProductIds] = useState<string[]>([]);
  const [draftFunctionIds, setDraftFunctionIds] = useState<string[]>([]);
  const [functionIds, setFunctionIds] = useState<string[]>([]);
  const entityAssets = assets.filter(
    (a) => a.legalEntityId === "intesa-sanpaolo",
  );
  const scopeAssets = dashboardType
    ? dashboardAssetsForType(entityAssets, dashboardType)
    : [];
  const selectedAsset = scopeAssets.some((asset) => asset.id === scopeAsset)
    ? scopeAsset
    : "all";
  const baseAssets =
    selectedAsset === "all"
      ? scopeAssets
      : scopeAssets.filter((asset) => asset.id === selectedAsset);
  const linkedProductIds = new Set(
    baseAssets.flatMap((asset) => asset.linkedProductIds || []),
  );
  const linkedProducts = entityAssets.filter(
    (asset) => asset.kind === "product" && linkedProductIds.has(asset.id),
  );
  const functions = entityAssets.filter((asset) => asset.kind === "component");
  // Shared digital results alone do not mean this service has been assessed.
  const servicesWithoutResults = entityAssets
    .filter(
      (asset) =>
        asset.kind === "service" &&
        !assessments.some(
          (analysis) =>
            analysis.assetId === asset.id &&
            analysis.channels.includes("Servizio") &&
            summarizeChecks(analysis.checks).completed > 0,
        ),
    )
    .map((asset) => asset.id);
  const selectedAssets = dashboardSelection(
    entityAssets,
    baseAssets,
    kind === "service" && includeProducts,
    kind === "service" && includeFunctions ? functionIds : [],
  ).filter(
    (asset) =>
      baseAssets.some((base) => base.id === asset.id) ||
      asset.kind !== "product" ||
      productIds.includes(asset.id),
  );
  const filtered = analysesForAssets(assessments, selectedAssets, entityAssets);
  const relevantGaps = gaps.filter(
    (g) =>
      filtered.some((a) => a.id === g.assessmentId) && g.status !== "Chiuso",
  );
  const picker = (
    <DashboardAssetPicker
      assets={entityAssets}
      typeId={dashboardType}
      selectedId={selectedAsset}
      onSelect={(selectedType, selectedId) => {
        setDashboardType(selectedType);
        setScopeAsset(selectedId);
      }}
    />
  );
  if (!dashboardType)
    return (
      <div className="dashboard-page">
        <Heading section="dashboard" />
        {picker}
        <div className="panel">
          <Empty
            title="Esiti delle analisi"
            text="Usa il menu Tipologia per scegliere quali analisi consultare."
          />
        </div>
      </div>
    );
  if (
    kind === "service" &&
    baseAssets.length > 0 &&
    baseAssets.every((asset) => servicesWithoutResults.includes(asset.id))
  )
    return (
      <div className="dashboard-page">
        <Heading section="dashboard" />
        {picker}
        <div className="panel" role="status">
          <Empty
            title="Analisi non ancora caricata"
            text={
              baseAssets.length === 1
                ? "Non sono ancora disponibili risultati per questo servizio."
                : "Non sono ancora disponibili risultati per i servizi selezionati."
            }
          />
        </div>
      </div>
    );
  return (
    <div className="dashboard-page">
      <Heading
        section="dashboard"
        action={
          filtered.length > 0 && (
            <button
              className="button primary"
              disabled={exporting}
              aria-busy={exporting}
              onClick={async () => {
                setExportError(false);
                setExporting(true);
                try {
                  const { exportDashboard } =
                    await import("@/domain/dashboard-export");
                  const { bytes, name } = await exportDashboard(
                    selectedAssets,
                    filtered,
                    gaps,
                    window.location.origin,
                  );
                  const url = URL.createObjectURL(
                    new Blob([new Uint8Array(bytes).buffer], {
                      type: name.endsWith(".zip")
                        ? "application/zip"
                        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    }),
                  );
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = name;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                } catch (error) {
                  console.error(error);
                  setExportError(true);
                } finally {
                  setExporting(false);
                }
              }}
            >
              {exporting ? "Preparazione Excel…" : "Esporta Excel"}
            </button>
          )
        }
      />
      {exportError && (
        <p role="alert">
          Esportazione Excel non riuscita. Riprova o verifica la disponibilità
          dei modelli.
        </p>
      )}
      {picker}
      {kind === "service" && baseAssets.length > 0 && (
        <div className="dashboard-inclusion-action">
          <button
            className="button secondary"
            aria-haspopup="dialog"
            onClick={() => {
              setDraftProducts(false);
              setDraftFunctions(false);
              setDraftProductIds(productIds);
              setDraftFunctionIds(functionIds);
              setInclusionsOpen(true);
            }}
          >
            Aggiungi alla vista
            {(includeProducts || includeFunctions) &&
              ` (${(includeProducts ? linkedProducts.filter((asset) => productIds.includes(asset.id)).length : 0) + (includeFunctions ? functions.filter((asset) => functionIds.includes(asset.id)).length : 0)})`}
          </button>
        </div>
      )}
      {inclusionsOpen && (
        <Modal
          title="Includi nella dashboard"
          onClose={() => setInclusionsOpen(false)}
        >
          <div className="modal-body dashboard-inclusion-options">
            <div className="dashboard-journey-choice">
              <label>
                <input
                  type="checkbox"
                  checked={
                    linkedProducts.every((asset) =>
                      draftProductIds.includes(asset.id),
                    ) &&
                    functions.every((asset) =>
                      draftFunctionIds.includes(asset.id),
                    ) &&
                    linkedProducts.length + functions.length > 0
                  }
                  onChange={(event) => {
                    setDraftProductIds(
                      event.target.checked
                        ? linkedProducts.map((asset) => asset.id)
                        : [],
                    );
                    setDraftFunctionIds(
                      event.target.checked
                        ? functions.map((asset) => asset.id)
                        : [],
                    );
                  }}
                  aria-describedby="dashboard-journey-description"
                />
                <span>Includi l’intera user journey</span>
              </label>
              <p id="dashboard-journey-description">
                Seleziona tutti i prodotti collegati e le funzionalità
                trasversali. Puoi personalizzare gli elementi qui sotto.
              </p>
            </div>
            {[
              {
                key: "products",
                title: "Prodotti collegati",
                items: linkedProducts,
                active: draftProducts,
                toggle: () => {
                  setDraftProducts(!draftProducts);
                  setDraftFunctions(false);
                },
                ids: draftProductIds,
                setIds: setDraftProductIds,
              },
              {
                key: "functions",
                title: "Funzionalità trasversali",
                items: functions,
                active: draftFunctions,
                toggle: () => {
                  setDraftFunctions(!draftFunctions);
                  setDraftProducts(false);
                },
                ids: draftFunctionIds,
                setIds: setDraftFunctionIds,
              },
            ].map((group) => (
              <section key={group.key} className="dashboard-inclusion-group">
                <button
                  type="button"
                  className="dashboard-inclusion-option"
                  aria-pressed={group.items.some((asset) =>
                    group.ids.includes(asset.id),
                  )}
                  aria-expanded={group.active}
                  disabled={!group.items.length}
                  onClick={group.toggle}
                >
                  <Icon
                    name={group.key === "products" ? "products" : "components"}
                  />
                  <span className="inclusion-option-heading">
                    <strong>{group.title}</strong>
                    <span>
                      {
                        group.items.filter((asset) =>
                          group.ids.includes(asset.id),
                        ).length
                      }{" "}
                      {group.key === "products"
                        ? group.items.filter((asset) =>
                            group.ids.includes(asset.id),
                          ).length === 1
                          ? "prodotto selezionato"
                          : "prodotti selezionati"
                        : group.items.filter((asset) =>
                              group.ids.includes(asset.id),
                            ).length === 1
                          ? "funzionalità selezionata"
                          : "funzionalità selezionate"}
                    </span>
                  </span>
                </button>
                {group.active && (
                  <fieldset
                    className="dashboard-inclusion-checkboxes"
                    aria-label={group.title}
                    disabled={!group.active}
                  >
                    {group.items.map((asset) => (
                      <label key={asset.id}>
                        <input
                          type="checkbox"
                          checked={group.ids.includes(asset.id)}
                          onChange={(event) =>
                            group.setIds((ids) =>
                              event.target.checked
                                ? [...ids, asset.id]
                                : ids.filter((id) => id !== asset.id),
                            )
                          }
                        />
                        {asset.name}
                      </label>
                    ))}
                    {!group.items.length && <p>Nessun elemento collegato</p>}
                  </fieldset>
                )}
              </section>
            ))}
          </div>
          <div className="modal-footer">
            <button
              className="button"
              onClick={() => {
                setIncludeProducts(draftProductIds.length > 0);
                setIncludeFunctions(draftFunctionIds.length > 0);
                setProductIds(draftProductIds);
                setFunctionIds(draftFunctionIds);
                setInclusionsOpen(false);
              }}
            >
              Applica
            </button>
          </div>
        </Modal>
      )}
      {filtered.some((analysis) => analysis.demoScenario) && (
        <p className="demo-scenario">
          Questo riepilogo include esiti fittizi di esempio per mutui o
          investimenti. Gli assessment digitali restano condivisi.
        </p>
      )}
      {!scopeAssets.length && (
        <div className="panel">
          <Empty
            title="Nessun elemento disponibile"
            text="Non ci sono elementi da riepilogare per questa selezione."
          />
        </div>
      )}
      <DashboardOverview
        analysisCount={filtered.length}
        checks={filtered.flatMap((a) => a.checks)}
      />
      {kind === "service" && (
        <AssessmentOutcomeCharts
          assessments={filtered}
          assets={assets}
          readOnly
        />
      )}
      {kind === "service" &&
        selectedAsset === "all" &&
        scopeAssets.length > 0 && (
          <Panel
            title="Servizi"
            action={<span className="muted">{scopeAssets.length} servizi</span>}
          >
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Servizio</th>
                    <th>Avanzamento</th>
                    <th>Non conformità</th>
                    <th>Interventi aperti</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {scopeAssets.map((asset) => {
                    const related = filtered.filter((a) =>
                      analysisBelongsToAsset(a, asset.id),
                    );
                    const summary = summarizeChecks(
                      related.flatMap((a) => a.checks),
                    );
                    const openGaps = relevantGaps.filter((g) =>
                      related.some((a) => a.id === g.assessmentId),
                    );
                    return (
                      <tr key={asset.id}>
                        <td>
                          <strong className="table-title">{asset.name}</strong>
                          <span className="table-sub">
                            {related.length} analisi
                            {summary.completed === 0 ? " · Da compilare" : ""}
                          </span>
                        </td>
                        <td>
                          <Progress value={summary.coverage} />
                        </td>
                        <td>{summary.nonConformant}</td>
                        <td>{openGaps.length}</td>
                        <td>
                          <button
                            className="button small secondary"
                            onClick={() => setScopeAsset(asset.id)}
                            aria-label={`Mostra dashboard ${asset.name}`}
                          >
                            Dettaglio
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!scopeAssets.length && (
                <Empty
                  title="Nessun servizio"
                  text="Nessun servizio in questa selezione."
                />
              )}
            </div>
          </Panel>
        )}
      <Panel title="Analisi incluse nel riepilogo">
        <AssessmentTable
          items={filtered}
          readOnly
          hideStatus
          contextServices={kind === "service" ? baseAssets : undefined}
        />
      </Panel>
      <Panel
        title="Interventi da seguire"
        action={
          <TextLink href={dashboardInterventions}>
            Vedi tutti gli Interventi
          </TextLink>
        }
      >
        <div className="attention-list">
          {[...relevantGaps]
            .sort((a, b) => a.due.localeCompare(b.due))
            .slice(0, 3)
            .map((g) => (
              <div
                key={g.id}
                className="attention-item readonly-attention-item"
              >
                <span
                  className={`attention-icon ${isOverdue(g, demoDate) ? "red" : "purple"}`}
                >
                  <Icon
                    name={isOverdue(g, demoDate) ? "clock" : "gaps"}
                    size={18}
                  />
                </span>
                <div>
                  <strong>{g.title}</strong>
                  <span>{g.owner}</span>
                </div>
                <div className="attention-date">
                  {isOverdue(g, demoDate) ? (
                    <Badge>Scaduto</Badge>
                  ) : g.due ? (
                    <DateText date={g.due} />
                  ) : (
                    "Da definire"
                  )}
                </div>
              </div>
            ))}
          {!relevantGaps.length && (
            <Empty
              title="Nessun intervento aperto"
              text="Nessun intervento da seguire per questa selezione."
            />
          )}
        </div>
      </Panel>
    </div>
  );
}

function Projects({ onCreate }: { onCreate: () => void }) {
  const { assets, projects, assessments, gaps } = useStore();
  const [q, setQ] = useState("");
  const list = projects.filter((p) =>
    `${p.name} ${p.owner} ${p.id}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading
        section="projects"
        action={
          <button className="button primary" onClick={onCreate}>
            <Icon name="plus" size={17} />
            Nuovo progetto
          </button>
        }
      />
      <div className="list-toolbar">
        <Search
          value={q}
          onChange={setQ}
          placeholder="Cerca progetto o owner attività…"
        />
        <span className="muted">{list.length} progetti</span>
      </div>
      <div className="project-grid">
        {list.map((p) => {
          const a = assessments.filter((a) => a.projectId === p.id);
          const s = summarizeChecks(a.flatMap((a) => a.checks));
          const pg = gaps.filter(
            (g) =>
              a.some((x) => x.id === g.assessmentId) && g.status !== "Chiuso",
          );
          return (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="project-card"
            >
              <div className="project-card-top">
                <span className={`asset-icon ${p.color}`}>
                  <Icon name="projects" size={24} />
                </span>
                <Badge>{p.status}</Badge>
              </div>
              <span className="mono muted">{p.id}</span>
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <div className="project-numbers">
                <span>
                  <strong>
                    {assets.filter((x) => x.projectIds.includes(p.id)).length}
                  </strong>{" "}
                  oggetti
                </span>
                <span>
                  <strong>{a.length}</strong> analisi
                </span>
                <span>
                  <strong>{pg.length}</strong> Interventi aperti
                </span>
              </div>
              <div className="project-progress">
                <span>Copertura delle verifiche</span>
                <Progress value={s.coverage} />
              </div>
              <div className="project-card-footer">
                <Person name={p.owner} />
                <Icon name="arrow" size={18} />
              </div>
            </Link>
          );
        })}
      </div>
      {!list.length && <Empty />}
    </>
  );
}

function AssetList({
  section,
  onCreate,
  catalogId,
  areaId,
}: {
  section: "services" | "products" | "components";
  onCreate: () => void;
  catalogId?: string;
  areaId?: string;
}) {
  const { assets, assessments } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const kind =
    section === "services"
      ? "service"
      : section === "products"
        ? "product"
        : "component";
  const list = assetsForArea(assets, areaId).filter(
    (a) =>
      a.kind === kind &&
      `${a.name} ${a.owner}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      {areaId && (
        <Link className="back-link" href={`${analysisHome}?area=${areaId}`}>
          ← Torna indietro
        </Link>
      )}
      <Heading
        section={section}
        title={areaId ? areaName(areaId) : undefined}
        subtitle={
          areaId ? `${sectionNames[section]} · Intesa Sanpaolo` : undefined
        }
        action={
          <div className="heading-buttons">
            <CatalogButton key={catalogId || "catalog"} initialId={catalogId} />
            {section !== "components" && (
              <button className="button primary" onClick={onCreate}>
                {section === "services" ? "Nuovo servizio" : "Nuovo prodotto"}
              </button>
            )}
          </div>
        }
      />
      {section !== "components" && (
        <div className="area-navigation">
          <label>
            Ambito EAA
            <select
              aria-label="Seleziona ambito EAA"
              value={areaId || "all"}
              onChange={(e) => {
                router.push(
                  e.target.value === "all"
                    ? `/${section}`
                    : `/${section}?area=${e.target.value}`,
                );
              }}
            >
              <option value="all">Tutti gli ambiti EAA</option>
              {eaaAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </label>
          <Link
            className={`button ${section === "services" ? "primary" : "secondary"}`}
            href={`/services${areaId ? `?area=${areaId}` : ""}`}
          >
            Servizi
          </Link>
          <Link
            className={`button ${section === "products" ? "primary" : "secondary"}`}
            href={`/products${areaId ? `?area=${areaId}` : ""}`}
          >
            Prodotti
          </Link>
        </div>
      )}
      <div className="list-toolbar">
        <Search
          value={q}
          onChange={setQ}
          placeholder={`Cerca ${sectionNames[section].toLowerCase()}…`}
        />
        <span className="muted">
          {list.length}{" "}
          {section === "components" ? "funzionalità trasversali" : "elementi"}
        </span>
      </div>
      <div className="panel table-scroll">
        <table>
          <thead>
            <tr>
              <th>
                {section === "services"
                  ? "Nome servizio / offerta"
                  : kindLabel(kind)}
              </th>
              {section !== "components" && <th>Ambito EAA</th>}
              {section === "services" && <th>Prodotti collegati</th>}
              <th>Owner attività</th>
              <th>Analisi</th>
              <th>Avanzamento</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td>
                  <Link className="table-title" href={assetPath(a.id)}>
                    {a.name}
                  </Link>
                </td>
                {section !== "components" && (
                  <td>
                    {a.eaaAreaIds?.map((id) => (
                      <span className="table-sub" key={id}>
                        {areaName(id)}
                      </span>
                    )) || "Da definire"}
                  </td>
                )}
                {section === "services" && (
                  <td className="linked-products-cell">
                    {a.linkedProductIds?.length ? (
                      a.linkedProductIds.flatMap((productId) => {
                        const product = assets.find(
                          (item) =>
                            item.id === productId && item.kind === "product",
                        );
                        return product
                          ? [
                              <Link
                                key={product.id}
                                className="text-link block-link"
                                href={assetPath(product.id)}
                              >
                                {product.name}
                              </Link>,
                            ]
                          : [];
                      })
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                )}
                <td>
                  <Person name={a.owner} />
                </td>
                <td>
                  {
                    assessments.filter(
                      (x) => x.assetId === a.id && !x.sharedServiceIds,
                    ).length
                  }
                </td>
                <td>
                  <Progress
                    value={
                      summarizeChecks(
                        assessments
                          .filter(
                            (x) => x.assetId === a.id && !x.sharedServiceIds,
                          )
                          .flatMap((x) => x.checks),
                      ).coverage
                    }
                  />
                </td>
                <td>
                  <Link
                    className="button small secondary"
                    href={assetPath(a.id)}
                    aria-label={`Valuta ${a.name}`}
                  >
                    Valuta
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty />}
      </div>
    </>
  );
}

function SharedAssessments({
  analysisId,
  catalogId,
}: {
  analysisId?: string;
  catalogId?: string;
}) {
  const { assessments, assets } = useStore();
  const list = orderAnalyses(
    assessments.filter((a) => a.sharedServiceIds),
    assets,
  );
  const selected = list.find((a) => a.id === analysisId);
  return (
    <>
      {selected ? (
        <AssessmentDetail
          key={selected.id}
          id={selected.id}
          backHref="/channels"
          backLabel="Assessment"
        />
      ) : (
        <>
          <Heading
            section="channels"
            action={
              <CatalogButton
                key={catalogId || "catalog"}
                initialId={catalogId}
              />
            }
          />
          <div className="panel">
            <AssessmentTable items={list} />
          </div>
        </>
      )}
    </>
  );
}

function GapEditor({ gap, onClose }: { gap: Gap; onClose: () => void }) {
  const { saveGap, deleteGap } = useStore();
  const [status, setStatus] = useState(gap.status);
  const [owner, setOwner] = useState(
    gap.owner === "Da assegnare" ? "" : gap.owner,
  );
  const [action, setAction] = useState(
    gap.action === "Da definire" ? "" : gap.action,
  );
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  if (deleting)
    return (
      <Modal title={`Elimina ${gap.id}`} onClose={() => setDeleting(false)}>
        <div className="modal-body">
          <p>Vuoi eliminare questo Intervento dal registro?</p>
          <p className="session-hint">
            Potrai ripristinarlo con “Annulla eliminazione”. L’esito del
            criterio rimane invariato.
          </p>
        </div>
        <div className="modal-footer">
          <button
            className="button secondary"
            onClick={() => setDeleting(false)}
          >
            Annulla
          </button>
          <button
            className="button danger"
            onClick={() => {
              deleteGap(gap.id);
              onClose();
            }}
          >
            Conferma eliminazione
          </button>
        </div>
      </Modal>
    );
  return (
    <Modal title={`Modifica ${gap.id}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            saveGap(gap.id, {
              status,
              action: action.trim() || "Da definire",
              owner,
            });
            onClose();
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <div className="modal-body form-grid">
          <p>{gap.title}</p>
          <button
            type="button"
            className="button small secondary example-gap"
            onClick={() => {
              setStatus("In corso");
              setOwner("Team Canali digitali (esempio)");
              setAction(
                gap.title.includes("1.1.1")
                  ? "Aggiungere alternative testuali alle immagini informative e nomi accessibili ai controlli. Verificare il percorso con screen reader."
                  : gap.action === "Da definire"
                    ? "Analizzare il criterio non conforme, realizzare la correzione e documentare il retest."
                    : gap.action,
              );
            }}
          >
            Compila un esempio
          </button>
          <label>
            Stato
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as GapStatus)}
            >
              {[
                "Da avviare",
                "In corso",
                "In verifica",
                "Chiuso",
                "Sospeso",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Owner attività
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Nome e cognome"
            />
          </label>
          <label>
            Intervento proposto
            <textarea
              rows={5}
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="Descrivi l’intervento per risolvere la non conformità"
            />
          </label>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="button danger delete-gap"
            onClick={() => setDeleting(true)}
          >
            Elimina
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            Annulla
          </button>
          <button className="button primary">Salva Intervento</button>
        </div>
      </form>
    </Modal>
  );
}

function GapTable({ items }: { items: Gap[] }) {
  const { assessments } = useStore();
  const [editing, setEditing] = useState<Gap | null>(null);
  const [page, setPage] = useState(0);
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(items.length / 20) - 1),
  );
  return (
    <div
      className="table-scroll gap-register-scroll"
      tabIndex={0}
      role="region"
      aria-label="Registro interventi, tabella scorrevole"
    >
      <table className="gap-register-table">
        <thead>
          <tr>
            <th>Intervento / osservazione</th>
            <th>Intervento proposto</th>
            <th>Priorità</th>
            <th>Stato</th>
            <th>Owner attività</th>
            <th>Scadenza</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.slice(currentPage * 20, (currentPage + 1) * 20).map((g) => (
            <tr key={g.id}>
              <td>
                <Link className="table-title" href={`/gaps/${g.id}`}>
                  {g.title}
                </Link>
                <span className="table-sub">
                  {assessments.find((a) => a.id === g.assessmentId)?.name}
                </span>
                <span className="table-sub">
                  {g.id} · {g.checkIds.length}{" "}
                  {g.checkIds.length === 1
                    ? "verifica collegata"
                    : "verifiche collegate"}
                </span>
              </td>
              <td className="gap-action-cell" title={g.action}>
                {g.action.length > 95 ? g.action.slice(0, 95) + "…" : g.action}
              </td>
              <td>
                <Badge>{g.priority}</Badge>
              </td>
              <td>
                <Badge>{g.status}</Badge>
              </td>
              <td>
                <button
                  className="owner-edit"
                  onClick={() => setEditing(g)}
                  aria-label={`Assegna owner attività ${g.id}`}
                >
                  <Person name={g.owner} />
                </button>
              </td>
              <td>
                <span
                  className={isOverdue(g, demoDate) ? "overdue-text" : "subtle"}
                >
                  {g.due ? <DateText date={g.due} /> : "Da definire"}
                </span>
                {isOverdue(g, demoDate) && (
                  <span className="table-sub overdue-text">
                    Scaduto al 26 ott 2026
                  </span>
                )}
              </td>
              <td>
                <button
                  className="button small secondary"
                  aria-label={`Modifica ${g.id}`}
                  onClick={() => setEditing(g)}
                >
                  Modifica
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <Empty />}
      <div className="pagination">
        <span>
          {items.length
            ? `${currentPage * 20 + 1}–${Math.min((currentPage + 1) * 20, items.length)} di ${items.length}`
            : "Nessun risultato"}
        </span>
        <div>
          <button
            className="button small secondary"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            Precedenti
          </button>
          <button
            className="button small secondary"
            disabled={(currentPage + 1) * 20 >= items.length}
            onClick={() => setPage(currentPage + 1)}
          >
            Successivi
          </button>
        </div>
      </div>
      {editing && (
        <GapEditor
          key={editing.id}
          gap={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
function Gaps() {
  const { gaps, assessments, assets } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [scope, setScope] = useState("all");
  const list = gaps.filter(
    (g) =>
      `${g.title} ${g.id} ${g.owner}`.toLowerCase().includes(q.toLowerCase()) &&
      (status === "all" || g.status === status) &&
      (priority === "all" || g.priority === priority) &&
      matchesAnalysisScope(
        assessments.find((a) => a.id === g.assessmentId),
        assets,
        scope,
      ),
  );
  return (
    <>
      <Heading section="gaps" />
      <div className="small-metrics">
        {["Aperti", "In verifica", "Scaduti", "Chiusi"].map((s) => (
          <div key={s}>
            <span>{s}</span>
            <strong>
              {
                list.filter((g) =>
                  s === "Aperti"
                    ? g.status !== "Chiuso"
                    : s === "Scaduti"
                      ? isOverdue(g, demoDate)
                      : s === "Chiusi"
                        ? g.status === "Chiuso"
                        : g.status === s,
                ).length
              }
            </strong>
          </div>
        ))}
      </div>
      <div className="list-toolbar interventions-toolbar">
        <Search value={q} onChange={setQ} placeholder="Cerca intervento…" />
        <select
          aria-label="Filtra ambito Intervento"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          {[
            ["all", "Tutti gli ambiti"],
            ["service", "Servizio"],
            ["Web", "Web"],
            ["app", "App (iOS e Android)"],
            ["iOS", "App iOS"],
            ["Android", "App Android"],
            ["product", "Prodotto"],
            ["component", "Funzionalità trasversali"],
          ].map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtra stato Intervento"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Tutti gli stati</option>
          {["Da avviare", "In corso", "In verifica", "Chiuso", "Sospeso"].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
        <select
          aria-label="Filtra priorità Intervento"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="all">Tutte le priorità</option>
          {["Alta", "Media", "Bassa"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="panel">
        <GapTable items={list} />
      </div>
      <p className="session-hint">
        Gli Interventi vengono creati durante la valutazione dei criteri non
        conformi. La chiusura richiede un retest documentato.
      </p>
    </>
  );
}

function ProjectDetail({ id, onCreate }: { id: string; onCreate: () => void }) {
  const { assets, projects, assessments, gaps } = useStore();
  const p = projects.find((p) => p.id === id);
  if (!p) return <Missing section="projects" />;
  const related = assessments.filter((a) => a.projectId === id);
  const relatedAssets = assets.filter((a) => a.projectIds.includes(id));
  return (
    <>
      <Heading
        section="projects"
        title={p.name}
        subtitle={p.description}
        back="/projects"
        action={
          <button className="button primary" onClick={onCreate}>
            <Icon name="plus" size={17} />
            Nuova analisi
          </button>
        }
      />
      <div className="detail-meta">
        <Badge>{p.status}</Badge>
        <span className="mono">{p.id}</span>
        <Person name={p.owner} />
        <span>
          Obiettivo demo: <DateText date={p.date} />
        </span>
      </div>
      <div className="two-columns">
        <Panel title="Oggetti del progetto">
          <div className="related-list">
            {relatedAssets.map((a) => (
              <Link key={a.id} href={assetPath(a.id)}>
                <span className="asset-icon small purple">
                  <Icon
                    name={
                      a.kind === "service"
                        ? "services"
                        : a.kind === "product"
                          ? "products"
                          : "components"
                    }
                  />
                </span>
                <div>
                  <strong>{a.name}</strong>
                  <small>
                    {kindLabel(a.kind)} · {a.version}
                  </small>
                </div>
                <Icon name="arrow" size={17} />
              </Link>
            ))}
            {!relatedAssets.length && (
              <Empty
                title="Ambito da definire"
                text="Il nuovo progetto non contiene ancora oggetti associati."
              />
            )}
          </div>
        </Panel>
        <Panel title="Principi del progetto">
          <ul className="plain-list">
            <li>
              Revisioni di analisi storicizzate e pubblicazioni in sola lettura.
            </li>
            <li>Catalogo normativo comune con mapping ancora da validare.</li>
            <li>Interventi distinti dagli esiti tecnici e dalle esclusioni.</li>
            <li>Dati del progetto dimostrativi e temporanei.</li>
          </ul>
        </Panel>
      </div>
      <Panel title="Analisi del progetto">
        <AssessmentTable items={related} />
      </Panel>
      <Panel title="Interventi del progetto">
        <GapTable
          items={gaps.filter((g) =>
            related.some((a) => a.id === g.assessmentId),
          )}
        />
      </Panel>
    </>
  );
}

function AssetDetail({
  section,
  id,
  onCreate,
  analysisId,
  catalogId,
}: {
  section: "services" | "products" | "components";
  id: string;
  onCreate: () => void;
  analysisId?: string;
  catalogId?: string;
}) {
  const { assets, assessments, gaps } = useStore();
  const a = assets.find(
    (a) =>
      a.id === id &&
      a.kind ===
        (section === "services"
          ? "service"
          : section === "products"
            ? "product"
            : "component"),
  );
  const [sharedPanelOpen, setSharedPanelOpen] = useState(false);
  if (!a) return <Missing section={section} />;
  const own = orderAnalyses(
    assessments.filter((x) => x.assetId === id && !x.sharedServiceIds),
    assets,
  );
  const shared = sharedServiceAnalyses(a, assets, assessments);
  const relatedGroups = [
    { title: "Prodotti", items: shared.products },
    { title: "Funzionalità trasversali", items: shared.functions },
  ];
  const sharedItems = [
    ...shared.digital,
    ...shared.products,
    ...shared.functions,
  ];
  const selected =
    [...own, ...sharedItems].find((item) => item.id === analysisId) || own[0];
  const exportItems = selected
    ? [
        selected,
        ...(a.kind === "service" && own.some((item) => item.id === selected.id)
          ? shared.digital
          : []),
      ]
    : [];
  return (
    <div className="asset-evaluation-page">
      <Heading
        section={section}
        title={a.name}
        action={
          selected && (
            <div className="analysis-export-action">
              <button
                className="button primary"
                onClick={() => {
                  const bytes = exportAnalysisRecap(
                    exportItems,
                    gaps,
                    window.location.origin,
                  );
                  const url = URL.createObjectURL(
                    new Blob([new Uint8Array(bytes).buffer], {
                      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    }),
                  );
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `${a.id}-recap-analisi.xlsx`;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                Esporta Excel
              </button>
            </div>
          )
        }
        back={`${analysisHome}${a.eaaAreaIds?.length === 1 ? `?area=${a.eaaAreaIds[0]}` : ""}`}
        subtitle={
          a.kind === "component"
            ? "Allegato 1, Sezione IV, d) — Servizi bancari per i consumatori"
            : undefined
        }
      />
      <CatalogButton
        key={catalogId || "catalog"}
        initialId={catalogId}
        hideTrigger
      />
      {selected?.demoScenario && (
        <p className="demo-scenario" role="note">
          Scenario dimostrativo: esiti e interventi fittizi, senza valore di
          verifica sul servizio reale.
        </p>
      )}
      {a.kind === "service" &&
        shared.products.length + shared.functions.length > 0 && (
          <div className="shared-analysis-launcher">
            <button
              className="text-link"
              onClick={() => setSharedPanelOpen(true)}
            >
              Prodotti e funzionalità collegati <Icon name="arrow" size={15} />
            </button>
          </div>
        )}
      {sharedPanelOpen && (
        <Modal
          title="Prodotti e funzionalità collegati"
          drawer
          onClose={() => setSharedPanelOpen(false)}
        >
          <nav
            className="modal-body shared-analysis-list"
            aria-label="Assessment collegati al servizio"
          >
            <p className="session-hint">
              Analisi uniche degli elementi collegati al servizio. I risultati
              sono gli stessi da ogni servizio collegato.
            </p>
            <Link
              href={`/services/${id}`}
              onClick={() => setSharedPanelOpen(false)}
              aria-current={
                selected?.assetId === id && !selected.sharedServiceIds
                  ? "page"
                  : undefined
              }
            >
              Valutazione del servizio <Icon name="arrow" size={16} />
            </Link>
            {relatedGroups
              .filter((group) => group.items.length)
              .map((group) => (
                <section key={group.title} aria-label={group.title}>
                  <h3>{group.title}</h3>
                  {group.items.map((item) => (
                    <Link
                      key={item.id}
                      href={analysisHref(item, assets)}
                      onClick={() => setSharedPanelOpen(false)}
                      aria-current={
                        selected?.id === item.id ? "page" : undefined
                      }
                    >
                      <span>{item.name}</span>
                      <Icon name="arrow" size={16} />
                    </Link>
                  ))}
                </section>
              ))}
          </nav>
        </Modal>
      )}
      {own.length > 1 && (
        <details className="service-digital-assessments">
          <summary>Altre analisi</summary>
          <nav aria-label="Analisi disponibili">
            {own.map((item) => (
              <Link
                key={item.id}
                href={`/${section}/${id}?analysis=${item.id}`}
                aria-current={selected?.id === item.id ? "page" : undefined}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </details>
      )}
      {selected ? (
        <AssessmentDetail
          key={selected.id}
          id={selected.id}
          embedded
          digitalAssessments={
            a.kind === "service" && shared.digital.length ? (
              <DigitalAssessmentAccordions items={shared.digital} />
            ) : undefined
          }
          selectionControl={
            selected.sharedServiceIds || selected.assetId !== id ? (
              <h2>{selected.name}</h2>
            ) : undefined
          }
        />
      ) : (
        <Panel title="Nessuna analisi">
          <div className="reference-body">
            <button className="button primary" onClick={onCreate}>
              Crea analisi
            </button>
          </div>
        </Panel>
      )}
    </div>
  );
}

function GapDetail({ id }: { id: string }) {
  const { assets, gaps, assessments, saveGap } = useStore();
  const g = gaps.find((g) => g.id === id);
  const [status, setStatus] = useState<GapStatus | "">("");
  const [action, setAction] = useState(g?.action || "");
  const [owner, setOwner] = useState(
    g?.owner === "Da assegnare" ? "" : g?.owner || "",
  );
  const [error, setError] = useState("");
  if (!g) return <Missing section="gaps" />;
  const a = assessments.find((a) => a.id === g.assessmentId);
  return (
    <>
      <Heading
        section="gaps"
        title={g.title}
        subtitle={a?.name || g.id}
        back="/gaps"
      />
      <div className="detail-meta">
        <Badge>{g.status}</Badge>
        <Badge>{g.priority}</Badge>
        <Person name={g.owner} />
        <span className={isOverdue(g, demoDate) ? "overdue-text" : ""}>
          Scadenza: {g.due ? <DateText date={g.due} /> : "Da definire"}
        </span>
      </div>
      <div className="two-columns detail-columns">
        <div>
          <Panel title="Descrizione e intervento">
            <p className="card-description">{g.description}</p>
            <h3 className="subheading">Intervento previsto</h3>
            <p className="card-description">{g.action}</p>
            <div className="chip-row">
              {g.assetIds.map((id) => (
                <Link key={id} className="chip linked" href={assetPath(id)}>
                  <Icon name="link" size={14} />
                  {assets.find((a) => a.id === id)?.name}
                </Link>
              ))}
            </div>
          </Panel>
          <Panel title="Osservazioni e criteri collegati">
            <div className="related-list">
              {g.checkIds.map((id) => {
                const c = a?.checks.find((c) => c.id === id);
                return (
                  c && (
                    <Link
                      key={id}
                      href={a ? analysisHref(a, assets) : "/services"}
                    >
                      <Icon name="assessments" />
                      <div>
                        <strong>
                          {criterion(c.criterionId)?.family}{" "}
                          {criterion(c.criterionId)?.code} · {c.channel}
                        </strong>
                        <small>{c.note}</small>
                        <small>{c.evidence || "Evidenza non registrata"}</small>
                      </div>
                      <Icon name="arrow" size={16} />
                    </Link>
                  )
                );
              })}
            </div>
          </Panel>
        </div>
        <div>
          <Panel title="Aggiorna avanzamento">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  saveGap(id, {
                    status: status || g.status,
                    action: action.trim() || "Da definire",
                    owner,
                  });
                  setError("");
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
              className="form-grid"
            >
              <label>
                Stato dell’intervento
                <select
                  value={status || g.status}
                  onChange={(e) => setStatus(e.target.value as GapStatus)}
                >
                  {[
                    "Da avviare",
                    "In corso",
                    "In verifica",
                    "Chiuso",
                    "Sospeso",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Owner attività
                <input
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="Nome e cognome"
                />
              </label>
              <label>
                Intervento proposto
                <textarea
                  rows={5}
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                />
              </label>
              <button className="button primary" type="submit">
                Salva Intervento
              </button>
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <p className="muted">
                Per chiudere, registra sul criterio un esito Conforme con note e
                un’evidenza di retest.
              </p>
            </form>
          </Panel>
          <Panel title="Cronologia degli interventi">
            <div className="timeline compact">
              {g.events.map((event, i) => (
                <div className="timeline-entry" key={i}>
                  <span className="timeline-point" />
                  <small>
                    <DateText date={event.date} />
                  </small>
                  <p>{event.label}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

function CriterionDetail({ id }: { id: string }) {
  const c = criterion(id);
  const { assessments } = useStore();
  if (!c) return <Missing section="catalog" />;
  const related = assessments.filter((a) =>
    a.checks.some((x) => x.criterionId === id),
  );
  return (
    <>
      <Heading
        section="catalog"
        title={`${c.family} ${c.code}`}
        subtitle={c.title}
        back="/catalog?tab=criteria"
      />
      <Panel title="Descrizione del criterio">
        <div className="reference-body">
          <CriterionDescription id={id} />
        </div>
      </Panel>
      <CriterionReferences id={id} />
      <details className="disclosure">
        <summary>Provenienza e note normative</summary>
        <div className="disclosure-body">
          <p>
            Edizione non dichiarata: da validare. Il raggruppamento per codice
            non certifica equivalenze tra edizioni.
          </p>
          <p>
            {catalog.componentCriterionIds.includes(c.id)
              ? "Codice presente anche nella checklist comune alle quattro categorie delle funzionalità trasversali."
              : "Codice rilevato nei fogli del servizio, del prodotto o nelle matrici ZB."}
          </p>
          <details>
            <summary>{c.sources.length} occorrenze nelle fonti</summary>
            <div className="source-records">
              {c.sources.map((source, index) => (
                <div key={index}>
                  <strong>
                    {source.file} · {source.sheet}!{source.cell}
                  </strong>
                  <p>{source.label}</p>
                </div>
              ))}
            </div>
          </details>
        </div>
      </details>
      <details className="disclosure">
        <summary>Analisi dimostrative collegate ({related.length})</summary>
        <AssessmentTable items={related} />
      </details>
    </>
  );
}

function Missing({ section }: { section: Section }) {
  return (
    <>
      <Heading
        section={section}
        title="Elemento non disponibile"
        back={`/${section}`}
      />
      <Empty
        title="Il record non è presente nella sessione"
        text="Se era stato creato nella demo, una ricarica può aver ripristinato i dati iniziali."
      />
      <TextLink href={`/${section}`}>Torna all’elenco</TextLink>
    </>
  );
}

export function CreateDialog({
  type,
  onClose,
  defaultAssetId,
  defaultProjectId,
  defaultKind = "service",
  defaultAreaId,
}: {
  type: "project" | "assessment";
  onClose: () => void;
  defaultAssetId?: string;
  defaultProjectId?: string;
  defaultKind?: "service" | "product";
  defaultAreaId?: string;
}) {
  const store = useStore();
  const assets = store.assets;
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState("");
  const [assetId, setAssetId] = useState(defaultAssetId || assets[0].id);
  const asset = assets.find((a) => a.id === assetId)!;
  const [projectId, setProjectId] = useState(
    defaultProjectId && asset.projectIds.includes(defaultProjectId)
      ? defaultProjectId
      : asset.projectIds[0],
  );
  const [error, setError] = useState("");
  const [assessmentChannel, setAssessmentChannel] = useState("Servizio");
  const [newKind, setNewKind] = useState<"service" | "product">(defaultKind);
  const [newAreaId, setNewAreaId] = useState(
    defaultAreaId || "payment-accounts",
  );
  const [newChannels] = useState<string[]>([]);
  const newProjectId = defaultProjectId || store.projects[0]?.id || "";
  const newElement = type === "assessment" && !defaultAssetId;
  function submit(e: FormEvent) {
    e.preventDefault();
    try {
      if (!name.trim()) throw new Error("Inserisci un nome.");
      let destination: string;
      if (type === "project") {
        const id = store.addProject({
          name: name.trim(),
          description: description.trim(),
          owner: owner.trim() || "Da assegnare",
        });
        destination = `/projects/${id}`;
      } else if (newElement) {
        const created = store.addAssetAndAnalyses({
          name: name.trim(),
          kind: newKind,
          projectId: newProjectId,
          owner,
          channels: newChannels,
          eaaAreaId: newAreaId,
        });
        destination = analysisHref(created.assessment, [
          ...assets,
          created.asset,
        ]);
      } else {
        const channel =
          asset.kind === "service"
            ? assessmentChannel
            : asset.kind === "component"
              ? "Componente"
              : "Prodotto";
        const id = store.addAssessment({
          name: name.trim(),
          assetId,
          projectId,
          channel,
        });
        destination = analysisHref(
          { id, assetId, channels: [channel] },
          assets,
        );
      }
      onClose();
      router.push(destination);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <Modal
      title={type === "project" ? "Nuovo progetto" : "Nuova analisi"}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid">
          {newElement && (
            <label>
              Ambito EAA
              <select
                value={newAreaId}
                onChange={(e) => setNewAreaId(e.target.value)}
              >
                {eaaAreas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {newElement && (
            <label>
              Tipo di elemento
              <select
                value={newKind}
                onChange={(e) =>
                  setNewKind(e.target.value as "service" | "product")
                }
              >
                <option value="service">Nuovo servizio</option>
                <option value="product">Nuovo prodotto</option>
              </select>
            </label>
          )}
          <label>
            Nome{" "}
            {type === "project"
              ? "del progetto"
              : newElement
                ? newKind === "service"
                  ? "del nuovo servizio"
                  : "del nuovo prodotto"
                : "dell’analisi"}
            <input
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                type === "project"
                  ? "Es. Accessibilità canali retail"
                  : "Es. Verifica del percorso di accesso"
              }
            />
          </label>
          {type === "project" ? (
            <>
              <label>
                Descrizione
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </label>
              <label>
                Owner attività
                <input
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="Nome e cognome"
                />
              </label>
            </>
          ) : newElement ? (
            <>
              <label>
                Owner attività
                <input
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="Da assegnare"
                />
              </label>
              {newKind === "service" && (
                <p className="session-hint">
                  Web, App iOS e App Android sono assessment condivisi tra i
                  servizi e vengono collegati automaticamente.
                </p>
              )}
              <p className="session-hint">
                Viene creata una checklist vuota dal modello{" "}
                {newKind === "service" ? "del servizio" : "del prodotto"}.
                Applicabilità ed esiti vanno compilati; i risultati esistenti
                non vengono copiati.
              </p>
            </>
          ) : (
            <>
              <label>
                Oggetto da valutare
                <select
                  value={assetId}
                  onChange={(e) => {
                    const next = assets.find((a) => a.id === e.target.value)!;
                    setAssetId(next.id);
                    setProjectId(next.projectIds[0]);
                  }}
                >
                  {assets.map((a) => (
                    <option value={a.id} key={a.id}>
                      {kindLabel(a.kind)} · {a.name} · {a.version}
                    </option>
                  ))}
                </select>
              </label>
              {asset.kind === "service" && (
                <label>
                  Tipo di analisi
                  <select
                    value={assessmentChannel}
                    onChange={(e) => setAssessmentChannel(e.target.value)}
                  >
                    <option>Servizio</option>
                    <option>Web</option>
                    <option value="iOS">App iOS</option>
                    <option value="Android">App Android</option>
                  </select>
                </label>
              )}

              <Info>
                La checklist viene predisposta dal modello comune. Gli esiti
                sono indipendenti dalle altre analisi.
              </Info>
            </>
          )}
          <p className="muted">
            Solo sessione dimostrativa: ricaricando la pagina i nuovi record
            vengono rimossi.
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <button className="button secondary" type="button" onClick={onClose}>
            Annulla
          </button>
          <button className="button primary" type="submit">
            {type === "project" ? "Crea progetto" : "Crea bozza"}
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function WorkspacePage({
  section,
  id,
  initialCatalogTab,
  initialCatalogId,
  initialAnalysisId,
  initialAreaId,
}: {
  section: Section;
  id?: string;
  initialCatalogTab?: string;
  initialCatalogId?: string;
  initialAnalysisId?: string;
  initialAreaId?: string;
}) {
  const areaId = validArea(initialAreaId);
  const [create, setCreate] = useState<"project" | "assessment" | null>(null);
  const { assets } = useStore();
  const onCreate = () => setCreate("assessment");
  let content: ReactNode;
  if (id) {
    if (section === "projects")
      content = <ProjectDetail id={id} onCreate={onCreate} />;
    else if (
      section === "services" ||
      section === "products" ||
      section === "components"
    )
      content = (
        <AssetDetail
          key={`${id}-${initialAnalysisId || "default"}`}
          section={section}
          id={id}
          onCreate={onCreate}
          analysisId={initialAnalysisId}
          catalogId={initialCatalogId}
        />
      );
    else if (section === "channels")
      content = (
        <SharedAssessments
          analysisId={initialAnalysisId}
          catalogId={initialCatalogId}
        />
      );
    else if (section === "assessments")
      content = <AssessmentDetail key={id} id={id} />;
    else if (section === "gaps") content = <GapDetail key={id} id={id} />;
    else if (section === "catalog")
      content = id.startsWith("ref-") ? (
        <ReferenceDetail id={id} />
      ) : (
        <CriterionDetail id={id} />
      );
    else content = <Missing section={section} />;
  } else if (section === "dashboard") content = <Dashboard />;
  else if (section === "projects")
    content = <Projects onCreate={() => setCreate("project")} />;
  else if (
    section === "services" ||
    section === "products" ||
    section === "components"
  )
    content = (
      <AssetList
        key={`${section}-${areaId || "all"}-${initialCatalogId || "list"}`}
        areaId={areaId}
        section={section}
        onCreate={onCreate}
        catalogId={initialCatalogId}
      />
    );
  else if (section === "channels")
    content = (
      <SharedAssessments
        analysisId={initialAnalysisId}
        catalogId={initialCatalogId}
      />
    );
  else if (section === "assessments")
    content = (
      <AssetList
        section="services"
        onCreate={onCreate}
        catalogId={initialCatalogId}
      />
    );
  else if (section === "gaps") content = <Gaps />;
  else content = <CatalogView initialTab={initialCatalogTab} />;
  return (
    <div className="page-content">
      {content}
      {create && (
        <CreateDialog
          type={create}
          onClose={() => setCreate(null)}
          defaultAssetId={assets.some((a) => a.id === id) ? id : undefined}
          defaultProjectId={section === "projects" ? id : undefined}
          defaultKind={section === "products" ? "product" : "service"}
          defaultAreaId={areaId}
        />
      )}
    </div>
  );
}
