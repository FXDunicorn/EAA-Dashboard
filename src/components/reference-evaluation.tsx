"use client";
import { useState } from "react";
import Link from "next/link";
import {
  groupTechnicalChecks,
  isProductReferral,
  technicalChapter,
  filterTechnicalChecks,
} from "@/domain/evaluation-groups";
import catalog from "@/data/catalog.json";
import { groupAnalysisReferences } from "@/domain/catalog";
import { fpcSource, getFpcCriterion, isFpcReference } from "@/domain/fpc";
import type {
  Assessment,
  Check,
  ReferenceDecision,
  Applicability,
} from "@/domain/model";
import { useStore } from "./store";
import { countEvidence } from "@/domain/model";
import { Badge, Empty, Modal } from "./ui";
const criterion = (id: string) => catalog.criteria.find((c) => c.id === id);
export function ReferenceEvaluation({
  assessment,
  checks,
  references,
  readOnly,
  onEdit,
  onOpenDigital,
  initiallyOpen = false,
}: {
  assessment: Assessment;
  checks: Check[];
  references: ReferenceDecision[];
  readOnly: boolean;
  onEdit: (check: Check, queue: Check[]) => void;
  onOpenDigital?: () => void;
  initiallyOpen?: boolean;
}) {
  const { saveReferences, saveLinkedProducts, assets, assessments } =
    useStore();
  const [productSelection, setProductSelection] = useState<string[] | null>(
    null,
  );
  const [productError, setProductError] = useState("");
  const asset = assets.find((a) => a.id === assessment.assetId);
  const availableProducts = assets.filter(
    (a) =>
      a.kind === "product" &&
      a.legalEntityId === asset?.legalEntityId &&
      assessments.some((analysis) => analysis.assetId === a.id),
  );
  const linkedProducts = assets.filter(
    (a) =>
      a.kind === "product" &&
      a.legalEntityId === asset?.legalEntityId &&
      asset?.linkedProductIds?.includes(a.id),
  );
  const transversalFunctions = assets.filter(
    (a) => a.kind === "component" && a.legalEntityId === asset?.legalEntityId,
  );
  const groups = groupAnalysisReferences(references, checks);
  const digital = ["Web", "iOS", "Android"].includes(assessment.channels[0]);
  const hasTechnicalFilter =
    !digital &&
    checks.some((c) => ["9", "10", "11"].includes(technicalChapter(c) || ""));
  const [chapterFilter, setChapterFilter] = useState("all");
  const filteredGroups = groups
    .map((group) => ({
      ...group,
      checks: filterTechnicalChecks(group.checks, chapterFilter),
    }))
    .filter(
      (group) =>
        chapterFilter === "all" ||
        group.checks.some((check) => check.applicability !== "No"),
    );
  const [open, setOpen] = useState<string | null>(
    initiallyOpen ? groups[0]?.key || null : null,
  );
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState("all");
  const incompleteOnly = outcome === "incomplete";
  const [refFilter, setRefFilter] = useState("all");
  const scopedGroups = filteredGroups.filter((g) =>
    g.decisions.some((d) => d.applicability !== "No"),
  );
  const selectedRef = scopedGroups.some((g) => g.key === refFilter)
    ? refFilter
    : "all";
  const [sort, setSort] = useState("source");
  const [pages, setPages] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [field, direction] = sort.split(":");
  const matches = (c: Check) =>
    outcome === "all" ||
    (incompleteOnly
      ? !c.outcome
      : (c.applicability === "No"
          ? "Escluso dalla valutazione"
          : c.outcome || "Da valutare") === outcome);
  const list = filteredGroups.filter(
    (g) =>
      (!incompleteOnly ||
        g.decisions.some((d) => d.applicability === "Da definire") ||
        g.checks.some((c) => c.applicability !== "No" && !c.outcome)) &&
      (selectedRef === "all" || g.key === selectedRef) &&
      `${g.reference.code} ${g.reference.description} ${g.checks.map((c) => `${criterion(c.criterionId)?.code} ${criterion(c.criterionId)?.title}`).join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (outcome === "all" ||
        incompleteOnly ||
        g.checks.some((c) => c.applicability !== "No" && matches(c))),
  );
  if (field === "reference")
    list.sort(
      (a, b) =>
        a.reference.code.localeCompare(b.reference.code, "it", {
          numeric: true,
        }) * (direction === "desc" ? -1 : 1),
    );
  function toggleSort(id: string) {
    setSort(`${id}:${field === id && direction === "asc" ? "desc" : "asc"}`);
    setPages({});
  }
  function setApplicability(ids: string[], app: Applicability, key: string) {
    try {
      saveReferences(assessment.id, ids, app);
      setOpen(key);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <div className="evaluation-filter-bar">
        <input
          className="assessment-search"
          placeholder="Cerca riferimento o criterio…"
          aria-label="Cerca riferimento o criterio"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPages({});
          }}
        />

        <select
          aria-label="Mostra criteri"
          value={outcome}
          onChange={(e) => {
            setOutcome(e.target.value);
            setPages({});
          }}
        >
          <option value="all">Tutti i criteri</option>
          <option value="incomplete">Da completare</option>
          {["Conforme", "Non conforme", "Non applicabile"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        {hasTechnicalFilter && (
          <select
            aria-label="Filtra per tipologia tecnica"
            value={chapterFilter}
            onChange={(event) => {
              setChapterFilter(event.target.value);
              setRefFilter("all");
              setPages({});
            }}
          >
            <option value="all">Tutte le tipologie</option>
            {[
              ["9", "Web · cap. 9"],
              ["10", "Documenti non Web · cap. 10"],
              ["11", "Software non Web · cap. 11"],
            ]
              .filter(([chapter]) =>
                checks.some((check) => technicalChapter(check) === chapter),
              )
              .map(([chapter, label]) => (
                <option key={chapter} value={chapter}>
                  {label}
                </option>
              ))}
          </select>
        )}
        <details className="evaluation-extra-filters">
          <summary>
            Altri filtri
            {selectedRef !== "all" || sort !== "source" ? " · attivi" : ""}
          </summary>
          <div className="list-toolbar">
            <select
              aria-label="Filtra riferimento"
              value={selectedRef}
              onChange={(e) => {
                setRefFilter(e.target.value);
                setPages({});
              }}
            >
              <option value="all">Tutti i riferimenti in perimetro</option>
              {scopedGroups.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.reference.code}
                </option>
              ))}
            </select>{" "}
            <select
              aria-label="Ordina criteri"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPages({});
              }}
            >
              <option value="source">Ordine iniziale</option>
              {[
                ["criterion", "Criterio"],
                ["reference", "Riferimento normativo"],
                ["outcome", "Esito"],
                ["evidence", "Evidenze"],
              ].flatMap(([id, label]) => [
                <option key={id + ":asc"} value={id + ":asc"}>
                  {label} ↑
                </option>,
                <option key={id + ":desc"} value={id + ":desc"}>
                  {label} ↓
                </option>,
              ])}
            </select>
          </div>
        </details>
        {(query ||
          outcome !== "all" ||
          chapterFilter !== "all" ||
          selectedRef !== "all" ||
          sort !== "source") && (
          <button
            className="text-link evaluation-reset"
            onClick={() => {
              setQuery("");
              setOutcome("all");
              setChapterFilter("all");
              setRefFilter("all");
              setSort("source");
              setPages({});
            }}
          >
            Azzera
          </button>
        )}
      </div>
      {chapterFilter !== "all" && (
        <p className="session-hint" role="status">
          Filtro di visualizzazione attivo. Applicabilità, valutazioni salvate e
          totali dell’analisi restano invariati.
        </p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {list.map((g) => {
        const states = g.decisions.map((d) => d.applicability);
        const app: Applicability = states.every((s) => s === "Sì")
          ? "Sì"
          : states.every((s) => s === "No")
            ? "No"
            : "Da definire";
        const refMatch = `${g.reference.code} ${g.reference.description}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const items = g.checks.filter(
          (c) =>
            c.applicability !== "No" &&
            (!incompleteOnly || !c.outcome) &&
            matches(c) &&
            (refMatch ||
              `${criterion(c.criterionId)?.code} ${criterion(c.criterionId)?.title}`
                .toLowerCase()
                .includes(query.toLowerCase())),
        );
        if (field && field !== "source" && field !== "reference")
          items.sort((a, b) => {
            const value = (c: Check) =>
              field === "criterion"
                ? `${criterion(c.criterionId)?.family} ${criterion(c.criterionId)?.code}`
                : c.applicability === "No"
                  ? "Escluso dalla valutazione"
                  : c.outcome || "Da valutare";
            return (
              (field === "evidence"
                ? countEvidence(a) - countEvidence(b)
                : value(a).localeCompare(value(b), "it", { numeric: true })) *
              (direction === "desc" ? -1 : 1)
            );
          });
        const referral =
          asset?.kind === "service" &&
          assessment.channels[0] === "Servizio" &&
          isProductReferral(g.reference.code);
        const digitalReferral =
          Boolean(onOpenDigital) &&
          assessment.channels[0] === "Servizio" &&
          /Sezione III,?\s*c\)/i.test(g.reference.code);
        const functionReferral =
          asset?.kind === "service" &&
          assessment.channels[0] === "Servizio" &&
          /Sezione\s*IV,?\s*d\)\s*i\)/i.test(g.reference.code) &&
          g.checks.length === 0;
        const complete = g.checks.filter(
          (c) => c.applicability !== "No" && c.outcome,
        ).length;
        const heading = (id: string, label: string) => (
          <th
            aria-sort={
              field === id
                ? direction === "asc"
                  ? "ascending"
                  : "descending"
                : "none"
            }
          >
            <button className="sort-heading" onClick={() => toggleSort(id)}>
              {label}
              <span aria-hidden="true">
                {field === id ? (direction === "asc" ? "↑" : "↓") : "↕"}
              </span>
            </button>
          </th>
        );
        return (
          <details
            key={g.key}
            className="evaluation-accordion"
            open={open === g.key}
          >
            <summary
              data-tour="reference-heading"
              onClick={(e) => {
                e.preventDefault();
                setOpen(open === g.key ? null : g.key);
              }}
            >
              <strong>
                {g.reference.code}
                {functionReferral && (
                  <span className="reference-digital-tag">
                    Funzionalità trasversali
                  </span>
                )}
                {isFpcReference(g.reference.id) && (
                  <span className="fpc-criterion-title">
                    {g.checks[0]
                      ? getFpcCriterion(g.checks[0].criterionId)?.title
                      : "Condizioni di utilizzo degli FPC"}
                  </span>
                )}
                {assessment.channels[0] === "Servizio" &&
                  /Sezione III,?\s*c\)/i.test(g.reference.code) && (
                    <span className="reference-digital-tag">
                      Assessment digitali
                    </span>
                  )}
              </strong>
              <span>
                {app === "Sì"
                  ? referral
                    ? "Prodotti collegati"
                    : digitalReferral
                      ? "Assessment digitali"
                      : functionReferral
                        ? "Funzionalità trasversali"
                        : `Completati ${complete}/${g.checks.filter((c) => c.applicability !== "No").length}`
                  : app === "No"
                    ? "Non applicabile"
                    : "Da definire"}
              </span>
            </summary>
            <div className="evaluation-body">
              {g.reference.description && (
                <p className="evaluation-reference-description">
                  {isFpcReference(g.reference.id)
                    ? (g.checks[0]
                        ? getFpcCriterion(g.checks[0].criterionId)?.description
                        : fpcSource.introduction) || g.reference.description
                    : g.reference.description}
                </p>
              )}
              <fieldset
                data-tour="applicability"
                className="applicability-choice"
                disabled={readOnly}
              >
                <legend>Il requisito normativo è applicabile?</legend>
                {(["Sì", "No"] as const).map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={`app-${g.key}`}
                      value={value}
                      checked={app === value}
                      onChange={() =>
                        setApplicability(
                          g.decisions.map((d) => d.referenceId),
                          value,
                          g.key,
                        )
                      }
                    />
                    {value}
                  </label>
                ))}
              </fieldset>
              {referral ? (
                app === "Sì" ? (
                  <section
                    className="reference-product-referral"
                    aria-label="Prodotti collegati"
                  >
                    <header className="product-referral-heading">
                      <h3>Prodotti collegati</h3>
                      {!readOnly && (
                        <button
                          type="button"
                          className="button secondary small"
                          onClick={() => {
                            setProductError("");
                            setProductSelection([
                              ...(asset?.linkedProductIds || []),
                            ]);
                          }}
                        >
                          + Aggiungi prodotto
                        </button>
                      )}
                    </header>
                    <p>
                      Collega le analisi dei prodotti utilizzati per questo
                      servizio.
                    </p>
                    {linkedProducts.length ? (
                      <ul>
                        {linkedProducts.map((product) => (
                          <li key={product.id}>
                            <strong>{product.name}</strong>
                            <Link
                              href={`/products/${product.id}`}
                              aria-label={`Apri analisi di ${product.name}`}
                            >
                              Apri analisi <span aria-hidden="true">→</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>Nessun prodotto collegato al servizio.</p>
                    )}
                  </section>
                ) : (
                  <p className="session-hint">
                    {app === "No"
                      ? "Il requisito non è applicabile."
                      : "Seleziona l’applicabilità per consultare i prodotti collegati."}
                  </p>
                )
              ) : digitalReferral ? (
                <section
                  className="reference-digital-referral"
                  aria-label="Rimando agli assessment digitali"
                >
                  <p>
                    Valuta i criteri di questo riferimento negli assessment Web,
                    App iOS e App Android. Completa sia il Servizio sia gli
                    assessment digitali: i criteri digitali si compilano
                    soltanto nel tab dedicato.
                  </p>
                  <button
                    type="button"
                    className="button secondary small"
                    onClick={onOpenDigital}
                  >
                    Vai agli assessment digitali{" "}
                    <span aria-hidden="true">→</span>
                  </button>
                </section>
              ) : functionReferral && app !== "No" ? (
                <section
                  className="reference-digital-referral"
                  aria-label="Funzionalità trasversali collegate"
                >
                  <h3>Funzionalità trasversali</h3>
                  <p>
                    Consulta e valuta i criteri nelle analisi delle funzionalità
                    trasversali. Completa sia l’applicabilità di questo
                    requisito nel servizio sia le analisi delle funzionalità.
                  </p>
                  <ul className="linked-product-list">
                    {transversalFunctions.map((item) => (
                      <li key={item.id}>
                        <Link
                          className="text-link"
                          href={`/components/${item.id}`}
                        >
                          Apri analisi: {item.name}{" "}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {!transversalFunctions.length && (
                    <p>
                      Nessuna funzionalità trasversale disponibile per questa
                      società.
                    </p>
                  )}
                </section>
              ) : app === "No" ? (
                <p className="session-hint">
                  I criteri di questo riferimento sono esclusi dal perimetro.
                </p>
              ) : (
                <>
                  <div className="criterion-group-heading">
                    <h3>Valuta i criteri associati</h3>
                    <span>
                      Completati {complete}/
                      {g.checks.filter((c) => c.applicability !== "No").length}
                    </span>
                  </div>
                  {app === "Da definire" && !readOnly && (
                    <p className="session-hint">
                      Seleziona l’applicabilità per valutare questi criteri.
                    </p>
                  )}
                  {items.length ? (
                    <div className="technical-evaluation-groups">
                      {groupTechnicalChecks(items).map((subgroup) => {
                        const items = subgroup.checks;
                        const pageKey = `${g.key}:${subgroup.key}`;
                        const page = Math.min(
                          pages[pageKey] || 0,
                          Math.max(0, Math.ceil(items.length / 15) - 1),
                        );
                        const all = groupTechnicalChecks(g.checks).find(
                          (group) => group.key === subgroup.key,
                        )!.checks;
                        return (
                          <section
                            className="technical-evaluation-group"
                            key={subgroup.key}
                            aria-label={`${subgroup.table ? subgroup.table + " · " : ""}${subgroup.label}`}
                          >
                            <header className="technical-evaluation-heading">
                              <h4>
                                {subgroup.table && (
                                  <span className="technical-table-label">
                                    {subgroup.table} · Tabella di corrispondenza
                                    normativa
                                  </span>
                                )}
                                {["Web", "iOS", "Android"].includes(
                                  assessment.channels[0],
                                )
                                  ? subgroup.label.replace(
                                      /^(9|10|11)\s*·\s*/,
                                      "",
                                    )
                                  : subgroup.label}
                              </h4>
                              <span>
                                Completati{" "}
                                {
                                  all.filter(
                                    (c) =>
                                      c.outcome && c.applicability !== "No",
                                  ).length
                                }
                                /{all.length}
                              </span>
                            </header>
                            <div className="table-scroll">
                              <table className="assessment-criteria">
                                <thead>
                                  <tr>
                                    {heading("criterion", "Criterio")}
                                    {heading("outcome", "Esito")}
                                    {heading("evidence", "Evidenze")}
                                    <th />
                                  </tr>
                                </thead>
                                <tbody>
                                  {items
                                    .slice(page * 15, (page + 1) * 15)
                                    .map((c) => (
                                      <tr key={c.id} data-tour="criterion-row">
                                        <td>
                                          <span className="criterion-code">
                                            {criterion(c.criterionId)?.family}{" "}
                                            {criterion(c.criterionId)?.code}
                                          </span>
                                          <span className="table-sub dark">
                                            {criterion(c.criterionId)?.title}
                                          </span>
                                        </td>
                                        <td>
                                          <Badge>
                                            {c.outcome || "Da valutare"}
                                          </Badge>
                                          {c.source?.originalOutcome ===
                                            "Non verificabile" &&
                                            !c.outcome && (
                                              <small className="table-sub">
                                                Esito storico da riesaminare
                                              </small>
                                            )}
                                        </td>
                                        <td>{countEvidence(c) || "—"}</td>
                                        <td>
                                          <button
                                            className="button small secondary"
                                            disabled={!readOnly && app !== "Sì"}
                                            onClick={() => onEdit(c, items)}
                                            aria-label={`${readOnly ? "Apri" : "Valuta"} ${criterion(c.criterionId)?.code}`}
                                          >
                                            {readOnly ? "Apri" : "Valuta"}
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                </tbody>
                              </table>
                            </div>
                            {items.length > 15 && (
                              <div className="pagination">
                                <span>
                                  {page * 15 + 1}–
                                  {Math.min((page + 1) * 15, items.length)} di{" "}
                                  {items.length}
                                </span>
                                <div>
                                  <button
                                    className="button small secondary"
                                    disabled={page === 0}
                                    onClick={() =>
                                      setPages({
                                        ...pages,
                                        [pageKey]: page - 1,
                                      })
                                    }
                                  >
                                    Precedenti
                                  </button>
                                  <button
                                    className="button small secondary"
                                    disabled={(page + 1) * 15 >= items.length}
                                    onClick={() =>
                                      setPages({
                                        ...pages,
                                        [pageKey]: page + 1,
                                      })
                                    }
                                  >
                                    Successivi
                                  </button>
                                </div>
                              </div>
                            )}
                          </section>
                        );
                      })}
                    </div>
                  ) : isFpcReference(g.reference.id) &&
                    !g.checks.length ? null : (
                    <Empty
                      title="Nessun criterio associato"
                      text="Il riferimento non contiene criteri tecnici espliciti nel perimetro disponibile."
                    />
                  )}
                </>
              )}
            </div>
          </details>
        );
      })}
      {!list.length && <Empty />}
      {productSelection !== null && asset && !readOnly && (
        <Modal
          title="Associa analisi prodotto"
          onClose={() => setProductSelection(null)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              try {
                saveLinkedProducts(asset.id, productSelection);
                setProductSelection(null);
              } catch (cause) {
                setProductError(
                  cause instanceof Error
                    ? cause.message
                    : "Associazione non riuscita.",
                );
              }
            }}
          >
            <div className="modal-body form-grid">
              <p>
                Seleziona i prodotti da collegare al servizio. Ogni prodotto
                mantiene la propria analisi unica.
              </p>
              <fieldset className="product-association-options">
                <legend>Analisi prodotto disponibili</legend>
                {availableProducts.map((product) => (
                  <label key={product.id}>
                    <input
                      type="checkbox"
                      checked={productSelection.includes(product.id)}
                      onChange={(event) => {
                        setProductSelection(
                          event.target.checked
                            ? [...productSelection, product.id]
                            : productSelection.filter(
                                (id) => id !== product.id,
                              ),
                        );
                      }}
                    />
                    {product.name}
                  </label>
                ))}
                {!availableProducts.length && (
                  <p>
                    Nessuna analisi prodotto disponibile. Aggiungi un prodotto
                    dalla pagina Analisi.
                  </p>
                )}
              </fieldset>
              {productError && <p role="alert">{productError}</p>}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="button secondary"
                onClick={() => setProductSelection(null)}
              >
                Annulla
              </button>
              <button type="submit" className="button primary">
                Salva collegamenti
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
