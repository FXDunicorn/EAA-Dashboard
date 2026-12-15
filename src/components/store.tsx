"use client";
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import * as data from "@/data/demo";
import { validArea } from "@/domain/organization";
import {
  saveEvaluation as commitEvaluation,
  type EvaluationGapInput,
  updateReference,
  syncGaps,
  updateGapStatus,
  publishAssessment,
  createRevision,
  type Assessment,
  type Asset,
  type Check,
  type GapStatus,
  type Project,
  type ReferenceDecision,
  type Applicability,
  type Evidence,
} from "@/domain/model";
import { createChecklist, criterionLabel } from "@/domain/templates";
import { commitXmeImport, type XmeImportPlan } from "@/domain/xme-import";
function useDemoStore() {
  const [dashboardType, setDashboardType] = useState("");
  const [dashboardAsset, setDashboardAsset] = useState("all");
  const [state, setState] = useState(() => ({
    projects: data.projects,
    assets: data.assets,
    assessments: data.assessments,
    gaps: data.gaps,
  }));
  const [notice, setNoticeValue] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setNotice = useCallback((message: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNoticeValue(message);
    noticeTimer.current = message
      ? setTimeout(() => {
          setNoticeValue("");
          noticeTimer.current = null;
        }, 20_000)
      : null;
  }, []);
  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );
  const [lastDeletedId, setLastDeletedId] = useState<string | null>(null);
  const evidenceUrls = useRef<string[]>([]);
  useEffect(
    () => () => {
      evidenceUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  function changeAssessment(id: string, change: (a: Assessment) => Assessment) {
    const a = state.assessments.find((a) => a.id === id);
    if (!a) throw new Error("Analisi non trovata.");
    const updated = change(a);
    setState((previous) => ({
      ...previous,
      assessments: previous.assessments.map((a) => (a.id === id ? updated : a)),
      gaps: syncGaps(previous.gaps, updated, data.demoDate, criterionLabel),
    }));
  }
  function changeGap(
    id: string,
    status: GapStatus,
    action?: string,
    owner?: string,
  ) {
    const gap = state.gaps.find((g) => g.id === id);
    if (!gap) throw new Error("Intervento non trovato.");
    const a = state.assessments.find((a) => a.id === gap.assessmentId)!;
    const verified = gap.checkIds.every((id) => {
      const c = a.checks.find((c) => c.id === id);
      return (
        c?.applicability === "Sì" &&
        c.outcome === "Conforme" &&
        !!c.note.trim() &&
        (!!c.evidence?.trim() || !!c.attachments.length)
      );
    });
    const updated = updateGapStatus(
      {
        ...gap,
        verified,
        action: action ?? gap.action,
        owner: owner === undefined ? gap.owner : owner.trim() || "Da assegnare",
      },
      status,
    );
    setState((p) => ({
      ...p,
      gaps: p.gaps.map((g) =>
        g.id === id
          ? {
              ...updated,
              events: [
                ...g.events,
                {
                  date: data.demoDate,
                  label: `Stato aggiornato a ${status}${action !== undefined ? "; intervento proposto aggiornato" : ""}.`,
                },
              ],
            }
          : g,
      ),
    }));
    setNotice("Intervento aggiornato con successo.");
  }
  return {
    ...state,
    dashboardType,
    setDashboardType,
    dashboardAsset,
    setDashboardAsset,
    importXme(plan: XmeImportPlan, importActions: boolean) {
      const imported = commitXmeImport(
        state.assessments,
        state.gaps,
        plan,
        importActions,
      );
      setState((previous) => ({ ...previous, ...imported }));
      setNotice(
        "Excel importato: XME Conto Gold e assessment digitali aggiornati nella sessione.",
      );
    },
    saveLinkedProducts(serviceId: string, productIds: string[]) {
      const service = state.assets.find(
        (a) => a.id === serviceId && a.kind === "service",
      );
      if (!service) throw new Error("Servizio non trovato.");
      const ids = [...new Set(productIds)];
      if (
        ids.some(
          (id) =>
            !state.assets.some(
              (a) =>
                a.id === id &&
                a.kind === "product" &&
                a.legalEntityId === service.legalEntityId &&
                state.assessments.some((analysis) => analysis.assetId === a.id),
            ),
        )
      )
        throw new Error(
          "Seleziona un prodotto con un’analisi della stessa Legal Entity.",
        );
      setState((previous) => ({
        ...previous,
        assets: previous.assets.map((a) =>
          a.id === serviceId ? { ...a, linkedProductIds: ids } : a,
        ),
      }));
      setNotice("Prodotti collegati aggiornati con successo.");
    },
    gaps: state.gaps.filter((g) => !g.deleted),
    canUndoDeletion:
      !!lastDeletedId &&
      state.gaps.some((g) => g.id === lastDeletedId && g.deleted),
    deleteGap(id: string) {
      if (!state.gaps.some((g) => g.id === id && !g.deleted))
        throw new Error("Intervento non trovato.");
      setState((p) => ({
        ...p,
        gaps: p.gaps.map((g) =>
          g.id === id
            ? {
                ...g,
                deleted: true,
                events: [
                  ...g.events,
                  {
                    date: data.demoDate,
                    label: "Intervento rimosso dal registro nella sessione.",
                  },
                ],
              }
            : g,
        ),
      }));
      setLastDeletedId(id);
      setNotice("Intervento eliminato dal registro.");
    },
    undoDeleteGap() {
      const gap = state.gaps.find((g) => g.id === lastDeletedId && g.deleted);
      if (!gap) return;
      if (
        state.gaps.some(
          (g) =>
            !g.deleted &&
            g.assessmentId === gap.assessmentId &&
            g.checkIds.some((id) => gap.checkIds.includes(id)),
        )
      ) {
        setNotice("Esiste già un intervento attivo per questo criterio.");
        return;
      }
      setState((p) => ({
        ...p,
        gaps: p.gaps.map((g) =>
          g.id === gap.id ? { ...g, deleted: false } : g,
        ),
      }));
      setLastDeletedId(null);
      setNotice("Intervento ripristinato.");
    },
    notice,
    setNotice,
    addEvidence(file: File): Evidence {
      const kind = file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
          ? "video"
          : file.type === "application/pdf"
            ? "pdf"
            : null;
      if (!kind) throw new Error("Seleziona immagini, video o PDF.");
      const url = URL.createObjectURL(file);
      evidenceUrls.current.push(url);
      return {
        id: crypto.randomUUID(),
        name: file.name,
        kind,
        url,
        size: file.size,
      };
    },
    addProject(input: Pick<Project, "name" | "description" | "owner">) {
      const id = `PRJ-${String(state.projects.length + 1).padStart(3, "0")}`;
      setState((p) => ({
        ...p,
        projects: [
          ...p.projects,
          {
            ...input,
            id,
            date: "2026-12-31",
            status: "Pianificato",
            color: "purple",
          },
        ],
      }));
      setNotice("Progetto creato.");
      return id;
    },
    addAssessment(
      input: Pick<Assessment, "name" | "assetId" | "projectId"> & {
        channel?: string;
      },
    ) {
      const asset = state.assets.find((a) => a.id === input.assetId);
      if (!asset || !asset.projectIds.includes(input.projectId))
        throw new Error("Scegli un progetto associato all’oggetto.");
      if (
        asset.kind === "service" &&
        !["Servizio", "Web", "iOS", "Android"].includes(input.channel || "")
      )
        throw new Error("Scegli il tipo di analisi.");
      if (asset.kind === "service" && input.channel !== "Servizio") {
        const shared = state.assessments.find(
          (a) => a.sharedServiceIds && a.channels[0] === input.channel,
        );
        if (shared) {
          setState((p) => ({
            ...p,
            assessments: p.assessments.map((a) =>
              a.id === shared.id
                ? {
                    ...a,
                    sharedServiceIds: [
                      ...new Set([...(a.sharedServiceIds || []), asset.id]),
                    ],
                  }
                : a,
            ),
          }));
          setNotice("Assessment condiviso collegato al servizio.");
          return shared.id;
        }
      }
      const id = `ASM-${String(state.assessments.length + 1).padStart(3, "0")}`;
      const created: Assessment = {
        ...input,
        id,
        assetVersion: asset.version,
        version: "1.0",
        status: "Bozza",
        date: data.demoDate,
        owner: asset.owner,
        channels:
          asset.kind === "service"
            ? [input.channel!]
            : [asset.kind === "component" ? "Componente" : "Prodotto"],
        scope:
          asset.kind === "service"
            ? input.channel === "Servizio"
              ? "Riferimenti e criteri generali del servizio"
              : "Allegato 1, Sezione III, c)"
            : asset.kind === "component"
              ? "Allegato 1, Sezione IV, d)"
              : "Checklist prodotto",
        ...createChecklist(asset, id, input.channel),
        history: [],
      };
      setState((p) => ({ ...p, assessments: [...p.assessments, created] }));
      setNotice("Analisi creata con la checklist completa.");
      return id;
    },
    addAssetAndAnalyses(input: {
      name: string;
      kind: "service" | "product" | "component";
      categoryId?: string;
      projectId: string;
      owner: string;
      channels: string[];
      eaaAreaId?: string;
    }) {
      if (
        !input.name.trim() ||
        (input.kind === "component"
          ? !data.componentTypes.some((type) => type.id === input.categoryId)
          : !validArea(input.eaaAreaId)) ||
        !state.projects.some((p) => p.id === input.projectId)
      )
        throw new Error(
          "Inserisci il nome e scegli un ambito EAA o una categoria valida.",
        );
      const prefix =
        input.kind === "service"
          ? "SRV"
          : input.kind === "product"
            ? "PRD"
            : "CMP";
      const assetId = `${prefix}-${String(Math.max(0, ...state.assets.filter((a) => a.kind === input.kind).map((a) => Number(a.id.split("-")[1]))) + 1).padStart(3, "0")}`;
      const asset: Asset = {
        legalEntityId: "intesa-sanpaolo",
        eaaAreaIds: input.kind === "component" ? undefined : [input.eaaAreaId!],
        categoryId: input.kind === "component" ? input.categoryId : undefined,
        id: assetId,
        name: input.name.trim(),
        kind: input.kind,
        owner: input.owner.trim() || "Da assegnare",
        description: "Ambito da definire",
        version: "1.0",
        channels:
          input.kind === "service"
            ? ["Servizio", "Web", "iOS", "Android"]
            : input.kind === "component"
              ? ["Componente"]
              : ["Prodotto"],
        projectIds: [input.projectId],
        source:
          "Creato nella sessione; checklist comune, senza esiti precompilati.",
      };
      const modes =
        input.kind === "service"
          ? ["Servizio"]
          : input.kind === "component"
            ? ["Componente"]
            : ["Prodotto"];
      const serial = Math.max(
        0,
        ...state.assessments.map((a) => Number(a.id.split("-")[1])),
      );
      const created: Assessment[] = modes.map((channel, i) => {
        const id = `ASM-${String(serial + i + 1).padStart(3, "0")}`;
        return {
          id,
          name:
            input.kind === "service"
              ? `${asset.name} · ${channel === "iOS" || channel === "Android" ? "App " : ""}${channel}`
              : asset.name,
          assetId,
          assetVersion: asset.version,
          projectId: input.projectId,
          status: "Bozza",
          version: "1.0",
          date: data.demoDate,
          owner: asset.owner,
          channels: [channel],
          scope: "Nuova analisi: applicabilità da definire",
          ...createChecklist(asset, id, channel),
          history: [],
        };
      });
      setState((p) => ({
        ...p,
        assets: [...p.assets, asset],
        assessments: [
          ...p.assessments.map((a) =>
            input.kind === "service" && a.sharedServiceIds
              ? { ...a, sharedServiceIds: [...a.sharedServiceIds, assetId] }
              : a,
          ),
          ...created,
        ],
      }));
      setNotice("Nuovo elemento e analisi creati. Nessun esito copiato.");
      return { assessment: created[0], asset };
    },
    saveEvaluation(id: string, check: Check, input?: EvaluationGapInput) {
      const current = state.assessments.find((a) => a.id === id);
      if (!current) throw new Error("Analisi non trovata.");
      const result = commitEvaluation(
        current,
        state.gaps,
        check,
        input,
        data.demoDate,
        criterionLabel,
      );
      setState((p) => ({
        ...p,
        assessments: p.assessments.map((a) =>
          a.id === id ? result.assessment : a,
        ),
        gaps: result.gaps,
      }));
      setNotice(
        check.outcome === "Non conforme" && input?.action.trim()
          ? "Valutazione e intervento salvati con successo."
          : "Valutazione salvata con successo.",
      );
    },
    saveReferences(
      id: string,
      referenceIds: string[],
      applicability: Applicability,
    ) {
      changeAssessment(id, (a) =>
        a.references
          .filter((r) => referenceIds.includes(r.referenceId))
          .reduce(
            (current, r) => updateReference(current, { ...r, applicability }),
            a,
          ),
      );
      setNotice("Applicabilità aggiornata con successo.");
    },
    saveReference(id: string, decision: ReferenceDecision) {
      changeAssessment(id, (a) => updateReference(a, decision));
      setNotice("Applicabilità aggiornata con successo.");
    },
    publish(id: string) {
      changeAssessment(id, (a) => publishAssessment(a, data.demoDate));
      setNotice("Revisione pubblicata in sola lettura.");
    },
    newRevision(id: string) {
      changeAssessment(id, (a) => createRevision(a, data.demoDate));
      setNotice("Nuova revisione creata.");
    },
    saveGapStatus(id: string, status: GapStatus) {
      changeGap(id, status);
    },
    saveGap(
      id: string,
      input: { status: GapStatus; action: string; owner?: string },
    ) {
      changeGap(id, input.status, input.action, input.owner);
    },
  };
}
type Store = ReturnType<typeof useDemoStore>;
const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const store = useDemoStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("DemoProvider mancante");
  return store;
}
