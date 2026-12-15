"use client";
import {
  useState,
  type FormEvent,
  type ChangeEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import catalog from "@/data/catalog.json";
import { exportAnalysis } from "@/domain/analysis-export";
import { getReference, summarizeReferenceDecisions } from "@/domain/catalog";
import {
  summarizeChecks,
  analysisSection,
  type Assessment,
  type Check,
  type Evidence,
  type Outcome,
  type ReferenceDecision,
  type Gap,
} from "@/domain/model";
import { useStore } from "./store";
import { ReferenceEvaluation } from "./reference-evaluation";
import { FpcPanel } from "./fpc-panel";
import { getFpcCriterion, isFpcReference } from "@/domain/fpc";
import { evaluationTable, technicalChapter } from "@/domain/evaluation-groups";
import { Badge, Empty, Modal } from "./ui";

const criterion = (id: string) => catalog.criteria.find((c) => c.id === id);
const referenceCode = (id: string) => getReference(id)?.code || id;
const isCodometroReferral = (text: string | null) =>
  text?.trim() === "EAA_Analisi_Codometro.xlsx";

function CodometroAnalysisLink() {
  return (
    <Link href="/products/PRD-001" className="text-link">
      Codometro · Apri analisi del prodotto <span aria-hidden="true">→</span>
    </Link>
  );
}
export function CriterionDescription({
  id,
  assessment,
}: {
  id: string;
  assessment?: Assessment;
}) {
  const c = criterion(id);
  if (!c) return null;
  const scope = assessment?.assetId.startsWith("PRD")
    ? "Prodotto - Codometro"
    : assessment?.channels[0] === "Web"
      ? "WCAG - Web"
      : assessment?.channels[0] === "iOS" ||
          assessment?.channels[0] === "Android"
        ? "WCAG - App"
        : null;
  const description =
    c.descriptions.find((d) => d.sheet === scope) || c.descriptions[0];
  return (
    <div className="criterion-description">
      <h3>{c.title}</h3>
      <p>
        {description?.text ||
          "Il file riporta il titolo del criterio, ma non contiene un testo esplicativo. Descrizione completa da integrare e validare."}
      </p>
      {description?.evaluate && (
        <>
          <h4>Cosa valutare</h4>
          <p>{description.evaluate}</p>
        </>
      )}
    </div>
  );
}
export function EvidenceList({
  items,
  onRemove,
  compact = false,
}: {
  items: Evidence[];
  compact?: boolean;
  onRemove?: (id: string) => void;
}) {
  return (
    <div className="evidence-items">
      {items.map((e) => (
        <div className="evidence-item" key={e.id}>
          <div className="evidence-item-head">
            <a href={e.url} target="_blank" rel="noopener noreferrer">
              {e.name}
            </a>
            {onRemove && (
              <button
                type="button"
                className="text-link"
                onClick={() => onRemove(e.id)}
                aria-label={`Rimuovi ${e.name}`}
              >
                Rimuovi
              </button>
            )}
          </div>
          {/* Blob URLs only: session files cannot use the remote image optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!compact && e.kind === "image" && <img src={e.url} alt={e.name} />}
          {!compact && e.kind === "video" && (
            <video
              controls
              preload="metadata"
              src={e.url}
              aria-label={e.name}
            />
          )}
          {!compact && e.kind === "pdf" && (
            <iframe title={e.name} src={e.url} />
          )}
        </div>
      ))}
    </div>
  );
}
function CheckEditor({
  assessment,
  check,
  readOnly,
  onClose,
  onNext,
}: {
  assessment: Assessment;
  check: Check;
  readOnly: boolean;
  onClose: () => void;
  onNext?: () => void;
}) {
  const { saveEvaluation, addEvidence, gaps } = useStore();
  const existingGap = gaps.find(
    (g) => g.assessmentId === assessment.id && g.checkIds.includes(check.id),
  );
  const [draft, setDraft] = useState(() => ({
    ...check,
    note:
      check.note ||
      (check.outcome === "Non conforme" ? existingGap?.description || "" : ""),
  }));
  const [action, setAction] = useState(
    existingGap?.action === "Da definire" ? "" : existingGap?.action || "",
  );
  const [owner, setOwner] = useState(
    existingGap?.owner === "Da assegnare" ? "" : existingGap?.owner || "",
  );
  const [priority, setPriority] = useState<Gap["priority"]>(
    existingGap?.priority || "Media",
  );
  const [due, setDue] = useState(existingGap?.due || "");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const c = criterion(check.criterionId);
  const canEdit = !readOnly && check.applicability === "Sì";
  function submit(e: FormEvent) {
    e.preventDefault();
    try {
      saveEvaluation(
        assessment.id,
        draft,
        draft.outcome === "Non conforme"
          ? { description: draft.note, action, owner, priority, due }
          : undefined,
      );
      const submitter = (e.nativeEvent as SubmitEvent).submitter;
      if (
        submitter instanceof HTMLButtonElement &&
        submitter.value === "next" &&
        onNext
      )
        onNext();
      else onClose();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function files(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    try {
      const attachments = selected.map((file) => addEvidence(file));
      setDraft((d) => ({
        ...d,
        attachments: [...d.attachments, ...attachments],
      }));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
    e.target.value = "";
  }
  function addLink() {
    try {
      const url = new URL(link.trim());
      if (!["https:", "http:"].includes(url.protocol)) throw new Error();
      setDraft((d) => ({
        ...d,
        attachments: [
          ...d.attachments,
          {
            id: crypto.randomUUID(),
            kind: "link",
            name: url.href,
            url: url.href,
          },
        ],
      }));
      setLink("");
      setError("");
    } catch {
      setError("Inserisci un link HTTP o HTTPS valido.");
    }
  }
  return (
    <Modal
      title={`${c?.family} ${c?.code} · ${c?.title}`}
      onClose={onClose}
      drawer
    >
      <form onSubmit={submit}>
        <div className="modal-body form-grid criterion-editor-body">
          {(evaluationTable(check) || technicalChapter(check)) && (
            <p className="session-hint">
              {[
                evaluationTable(check)
                  ? `${evaluationTable(check)} · tabella di corrispondenza tra requisiti normativi e criteri tecnici`
                  : null,
                technicalChapter(check)
                  ? `Capitolo ${technicalChapter(check)}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}{" "}
              · {referenceCode(check.requirementId)}
            </p>
          )}
          <details className="evaluation-description" open={readOnly}>
            <summary>Descrizione del criterio e riferimento normativo</summary>
            {!getFpcCriterion(check.criterionId) && (
              <CriterionDescription
                id={check.criterionId}
                assessment={assessment}
              />
            )}
            <div className="normative-text">
              <h3>Riferimento normativo</h3>
              {[check.requirementId].map((id) => (
                <div key={id}>
                  <h4>{referenceCode(id)}</h4>
                  <p>
                    {getFpcCriterion(check.criterionId)?.description ||
                      getReference(id)?.description ||
                      "Il documento riporta il riferimento, ma non ne contiene il testo completo. Da integrare e validare."}
                  </p>
                </div>
              ))}
            </div>
          </details>
          {check.applicability !== "Sì" && (
            <p className="form-error">
              Il riferimento è{" "}
              {check.applicability === "No" ? "non applicabile" : "da definire"}
              . La compilazione è sospesa.
            </p>
          )}
          <label>
            Esito *
            <select
              required
              disabled={!canEdit}
              value={draft.outcome || ""}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  outcome: (e.target.value || null) as Outcome | null,
                })
              }
            >
              <option value="">Da valutare</option>
              {["Conforme", "Non conforme", "Non applicabile"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            {draft.outcome === "Non conforme"
              ? "Criticità rilevata *"
              : "Note e motivazione *"}
            <textarea
              required
              disabled={!canEdit}
              rows={3}
              value={draft.note}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
            />
          </label>
          <fieldset className="evidence-fieldset">
            <legend>Evidenze</legend>
            {canEdit && (
              <>
                <label>
                  Aggiungi immagini, video o PDF
                  <input
                    className="evidence-file-input"
                    type="file"
                    multiple
                    accept="image/*,video/*,application/pdf,.pdf"
                    onChange={files}
                  />
                </label>
                <div className="add-link">
                  <label>
                    Link
                    <input
                      type="url"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://…"
                    />
                  </label>
                  <button
                    type="button"
                    className="button secondary"
                    disabled={!link.trim()}
                    onClick={addLink}
                  >
                    Aggiungi link
                  </button>
                </div>
              </>
            )}
            <EvidenceList
              items={draft.attachments}
              onRemove={
                canEdit
                  ? (id) =>
                      setDraft({
                        ...draft,
                        attachments: draft.attachments.filter(
                          (e) => e.id !== id,
                        ),
                      })
                  : undefined
              }
            />
            {isCodometroReferral(draft.evidence) ? (
              <CodometroAnalysisLink />
            ) : (
              <label>
                Descrizione della prova
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.evidence || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, evidence: e.target.value || null })
                  }
                />
              </label>
            )}
          </fieldset>
          {canEdit && (
            <p className="session-hint">
              Evidenze conservate solo durante la sessione; nessun invio a un
              server.
            </p>
          )}
          {draft.outcome === "Non conforme" && (
            <fieldset className="gap-fields" disabled={!canEdit}>
              <legend>
                {existingGap ? `Intervento ${existingGap.id}` : "Intervento"}
              </legend>
              <label>
                Intervento proposto
                <textarea
                  rows={3}
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                />
              </label>
              <div className="form-two-columns">
                <label>
                  Owner attività
                  <input
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="Da assegnare"
                  />
                </label>
                <label>
                  Priorità
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as Gap["priority"])
                    }
                  >
                    {["Alta", "Media", "Bassa"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Scadenza
                <input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </label>
              {canEdit && (
                <p className="session-hint">
                  L’intervento viene salvato insieme alla valutazione.
                </p>
              )}
            </fieldset>
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="button secondary" onClick={onClose}>
            {readOnly ? "Chiudi" : "Annulla"}
          </button>
          {canEdit && (
            <button className="button primary" type="submit">
              Salva valutazione
            </button>
          )}
          {canEdit && onNext && (
            <button
              className="button primary"
              type="submit"
              name="intent"
              value="next"
            >
              Salva e passa al successivo
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
function SummaryChart({
  title,
  total,
  items,
}: {
  title: string;
  total: number;
  items: { label: string; count: number; color: string }[];
}) {
  return (
    <section className="summary-chart">
      <header>
        <h2>{title}</h2>
        <span>
          Totale <strong>{total}</strong>
        </span>
      </header>
      <div className="summary-bars">
        {items.map((x) => (
          <div className="summary-bar" key={x.label}>
            <span>{x.label}</span>
            <div>
              <i
                style={{
                  width: `${total ? (x.count / total) * 100 : 0}%`,
                  background: x.color,
                }}
              />
            </div>
            <strong>{x.count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
export function AssessmentCharts({
  checks,
  references,
  aggregate = false,
}: {
  checks: Check[];
  references: ReferenceDecision[];
  aggregate?: boolean;
}) {
  const s = summarizeChecks(checks);
  return (
    <div className="assessment-charts">
      <SummaryChart
        title={
          aggregate ? "Riferimenti nelle analisi" : "Riferimenti normativi"
        }
        total={references.length}
        items={[
          {
            label: "Applicabili",
            count: references.filter((r) => r.applicability === "Sì").length,
            color: "#7250bb",
          },
          {
            label: "Non applicabili",
            count: references.filter((r) => r.applicability === "No").length,
            color: "#7b8291",
          },
          {
            label: "Da definire",
            count: references.filter((r) => r.applicability === "Da definire")
              .length,
            color: "#b78b37",
          },
        ]}
      />
      <SummaryChart
        title="Criteri della valutazione"
        total={s.active}
        items={[
          { label: "Presi in esame", count: s.examined, color: "#7250bb" },
          { label: "Conformi", count: s.conformant, color: "#21836b" },
          { label: "Non conformi", count: s.nonConformant, color: "#b74759" },
          {
            label: "Non applicabili",
            count: s.notApplicable,
            color: "#7b8291",
          },
          { label: "Da valutare", count: s.pending, color: "#b78b37" },
        ]}
      />
    </div>
  );
}
export function AssessmentWorkspace({
  id,
  embedded = false,
  backHref,
  backLabel,
  selectionControl,
  digitalAssessments,
}: {
  id: string;
  embedded?: boolean;
  backHref?: string;
  backLabel?: string;
  selectionControl?: ReactNode;
  digitalAssessments?: ReactNode;
}) {
  const { assessments, assets, gaps } = useStore();
  const [tab, setTab] = useState("evaluation");
  const [archive, setArchive] = useState(false);
  const [editingQueue, setEditingQueue] = useState<string[]>([]);
  const [editing, setEditing] = useState<Check | null>(null);
  const a = assessments.find((a) => a.id === id);
  if (!a) return <Empty title="Analisi non disponibile" />;
  const checks = a.checks;
  const references = a.references;
  const readOnly = a.status === "Pubblicato";
  const relatedGaps = gaps.filter((g) => g.assessmentId === id);
  const summary = summarizeChecks(checks);
  const referenceSummary = summarizeReferenceDecisions(references);
  const definedReferences = referenceSummary.filter(
    (r) => r.applicability !== "Da definire",
  ).length;
  const supportsFpc =
    assets.find((asset) => asset.id === a.assetId)?.kind !== "component" &&
    a.channels[0] !== "Web" &&
    a.channels[0] !== "iOS" &&
    a.channels[0] !== "Android";
  const sections = [
    ["evaluation", digitalAssessments ? "Servizio" : "Valutazione"],
    ...(digitalAssessments ? [["digital", "Assessment digitali"]] : []),
    ...(supportsFpc ? [["fpc", "FPC"]] : []),
  ];
  return (
    <>
      {!embedded && (
        <Link
          className="back-link"
          title={backLabel}
          href={backHref || `/${analysisSection(a, assets)}`}
        >
          ← Torna indietro
        </Link>
      )}
      {(!embedded || selectionControl) && (
        <div className="page-heading">
          <div>
            {selectionControl ||
              (embedded ? <h2>Valutazione</h2> : <h1>{a.name}</h1>)}
            {!embedded && <p>{a.scope}</p>}
            {a.sharedServiceIds && !embedded && (
              <p>
                {a.sharedServiceIds
                  .map((id) => assets.find((x) => x.id === id)?.name)
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          {!embedded && (
            <div className="assessment-actions">
              <button
                className="button secondary"
                onClick={() => {
                  const snapshot = a;
                  const bytes = exportAnalysis(snapshot, relatedGaps);
                  const url = URL.createObjectURL(
                    new Blob([new Uint8Array(bytes).buffer], {
                      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    }),
                  );
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `${a.id}-analisi-v${snapshot.version.replace(/[^a-zA-Z0-9.-]/g, "_")}.xlsx`;
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                Esporta Excel
              </button>
            </div>
          )}
        </div>
      )}
      <section
        className="evaluation-progress"
        aria-label="Avanzamento della valutazione"
      >
        <div>
          <strong>
            {definedReferences}/{referenceSummary.length}
          </strong>{" "}
          riferimenti definiti
          <span aria-hidden="true"> · </span>
          <strong>
            {summary.examined}/{summary.active}
          </strong>{" "}
          criteri valutati
        </div>
      </section>
      <div
        data-tour="analysis-tabs"
        className="evaluation-navigation evaluation-navigation-primary"
      >
        <div className="tabs" role="tablist" aria-label="Sezioni analisi">
          {sections.map(([key, label], index) => (
            <button
              key={key}
              id={`analysis-tab-${key}`}
              role="tab"
              aria-controls="analysis-section"
              aria-selected={tab === key}
              tabIndex={tab === key ? 0 : -1}
              className={tab === key ? "selected" : ""}
              onClick={() => setTab(key)}
              onKeyDown={(event) => {
                const next =
                  event.key === "ArrowRight"
                    ? (index + 1) % sections.length
                    : event.key === "ArrowLeft"
                      ? (index + sections.length - 1) % sections.length
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? sections.length - 1
                          : -1;
                if (next < 0) return;
                event.preventDefault();
                setTab(sections[next][0]);
                document
                  .getElementById(`analysis-tab-${sections[next][0]}`)
                  ?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="text-link analysis-archive-trigger"
          data-tour="archive"
          onClick={() => setArchive(true)}
        >
          Valutazioni salvate
        </button>
      </div>
      <div
        id="analysis-section"
        role="tabpanel"
        aria-labelledby={`analysis-tab-${tab}`}
        tabIndex={0}
      >
        {tab === "digital" && digitalAssessments}
        {tab === "evaluation" && (
          <ReferenceEvaluation
            key={id}
            onOpenDigital={
              digitalAssessments
                ? () => {
                    setTab("digital");
                    document.getElementById("analysis-tab-digital")?.focus();
                  }
                : undefined
            }
            assessment={a}
            checks={
              supportsFpc
                ? checks.filter((check) => !isFpcReference(check.requirementId))
                : checks
            }
            references={
              supportsFpc
                ? references.filter(
                    (reference) => !isFpcReference(reference.referenceId),
                  )
                : references
            }
            readOnly={readOnly}
            onEdit={(check, queue) => {
              setEditingQueue(
                queue.filter((c) => c.applicability === "Sì").map((c) => c.id),
              );
              setEditing(check);
            }}
          />
        )}
        {tab === "fpc" && supportsFpc && (
          <FpcPanel
            assessment={a}
            readOnly={readOnly}
            onEdit={(check, queue) => {
              setEditingQueue(
                queue.filter((c) => c.applicability === "Sì").map((c) => c.id),
              );
              setEditing(check);
            }}
          />
        )}
      </div>
      {archive && (
        <Modal
          title={`Valutazioni salvate · ${a.name}`}
          drawer
          onClose={() => setArchive(false)}
        >
          <div className="modal-body evidence-collection analysis-archive">
            <p>
              Criteri già valutati con motivazioni ed eventuali evidenze
              allegate.
            </p>
            {checks
              .filter((check) => check.outcome)
              .map((check) => (
                <article
                  className="panel evidence-collection-group"
                  key={check.id}
                >
                  <h3>
                    {criterion(check.criterionId)?.family}{" "}
                    {criterion(check.criterionId)?.code} ·{" "}
                    {criterion(check.criterionId)?.title}
                  </h3>
                  <Badge>{check.outcome!}</Badge>
                  <p className="session-hint">
                    {[
                      evaluationTable(check)
                        ? `${evaluationTable(check)} · tabella di corrispondenza tra requisiti normativi e criteri tecnici`
                        : null,
                      check.channel,
                      referenceCode(check.requirementId),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    {check.applicability === "No" ? " · Fuori perimetro" : ""}
                  </p>
                  <p>{check.note || "Motivazione non disponibile."}</p>
                  <EvidenceList items={check.attachments} compact />
                  {!check.attachments.length && (
                    <p className="session-hint">Nessun file o link allegato.</p>
                  )}
                  {check.evidence &&
                    !check.attachments.some(
                      (file) => file.name === check.evidence?.trim(),
                    ) &&
                    (isCodometroReferral(check.evidence) ? (
                      <CodometroAnalysisLink />
                    ) : (
                      <p>{check.evidence}</p>
                    ))}
                </article>
              ))}
            {!checks.some((check) => check.outcome) && (
              <Empty
                title="Nessun criterio valutato"
                text="I criteri salvati durante la valutazione saranno raccolti qui, insieme alle loro evidenze."
              />
            )}
          </div>
        </Modal>
      )}
      {editing && (
        <CheckEditor
          key={editing.id}
          assessment={a}
          check={editing}
          readOnly={readOnly}
          onClose={() => setEditing(null)}
          onNext={
            !readOnly &&
            editingQueue.indexOf(editing.id) >= 0 &&
            editingQueue.indexOf(editing.id) < editingQueue.length - 1
              ? () => {
                  const nextId =
                    editingQueue[editingQueue.indexOf(editing.id) + 1];
                  setEditing(checks.find((c) => c.id === nextId) || null);
                }
              : undefined
          }
        />
      )}
    </>
  );
}

function DigitalAssessmentEvaluation({ id }: { id: string }) {
  const { assessments } = useStore();
  const [editing, setEditing] = useState<Check | null>(null);
  const [queue, setQueue] = useState<string[]>([]);
  const assessment = assessments.find((item) => item.id === id);
  if (!assessment) return <Empty title="Assessment non disponibile" />;
  const readOnly = assessment.status === "Pubblicato";
  const position = editing ? queue.indexOf(editing.id) : -1;
  return (
    <>
      <ReferenceEvaluation
        assessment={assessment}
        checks={assessment.checks}
        references={assessment.references}
        readOnly={readOnly}
        initiallyOpen
        onEdit={(check, items) => {
          setQueue(
            items
              .filter((item) => item.applicability === "Sì")
              .map((item) => item.id),
          );
          setEditing(check);
        }}
      />
      {editing && (
        <CheckEditor
          key={editing.id}
          assessment={assessment}
          check={editing}
          readOnly={readOnly}
          onClose={() => setEditing(null)}
          onNext={
            !readOnly && position >= 0 && position < queue.length - 1
              ? () =>
                  setEditing(
                    assessment.checks.find(
                      (item) => item.id === queue[position + 1],
                    ) || null,
                  )
              : undefined
          }
        />
      )}
    </>
  );
}

export function DigitalAssessmentAccordions({
  items,
}: {
  items: Assessment[];
}) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <section
      className="digital-assessment-accordions"
      aria-label="Assessment digitali del servizio"
    >
      <p className="session-hint">
        Web, App iOS e App Android mantengono un’unica valutazione tra i servizi
        collegati.
      </p>
      {items.map((item) => {
        const progress = summarizeChecks(item.checks);
        return (
          <details
            className="digital-assessment-accordion panel"
            key={item.id}
            open={opened === item.id}
          >
            <summary
              onClick={(event) => {
                event.preventDefault();
                setOpened(opened === item.id ? null : item.id);
              }}
            >
              <strong>{item.name}</strong>
              <span>
                {progress.completed}/{progress.active} criteri valutati
              </span>
            </summary>
            {opened === item.id && (
              <div className="digital-assessment-body">
                <DigitalAssessmentEvaluation id={item.id} />
              </div>
            )}
          </details>
        );
      })}
    </section>
  );
}
