"use client";

const documents = [
  {
    id: "en301549",
    title: "EN 301 549 V4.1.1 · Requisiti di accessibilità ICT",
    origin: "Documento fornito · EN 301 549",
    date: "settembre 2026",
    description:
      "Accessibility requirements for ICT products and services. Documento in lingua inglese fornito come UNI EN 301 549.",
    version: "V4.1.1 (2026-09) · Edizione indicata in copertina",
    pdf: "/normativa/en-301-549-v4-1-1.pdf",
    source: null,
  },
  {
    id: "eaa",
    title: "Direttiva (UE) 2019/882 · European Accessibility Act",
    origin: "Unione europea · EUR-Lex",
    date: "7 giugno 2019",
    description:
      "Requisiti di accessibilità dei prodotti e dei servizi. Testo italiano pubblicato nella GUUE L 151, pagine 70–115.",
    version: "Pubblicazione originale",
    pdf: "/normativa/direttiva-ue-2019-882.pdf",
    source: "https://eur-lex.europa.eu/eli/dir/2019/882/oj?locale=it",
  },
  {
    id: "italia",
    title: "Decreto legislativo 27 maggio 2022, n. 82",
    origin: "Italia · Gazzetta Ufficiale",
    date: "1 luglio 2022",
    description:
      "Recepimento italiano della direttiva (UE) 2019/882. Il PDF contiene l’intero fascicolo GU n. 152: il decreto inizia a pagina 1 della numerazione stampata.",
    version: "Fascicolo originale · GU Serie Generale n. 152",
    pdf: "/normativa/gazzetta-ufficiale-2022-152.pdf",
    source: "https://www.gazzettaufficiale.it/eli/id/2022/07/01/22G00089/SG",
  },
];

export function NormativeDocuments({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  return (
    <div className={embedded ? "catalog-documents" : "page-content"}>
      {!embedded && (
        <div className="page-heading">
          <div>
            <h1>Documenti normativi</h1>
            <p>Fonti ufficiali UE e italiane da consultare.</p>
          </div>
        </div>
      )}
      <div className="normative-document-list">
        {documents.map((doc) => (
          <article className="panel normative-document" key={doc.id}>
            <small>
              {doc.origin} · {doc.date}
            </small>
            <h2>{doc.title}</h2>
            <p>{doc.description}</p>
            <p className="session-hint">{doc.version}</p>
            <div className="document-actions">
              <a
                className="button secondary"
                href={doc.pdf}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consulta PDF ↗
                <span className="sr-only">: {doc.title} (nuova scheda)</span>
              </a>
              {doc.source && (
                <a
                  className="text-link"
                  href={doc.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fonte ufficiale ↗
                  <span className="sr-only">: {doc.title} (nuova scheda)</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="session-hint">
        I PDF conservano la pubblicazione originale. Per gli aggiornamenti del
        testo consulta la fonte ufficiale.
      </p>
    </div>
  );
}
