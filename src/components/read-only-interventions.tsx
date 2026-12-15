"use client";
import { useState } from "react";
import { useStore } from "./store";
import { Badge, DateText, Empty } from "./ui";
import { matchesAnalysisScope } from "@/domain/model";

export function ReadOnlyInterventions() {
  const { gaps, assessments, assets } = useStore();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [status, setStatus] = useState("all");
  const entityAssets = assets.filter(
    (a) => a.legalEntityId === "intesa-sanpaolo",
  );
  const relevant = gaps.filter(
    (gap) =>
      !gap.deleted &&
      assessments.some(
        (a) =>
          a.id === gap.assessmentId &&
          entityAssets.some((asset) => asset.id === a.assetId),
      ),
  );
  const items = relevant.filter((gap) => {
    const analysis = assessments.find((a) => a.id === gap.assessmentId);
    return (
      (status === "all" || gap.status === status) &&
      matchesAnalysisScope(analysis, entityAssets, scope) &&
      `${gap.title} ${gap.id} ${gap.owner} ${analysis?.name} ${gap.action}`
        .toLocaleLowerCase("it")
        .includes(query.trim().toLocaleLowerCase("it"))
    );
  });
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Interventi</h1>
          <p>Consulta attività, stati e azioni correttive. Sola lettura.</p>
        </div>
      </div>
      <div className="list-toolbar">
        <input
          aria-label="Cerca interventi"
          placeholder="Cerca un intervento o un owner…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filtra tipologia degli interventi"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          {[
            ["all", "Tutte le tipologie"],
            ["service", "Servizi"],
            ["product", "Prodotti"],
            ["component", "Funzionalità trasversali"],
            ["Web", "Web"],
            ["iOS", "App iOS"],
            ["Android", "App Android"],
          ].map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtra stato degli interventi"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {[
            "all",
            "Da avviare",
            "In corso",
            "In verifica",
            "Chiuso",
            "Sospeso",
          ].map((value) => (
            <option key={value} value={value}>
              {value === "all" ? "Tutti gli stati" : value}
            </option>
          ))}
        </select>
        <span role="status" className="muted">
          {items.length} interventi
        </span>
      </div>
      <div className="panel table-scroll">
        <table className="read-only-interventions">
          <caption className="sr-only">
            Interventi della Legal Entity in sola lettura
          </caption>
          <thead>
            <tr>
              <th>Intervento / analisi</th>
              <th>Intervento proposto</th>
              <th>Priorità</th>
              <th>Stato</th>
              <th>Owner attività</th>
              <th>Scadenza</th>
            </tr>
          </thead>
          <tbody>
            {items.map((gap) => (
              <tr id={gap.id} key={gap.id}>
                <td>
                  <strong>{gap.title}</strong>
                  <span className="table-sub">
                    {assessments.find((a) => a.id === gap.assessmentId)?.name}
                  </span>
                  <span className="table-sub">{gap.id}</span>
                  <details className="read-only-observation">
                    <summary>Leggi osservazione</summary>
                    <p>{gap.description}</p>
                  </details>
                </td>
                <td>{gap.action || "Da definire"}</td>
                <td>
                  <Badge>{gap.priority}</Badge>
                </td>
                <td>
                  <Badge>{gap.status}</Badge>
                </td>
                <td>{gap.owner}</td>
                <td>{gap.due ? <DateText date={gap.due} /> : "Da definire"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && (
          <Empty
            title="Nessun intervento"
            text="Non ci sono interventi per questa selezione."
          />
        )}
      </div>
    </div>
  );
}
