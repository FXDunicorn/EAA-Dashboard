"use client";
import { useState } from "react";
import { NormativeDocuments } from "./normative-documents";
import catalog from "@/data/catalog.json";
import {
  getReference,
  getReferenceCriteria,
  getCriterionReferences,
} from "@/domain/catalog";
import { Modal, Empty } from "./ui";

export function CatalogPanel({
  initialId = null,
  onClose,
  inline = false,
  initialView = "references",
}: {
  initialId?: string | null;
  onClose?: () => void;
  inline?: boolean;
  initialView?: string;
}) {
  const [target, setTarget] = useState<string | null>(initialId);
  const [trail, setTrail] = useState<(string | null)[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [scope, setScope] = useState(inline ? "Servizi" : "all");
  const [view, setView] = useState(
    initialView === "criteria" ? "criteria" : "references",
  );
  const ref = target ? getReference(target) : undefined;
  const criterion = catalog.criteria.find((c) => c.id === target);
  const criterionScopes = new Map<string, Set<string>>();
  const referenceRows = catalog.references.map((r) => {
    const associated = getReferenceCriteria(r.id);
    for (const { criterion } of associated) {
      const scopes = criterionScopes.get(criterion.id) || new Set<string>();
      scopes.add(r.scope);
      criterionScopes.set(criterion.id, scopes);
    }
    return {
      id: r.id,
      title: r.code,
      type: "Riferimento",
      scopes: [r.scope],
      description: r.description,
      detail: `${r.scope === "Componenti" ? "Funzionalità trasversali" : r.scope} · ${associated.length} criteri`,
      search: `${r.code} ${r.description} ${r.scope}`,
    };
  });
  const criterionRows = catalog.criteria.map((c) => ({
    id: c.id,
    title: `${c.family} ${c.code} · ${c.title}`,
    type: "Criterio",
    scopes: Array.from(criterionScopes.get(c.id) || []),
    detail: "",
    description: c.description,
    search: `${c.family} ${c.code} ${c.title}`,
  }));
  const rows = ref
    ? getReferenceCriteria(ref.id).map((x) =>
        criterionRows.find((r) => r.id === x.criterion.id)!,
      )
    : criterion
      ? getCriterionReferences(criterion.id).map((r) =>
          referenceRows.find((row) => row.id === r.id)!,
        )
      : inline
        ? view === "references"
          ? referenceRows
          : criterionRows
        : query.trim()
          ? [...referenceRows, ...criterionRows]
          : referenceRows;
  const visibleRows = rows.filter(
    (r, index, all) =>
      r.type !== "Riferimento" ||
      !r.scopes.includes("Componenti") ||
      all.findIndex(
        (other) =>
          other.type === r.type &&
          other.scopes.includes("Componenti") &&
          other.title === r.title,
      ) === index,
  );
  const filtered = visibleRows.filter(
    (r) =>
      (!!target || scope === "all" || r.scopes.includes(scope)) &&
      r.search.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / 15) - 1),
  );
  const open = (id: string | null) => {
    setTrail([...trail, target]);
    setTarget(id);
    setQuery("");
    setPage(0);
  };
  const body = (
    <div
      className={
        inline
          ? `catalog-library-body ${target ? "catalog-detail" : "catalog-root"}`
          : "modal-body form-grid"
      }
    >
      {target && (
        <button
          className="text-link"
          onClick={() => {
            setTarget(trail.at(-1) || null);
            setTrail(trail.slice(0, -1));
            setQuery("");
            setPage(0);
          }}
        >
          ← Torna indietro
        </button>
      )}
      {!target && (
        <>
          {inline ? (
            <>
              {view !== "documents" && (
                <div
                  className="tabs"
                  role="tablist"
                  aria-label="Tipologia del catalogo"
                >
                  {[
                    ["Servizi", "Servizi"],
                    ["Prodotti", "Prodotti"],
                    ["Componenti", "Funzionalità trasversali"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      role="tab"
                      aria-selected={scope === value}
                      className={scope === value ? "selected" : ""}
                      onClick={() => {
                        setScope(value);
                        setPage(0);
                        setQuery("");
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <p className="catalog-zb-help">
                ZB indica una tabella di corrispondenza tra requisiti normativi
                e criteri tecnici. Il numero identifica la tabella della fonte;
                non è un esito né un capitolo tecnico.
              </p>
              <label className="catalog-view-options">
                Contenuto
                <select
                  aria-label="Contenuto del catalogo"
                  value={view}
                  onChange={(event) => {
                    setView(event.target.value);
                    setPage(0);
                    setQuery("");
                  }}
                >
                  <option value="references">Riferimenti normativi</option>
                  <option value="criteria">Criteri tecnici</option>
                </select>
              </label>
            </>
          ) : (
            <>
              <label className="catalog-scope-label">
                Mostra
                <select
                  aria-label="Filtra catalogo per tipologia"
                  value={scope}
                  onChange={(event) => {
                    setScope(event.target.value);
                    setTarget(null);
                    setTrail([]);
                    setPage(0);
                  }}
                >
                  <option value="all">Tutti</option>
                  <option value="Servizi">Servizi</option>
                  <option value="Prodotti">Prodotti</option>
                  <option value="Componenti">Funzionalità trasversali</option>
                </select>
              </label>
            </>
          )}
          {view !== "documents" && (
            <label className="catalog-search-label">
              Cerca nel catalogo
              <input
                type="search"
                autoFocus={!inline}
                aria-label="Cerca nel catalogo"
                placeholder={
                  inline
                    ? view === "references"
                      ? "Cerca un allegato o un requisito…"
                      : "Cerca codice o descrizione: UNI, WCAG…"
                    : "Es. contrasto, WCAG 1.1.1, Allegato 1…"
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
              />
            </label>
          )}
        </>
      )}
      {!inline && !target && !query && (
        <p className="session-hint">
          Apri un riferimento per consultarne i criteri, oppure cerca
          direttamente un criterio.
        </p>
      )}
      {ref && (
        <article>
          <h3>{ref.code}</h3>
          <p className="normative-description">
            {ref.description ||
              "Descrizione non disponibile nella fonte; da integrare e validare."}
          </p>
          <h4 className="catalog-associated-heading">
            Criteri associati <span>{rows.length}</span>
          </h4>
        </article>
      )}
      {criterion && (
        <article>
          <h3>
            {criterion.family} {criterion.code} · {criterion.title}
          </h3>
          <p className="normative-description">
            {criterion.description ||
              "La fonte riporta il titolo, ma non una descrizione completa. Da integrare e validare."}
          </p>
          {criterion.descriptions[0]?.evaluate && (
            <p>{criterion.descriptions[0].evaluate}</p>
          )}
          <h4 className="catalog-associated-heading">
            Riferimenti associati <span>{rows.length}</span>
          </h4>
        </article>
      )}
      {inline && view === "documents" ? (
        <NormativeDocuments embedded />
      ) : (
        <>
          {!target && (
            <p className="catalog-result-count" role="status">
              Risultati: {filtered.length}
            </p>
          )}
          <div className="catalog-panel-list">
            {filtered
              .slice(currentPage * 15, (currentPage + 1) * 15)
              .map((r) =>
                inline && ref ? (
                  <article className="catalog-full-criterion" key={r.id}>
                    <span className="catalog-kind kind-criterion">
                      Criterio tecnico
                    </span>
                    <h3>{r.title}</h3>
                    <p>
                      {r.description ||
                        "Descrizione completa non disponibile nella fonte."}
                    </p>
                  </article>
                ) : (
                  <button
                    key={r.id}
                    className="catalog-panel-item"
                    onClick={() => open(r.id)}
                  >
                    <span>
                      <small
                        className={`catalog-kind ${r.type === "Riferimento" ? "kind-reference" : "kind-criterion"}`}
                      >
                        {r.type === "Riferimento"
                          ? "Riferimento normativo"
                          : "Criterio tecnico"}
                      </small>
                      <strong>{r.title}</strong>
                      {inline && r.description && (
                        <span className="catalog-description-preview">
                          {r.description}
                        </span>
                      )}
                      {r.detail && <small>{r.detail}</small>}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                ),
              )}
          </div>
          {!filtered.length && (
            <Empty
              title={query ? "Nessun risultato" : "Nessun elemento associato"}
            />
          )}
          {filtered.length > 15 && (
            <div className="pagination">
              <span>
                {currentPage * 15 + 1}–
                {Math.min((currentPage + 1) * 15, filtered.length)} di{" "}
                {filtered.length}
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
                  disabled={(currentPage + 1) * 15 >= filtered.length}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Successivi
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
  return inline ? (
    body
  ) : (
    <Modal title="Catalogo normativo" onClose={onClose!} drawer>
      {body}
    </Modal>
  );
}

export function CatalogButton({
  initialId,
  hideTrigger = false,
}: {
  initialId?: string;
  hideTrigger?: boolean;
}) {
  const [open, setOpen] = useState(!!initialId);
  const [target, setTarget] = useState<string | null>(
    initialId === "all" ? null : initialId || null,
  );
  return (
    <>
      {!hideTrigger && (
        <button
          className="button secondary"
          onClick={() => {
            setTarget(null);
            setOpen(true);
          }}
        >
          Catalogo normativo
        </button>
      )}
      {open && (
        <CatalogPanel initialId={target} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

export function CatalogLibrary({
  initialId,
  initialView,
}: {
  initialId?: string;
  initialView?: string;
}) {
  const [documentsOpen, setDocumentsOpen] = useState(
    initialView === "documents",
  );
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Catalogo normativo</h1>
          <p>Consulta i riferimenti e i criteri associati.</p>
        </div>
        <button
          className="button primary small"
          onClick={() => setDocumentsOpen(true)}
        >
          Consulta documenti
        </button>
      </div>
      <section className="panel normative-library">
        <CatalogPanel inline initialId={initialId} initialView="references" />
      </section>
      {documentsOpen && (
        <Modal
          title="Documenti normativi"
          onClose={() => setDocumentsOpen(false)}
          drawer
        >
          <div className="modal-body">
            <NormativeDocuments embedded />
          </div>
        </Modal>
      )}
    </div>
  );
}
