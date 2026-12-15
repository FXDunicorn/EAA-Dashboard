"use client";
import { useState } from "react";
import Link from "next/link";
import catalog from "@/data/catalog.json";
import {
  getReference,
  getReferenceCriteria,
  getCriterionReferences,
  type CatalogReference,
} from "@/domain/catalog";
import { Badge, Empty, Panel } from "./ui";
import { Icon } from "./icons";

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
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
function Pagination({
  page,
  setPage,
  count,
  size = 15,
}: {
  page: number;
  setPage: (p: number) => void;
  count: number;
  size?: number;
}) {
  const pages = Math.max(1, Math.ceil(count / size));
  return (
    <div className="pagination">
      <span>
        {count
          ? `${page * size + 1}–${Math.min((page + 1) * size, count)} di ${count}`
          : "Nessun risultato"}
      </span>
      <div>
        <button
          className="button small secondary"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          Precedenti
        </button>
        <button
          className="button small secondary"
          disabled={page + 1 >= pages}
          onClick={() => setPage(page + 1)}
        >
          Successivi
        </button>
      </div>
    </div>
  );
}
function ReferenceRows({ references }: { references: CatalogReference[] }) {
  return (
    <div className="reference-list">
      {references.map((r) => (
        <Link className="reference-row" href={`/catalog/${r.id}`} key={r.id}>
          <div>
            <span className="reference-code">{r.code}</span>
            <p>{r.description || r.title}</p>
            <small>
              {r.scope === "Componenti" ? "Funzionalità trasversali" : r.scope}{" "}
              ·{" "}
              {r.kind === "matrix"
                ? r.sourceSheet
                : r.kind === "checklist"
                  ? r.title
                  : r.sourceSheet}
            </small>
          </div>
          <span className="reference-count">
            {getReferenceCriteria(r.id).length} criteri
            <Icon name="chevron" size={16} />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function ReferenceDetail({ id }: { id: string }) {
  const reference = getReference(id);
  const [query, setQuery] = useState("");
  const [excluded, setExcluded] = useState(false);
  const [page, setPage] = useState(0);
  if (!reference) return <Empty title="Riferimento non trovato" />;
  const all = getReferenceCriteria(id, excluded);
  const list = all.filter((x) =>
    `${x.criterion.family} ${x.criterion.code} ${x.criterion.title}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(list.length / 15) - 1),
  );
  return (
    <>
      <Link href="/catalog" className="back-link">
        ← Torna indietro
      </Link>
      <div className="page-heading">
        <div>
          <h1>{reference.code}</h1>
          <p>
            {reference.title} ·{" "}
            {reference.scope === "Componenti"
              ? "Funzionalità trasversali"
              : reference.scope}
          </p>
        </div>
        <Badge>Da validare</Badge>
      </div>
      <div className="reference-intro">
        <strong>{getReferenceCriteria(id).length} criteri associati</strong>
        <span>
          {reference.kind === "checklist"
            ? "Associazione alla checklist; applicabilità da definire."
            : "Collegamenti ricostruiti dalle righe, dalle matrici e dai rimandi delle fonti."}
        </span>
      </div>
      <Panel title="Descrizione del riferimento">
        <div className="reference-body">
          <p>
            {reference.description ||
              "Il file riporta il riferimento senza il testo completo. Descrizione da integrare e validare."}
          </p>
        </div>
      </Panel>
      <div className="list-toolbar">
        <Search
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(0);
          }}
          placeholder="Cerca tra i criteri associati…"
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={excluded}
            onChange={(e) => {
              setExcluded(e.target.checked);
              setPage(0);
            }}
          />
          Includi i collegamenti esclusi nel foglio
        </label>
      </div>
      <div className="panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Criterio</th>
                <th>Riferimento normativo</th>
                <th>Contesto</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list
                .slice(currentPage * 15, (currentPage + 1) * 15)
                .map(({ criterion: c, contexts, included }) => (
                  <tr key={c.id}>
                    <td>
                      <Link
                        href={`/catalog/${c.id}`}
                        className="criterion-code"
                      >
                        {c.family} {c.code}
                      </Link>
                      <Link href={`/catalog/${c.id}`} className="table-title">
                        {c.title}
                      </Link>
                    </td>
                    <td>{reference.code}</td>
                    <td>
                      {included ? (
                        <span className="mapping-context">
                          {contexts.join(" · ")}
                        </span>
                      ) : (
                        <Badge tone="gray">Escluso nel foglio</Badge>
                      )}
                    </td>
                    <td>
                      <Link
                        href={`/catalog/${c.id}`}
                        className="table-arrow"
                        aria-label={`Apri ${c.family} ${c.code}`}
                      >
                        <Icon name="arrow" size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!list.length && (
            <Empty
              title={
                all.length
                  ? "Nessun criterio corrispondente"
                  : "Nessun criterio tecnico associato"
              }
              text={
                all.length
                  ? "Modifica la ricerca."
                  : "Il riferimento può richiedere un controllo diretto o contenere un rimando da riconciliare; non vengono inventate associazioni."
              }
            />
          )}
        </div>
        <Pagination page={currentPage} setPage={setPage} count={list.length} />
      </div>
    </>
  );
}
export function CriterionReferences({ id }: { id: string }) {
  const refs = getCriterionReferences(id);
  return (
    <Panel title="Riferimenti normativi associati">
      <ReferenceRows references={refs.slice(0, 6)} />
      {refs.length > 6 && (
        <details className="reference-more">
          <summary>Mostra altri {refs.length - 6} riferimenti</summary>
          <ReferenceRows references={refs.slice(6)} />
        </details>
      )}
      {!refs.length && (
        <Empty
          title="Associazione da validare"
          text="Nessun collegamento esplicito ricostruito dalle fonti."
        />
      )}
    </Panel>
  );
}
export function CatalogView({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState(
    initialTab === "criteria" ? "criteria" : "references",
  );
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("all");
  const [family, setFamily] = useState("all");
  const [referenceId, setReferenceId] = useState("all");
  const [page, setPage] = useState(0);
  const references = catalog.references.filter(
    (r) =>
      (scope === "all" || r.scope === scope) &&
      `${r.code} ${r.title} ${r.description} ${r.sourceSheet}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const referenceCriteria =
    referenceId === "all"
      ? null
      : new Set(getReferenceCriteria(referenceId).map((x) => x.criterion.id));
  const criteria = catalog.criteria.filter(
    (c) =>
      (family === "all" || c.family === family) &&
      (!referenceCriteria || referenceCriteria.has(c.id)) &&
      `${c.family} ${c.code} ${c.title}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const changeSearch = (value: string) => {
    setQ(value);
    setPage(0);
  };
  const count = tab === "references" ? references.length : criteria.length;
  const currentPage = Math.min(page, Math.max(0, Math.ceil(count / 15) - 1));
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Catalogo normativo</h1>
          <p>Parti da un riferimento e consulta i criteri collegati.</p>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label="Viste del catalogo">
        {[
          ["references", "Riferimenti"],
          ["criteria", "Criteri"],
        ].map(([key, label]) => (
          <button
            role="tab"
            key={key}
            aria-selected={tab === key}
            tabIndex={tab === key ? 0 : -1}
            className={tab === key ? "selected" : ""}
            onClick={() => {
              setTab(key);
              setQ("");
              setPage(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "references" && (
        <>
          <div className="list-toolbar">
            <Search
              value={q}
              onChange={changeSearch}
              placeholder="Cerca riferimento o requisito…"
            />
            <select
              aria-label="Filtra ambito normativo"
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">Tutti gli ambiti</option>
              {["Servizi", "Prodotti", "Componenti"].map((s) => (
                <option key={s} value={s}>
                  {s === "Componenti" ? "Funzionalità trasversali" : s}
                </option>
              ))}
            </select>
          </div>
          <div className="panel">
            <ReferenceRows
              references={references.slice(
                currentPage * 15,
                (currentPage + 1) * 15,
              )}
            />
            {!references.length && <Empty />}
            <Pagination
              page={currentPage}
              setPage={setPage}
              count={references.length}
            />
          </div>
          <p className="catalog-caption">
            I riferimenti rimangono distinti per fonte e sottorequisito. Le
            edizioni normative sono da validare.
          </p>
        </>
      )}
      {tab === "criteria" && (
        <>
          <div className="list-toolbar">
            <Search
              value={q}
              onChange={changeSearch}
              placeholder="Cerca codice o criterio…"
            />
            <select
              aria-label="Filtra famiglia normativa"
              value={family}
              onChange={(e) => {
                setFamily(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">UNI e WCAG</option>
              <option>UNI</option>
              <option>WCAG</option>
            </select>
            <select
              className="reference-filter"
              aria-label="Filtra criteri per riferimento normativo"
              value={referenceId}
              onChange={(e) => {
                setReferenceId(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">Tutti i riferimenti normativi</option>
              {catalog.references.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} ·{" "}
                  {r.scope === "Componenti"
                    ? "Funzionalità trasversali"
                    : r.scope}{" "}
                  · {r.kind === "direct" ? r.description.slice(0, 60) : r.title}
                </option>
              ))}
            </select>
          </div>
          <div className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Criterio</th>
                  <th>Riferimenti associati</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {criteria
                  .slice(currentPage * 15, (currentPage + 1) * 15)
                  .map((c) => {
                    const refs = getCriterionReferences(c.id);
                    return (
                      <tr key={c.id}>
                        <td>
                          <Link
                            href={`/catalog/${c.id}`}
                            className="criterion-code"
                          >
                            {c.family} {c.code}
                          </Link>
                          <Link
                            href={`/catalog/${c.id}`}
                            className="table-title"
                          >
                            {c.title}
                          </Link>
                        </td>
                        <td>
                          <div className="table-references">
                            {[...new Map(refs.map((r) => [r.code, r])).values()]
                              .slice(0, 2)
                              .map((r) => (
                                <Link
                                  key={r.id}
                                  href={`/catalog/${r.id}`}
                                  className="inline-link"
                                >
                                  {r.code}
                                </Link>
                              ))}
                            {new Set(refs.map((r) => r.code)).size > 2 && (
                              <Link
                                className="inline-link"
                                href={`/catalog/${c.id}`}
                              >
                                Mostra tutti i riferimenti
                              </Link>
                            )}
                          </div>
                        </td>
                        <td>
                          <Link
                            className="table-arrow"
                            href={`/catalog/${c.id}`}
                            aria-label={`Apri ${c.family} ${c.code}`}
                          >
                            <Icon name="arrow" size={17} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
            {!criteria.length && <Empty />}
            <Pagination
              page={currentPage}
              setPage={setPage}
              count={criteria.length}
            />
          </div>
        </>
      )}
    </>
  );
}
