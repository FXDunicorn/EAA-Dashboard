"use client";
import { useId, useRef, useState } from "react";
import { readXlsx } from "@/domain/xlsx-reader";
import { buildXmeImport, type XmeImportPlan } from "@/domain/xme-import";
import { useStore } from "./store";
import { Modal } from "./ui";

export function ImportXmeButton() {
  const { assessments, importXme } = useStore();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState<XmeImportPlan | null>(null);
  const [importActions, setImportActions] = useState(false);
  const request = useRef(0);
  const id = useId();
  const close = () => {
    request.current++;
    setOpen(false);
    setBusy(false);
  };
  async function inspect(file: File | undefined) {
    const token = ++request.current;
    setPlan(null);
    setError("");
    setImportActions(false);
    setBusy(false);
    if (!file) {
      setBusy(false);
      return;
    }
    if (!/\.xlsx$/i.test(file.name)) {
      setError("Seleziona un file Excel .xlsx del template XME Conto Gold.");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError("Il file supera il limite di 30 MB.");
      return;
    }
    setBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = await readXlsx(buffer);
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const sha256 = [...new Uint8Array(digest)]
        .map((n) => n.toString(16).padStart(2, "0"))
        .join("");
      const result = buildXmeImport(workbook, assessments, {
        file: file.name,
        sha256,
        date: new Intl.DateTimeFormat("sv-SE", {
          timeZone: "Europe/Rome",
        }).format(new Date()),
      });
      if (token === request.current) setPlan(result);
    } catch (e) {
      if (token === request.current)
        setError(
          e instanceof Error
            ? e.message
            : "Non è stato possibile leggere il file.",
        );
    } finally {
      if (token === request.current) setBusy(false);
    }
  }
  return (
    <>
      <button
        className="button primary"
        onClick={() => {
          setPlan(null);
          setError("");
          setBusy(false);
          setImportActions(false);
          setOpen(true);
        }}
      >
        Importa Excel
      </button>
      {open && (
        <Modal title="Importa Excel · XME Conto Gold" onClose={close}>
          <div className="modal-body xme-import-body">
            <p>
              Carica il template di <strong>XME Conto Gold</strong> per
              aggiornare il servizio e gli assessment Web, App iOS e App
              Android.
            </p>
            <label htmlFor={id}>File Excel (.xlsx, massimo 30 MB)</label>
            <input
              id={id}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(event) => void inspect(event.target.files?.[0])}
            />
            <p className="session-hint">
              Il file viene letto nel browser. In questa demo l’importazione
              resta nella sessione e si azzera ricaricando la pagina.
            </p>
            {busy && (
              <p role="status">Verifica del template e degli esiti in corso…</p>
            )}
            {error && (
              <p role="alert" className="xme-import-error">
                {error}
              </p>
            )}
            {plan && (
              <>
                <h3>Verifica prima di importare</h3>
                <p className="xme-import-filename">{plan.file}</p>
                {plan.errors.length > 0 ? (
                  <div role="alert" className="xme-import-error">
                    <strong>Il file non può essere importato</strong>
                    <ul>
                      {plan.errors.map((message, index) => (
                        <li key={index}>{message}</li>
                      ))}
                    </ul>
                    <p>
                      Nessun dato è stato modificato. Usa la stessa struttura
                      del template, senza spostare righe o colonne.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="table-scroll">
                      <table className="xme-import-table">
                        <caption>Analisi che verranno aggiornate</caption>
                        <thead>
                          <tr>
                            <th>Analisi</th>
                            <th>Valutati / in perimetro</th>
                            <th>Da valutare</th>
                            <th>Esiti o note modificati</th>
                          </tr>
                        </thead>
                        <tbody>
                          {plan.rows.map((row) => (
                            <tr key={row.id}>
                              <th scope="row">{row.name}</th>
                              <td>
                                {row.completed} / {row.checks}
                              </td>
                              <td>{row.pending}</td>
                              <td>{row.changed}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="xme-import-impact">
                      <strong>Assessment digitali condivisi</strong>
                      <p>
                        Web, iOS e Android sono unici per Intesa Sanpaolo: gli
                        aggiornamenti saranno visibili anche da XME Mutuo e
                        Global Multimanager.
                      </p>
                    </div>
                    <p>
                      Si usa l’applicabilità della{" "}
                      <strong>riga iniziale del riferimento</strong>. Restano
                      distinte tutte le occorrenze dei criteri nelle tabelle ZB
                      e nei capitoli 9, 10 e 11.
                    </p>
                    <p className="session-hint">
                      Gli allegati già presenti vengono conservati. I file
                      citati nell’Excel sono riferimenti testuali e non vengono
                      caricati automaticamente. Prima dell’importazione viene
                      conservata una copia delle valutazioni nella cronologia.
                    </p>
                    {plan.actionCount > 0 && (
                      <label className="xme-import-action-choice">
                        <input
                          type="checkbox"
                          checked={importActions}
                          onChange={(event) =>
                            setImportActions(event.target.checked)
                          }
                        />
                        <span>
                          Importa anche le {plan.actionCount} azioni proposte
                          nel registro Interventi. Gli interventi esistenti non
                          vengono cancellati e i loro stati sono conservati.
                        </span>
                      </label>
                    )}
                  </>
                )}
                {plan.warnings.length > 0 && (
                  <details className="xme-import-warnings">
                    <summary>
                      Segnalazioni da controllare ({plan.warnings.length})
                    </summary>
                    <ul>
                      {plan.warnings.map((message, index) => (
                        <li key={index}>{message}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            )}
          </div>
          <div className="modal-footer">
            <button className="button secondary" onClick={close}>
              Chiudi
            </button>
            <button
              className="button primary"
              disabled={!plan || plan.errors.length > 0 || busy}
              onClick={() => {
                if (!plan) return;
                try {
                  importXme(plan, importActions);
                  close();
                } catch (e) {
                  setError(
                    e instanceof Error
                      ? e.message
                      : "Importazione non riuscita.",
                  );
                }
              }}
            >
              Conferma importazione
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
