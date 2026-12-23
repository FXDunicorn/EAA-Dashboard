import {
  groupTechnicalChecks,
  isProductReferral,
  technicalChapter,
} from "../src/domain/evaluation-groups.ts";
import {
  workspaceMode,
  entityHome,
  dashboardHome,
  analysisHome,
  dashboardInterventions,
} from "../src/domain/workspace-navigation.ts";
import {
  assetsForArea,
  analysesForAssets,
  eaaAreas,
  dashboardSelection,
  analysisAreaIds,
  sharedServiceAnalyses,
} from "../src/domain/organization.ts";
import {
  exportAnalysis,
  exportAnalysisRecap,
} from "../src/domain/analysis-export.ts";
import {
  completeFpcChecks,
  fpcSource,
  isFpcReference,
} from "../src/domain/fpc.ts";
import test from "node:test";
import {
  dashboardTypes,
  dashboardAssetsForType,
  dashboardTypeForAsset,
} from "../src/domain/dashboard-filters.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  summarizeChecks,
  createManualGap,
  orderAnalyses,
  analysisBelongsToAsset,
  analysisHref,
  analysisSection,
  clusterAnalyses,
  matchesAnalysisScope,
  isOverdue,
  updateCheck,
  saveEvaluation,
  updateGapStatus,
  updateReference,
  publishAssessment,
  createRevision,
  syncGaps,
  validateCheck,
  type Check,
} from "../src/domain/model.ts";
import {
  assets,
  demoDate,
  assessments,
  componentTypes,
  gaps,
  usages,
  snapshots,
} from "./fixtures/demo-source.ts";
import {
  getReferenceCriteria,
  getCriterionReferences,
  getReference,
  groupAnalysisReferences,
} from "../src/domain/catalog.ts";
import {
  createChecklist,
  criterionLabel,
  serviceReferenceId,
} from "../src/domain/templates.ts";
const raw = JSON.parse(
  readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"),
);
const base: Check = {
  ...assessments[0].checks[0],
  outcome: "Conforme",
  note: "",
  evidence: null,
  attachments: [],
};
test("conteggi: esaminati, N/A e applicabilità non si confondono", () => {
  const s = summarizeChecks([
    base,
    { ...base, id: "2", outcome: "Non conforme" },
    { ...base, id: "3", outcome: "Non applicabile" },
    { ...base, id: "4", outcome: null },
    { ...base, id: "5", applicability: "No", outcome: null },
    { ...base, id: "6", applicability: "Da definire", outcome: null },
  ]);
  assert.equal(s.total, 6);
  assert.equal(s.active, 5);
  assert.equal(s.examined, 3);
  assert.equal(s.notApplicable, 1);
  assert.equal(s.pendingScope, 1);
  assert.equal(s.coverage, 60);
  assert.equal(s.conformity, 50);
  assert.equal(summarizeChecks([]).coverage, null);
});
test("Conto: tre assessment autonomi da 55 criteri sul solo III c", () => {
  const service = assessments.filter(
    (a) => a.assetId === "SRV-001" && a.channels[0] !== "Servizio",
  );
  assert.equal(service.length, 3);
  assert.deepEqual(
    new Set(service.map((a) => a.channels[0])),
    new Set(["Web", "iOS", "Android"]),
  );
  for (const a of service) {
    assert.equal(a.checks.length, 55);
    assert.equal(new Set(a.checks.map((c) => c.criterionId)).size, 55);
    assert.deepEqual(
      a.references.map((r) => r.referenceId),
      [serviceReferenceId],
    );
    assert.ok(a.checks.every((c) => c.channel === a.channels[0]));
  }
  const original = JSON.stringify(service[1]);
  updateCheck(service[0], { ...service[0].checks[0], outcome: "Conforme" });
  assert.equal(JSON.stringify(service[1]), original);
});
test("componenti: 221 valutazioni ciascuna, solo IV d, nessuna dipendenza", () => {
  assert.equal(usages.length, 0);
  assert.equal(componentTypes.length, 4);
  for (const a of assessments.filter((a) => a.assetId.startsWith("CMP"))) {
    assert.equal(a.checks.length, 221);
    for (const [channel, count] of [
      ["Trasversali UNI 5", 33],
      ["Web", 55],
      ["Documenti non Web", 55],
      ["Software non Web", 78],
    ] as const) {
      assert.equal(
        a.checks.filter((check) => check.channel === channel).length,
        count,
      );
    }
    assert.equal(new Set(a.checks.map((check) => check.id)).size, 221);
    assert.equal(a.references.length, 1);
    const r = getReference(a.references[0].referenceId)!;
    assert.equal(r.scope, "Componenti");
    assert.equal(
      r.code,
      "Allegato 1, Sezione IV, d) Servizi bancari per i consumatori",
    );
    assert.ok(a.checks.some((c) => c.criterionId === "uni-11.8.5"));
  }
});
test("modelli comuni riproducibili con esiti indipendenti e checklist prodotto completa", () => {
  const product = assets.find((a) => a.kind === "product")!;
  const first = createChecklist(product, "A"),
    second = createChecklist(product, "B");
  assert.ok(first.checks.length > 200);
  assert.deepEqual(
    first.checks.map((c) => [c.criterionId, c.channel, c.referenceIds]),
    second.checks.map((c) => [c.criterionId, c.channel, c.referenceIds]),
  );
  assert.ok(second.checks.every((c) => c.outcome === null));
  const productCodes = new Set(
    raw.criteria
      .filter((c: { sources: { file: string }[] }) =>
        c.sources.some((s) => s.file.includes("Prodotto_")),
      )
      .map((c: { id: string }) => c.id),
  );
  for (const definition of fpcSource.criteria)
    productCodes.add(definition.criterionId);
  assert.deepEqual(
    new Set(first.checks.map((c) => c.criterionId)),
    productCodes,
  );
  assert.equal(
    new Set(
      first.checks.map(
        (c) => c.requirementId + "|" + c.criterionId + "|" + c.channel,
      ),
    ).size,
    first.checks.length,
  );
});
test("FPC: undici criteri con spiegazioni, indipendenti per servizio e prodotto, senza esiti importati", () => {
  assert.equal(fpcSource.criteria.length, 11);
  assert.deepEqual(
    fpcSource.criteria.map((c) => c.code),
    Array.from({ length: 11 }, (_, i) => `4.2.${i + 1}`),
  );
  for (const kind of ["service", "product"] as const) {
    const asset = assets.find((a) => a.kind === kind)!;
    const checklist = createChecklist(asset, `FPC-${kind}`);
    const checks = checklist.checks.filter((c) =>
      isFpcReference(c.requirementId),
    );
    assert.equal(checks.length, 11);
    assert.ok(
      checks.every(
        (c) =>
          c.outcome === null &&
          c.applicability === "Da definire" &&
          !c.note &&
          !c.attachments.length,
      ),
    );
    for (const definition of fpcSource.criteria) {
      const check = checks.find(
        (c) => c.criterionId === definition.criterionId,
      )!;
      assert.ok(check);
      assert.equal(
        getReference(check.requirementId)?.code,
        definition.referenceCode,
      );
      assert.ok(definition.description.length > 60);
    }
    assert.equal(
      completeFpcChecks(checklist.checks, checklist.references, `FPC-${kind}`)
        .length,
      checklist.checks.length,
    );
    const analysis = {
      ...assessments.find((a) => a.assetId === asset.id)!,
      ...checklist,
    };
    const first = checks[0],
      second = checks[1];
    const updated = updateReference(analysis, {
      referenceId: first.requirementId,
      applicability: "Sì",
      note: "",
    });
    assert.equal(
      updated.checks.find((c) => c.id === first.id)?.applicability,
      "Sì",
    );
    assert.equal(
      updated.checks.find((c) => c.id === second.id)?.applicability,
      "Da definire",
    );
  }
});
test("ogni occorrenza del criterio ha un solo riferimento e applicabilità indipendente", () => {
  for (const a of assessments)
    for (const c of a.checks)
      assert.deepEqual(c.referenceIds, [c.requirementId]);
  const a = assessments[1];
  const first = a.checks.find((c) =>
    a.checks.some(
      (other) =>
        other.criterionId === c.criterionId &&
        other.channel === c.channel &&
        other.requirementId !== c.requirementId,
    ),
  )!;
  assert.ok(first);
  const other = a.checks.find(
    (c) =>
      c.criterionId === first.criterionId &&
      c.channel === first.channel &&
      c.requirementId !== first.requirementId,
  )!;
  const next = updateReference(a, {
    referenceId: first.requirementId,
    applicability: "No",
    note: "Fuori perimetro",
  });
  assert.equal(next.checks.find((c) => c.id === first.id)!.applicability, "No");
  assert.equal(next.checks.find((c) => c.id === other.id)!.applicability, "Sì");
  assert.equal(
    updateReference(a, { ...a.references[0], applicability: "No", note: "" })
      .references[0].applicability,
    "No",
  );
});
test("applicabilità esclusa conserva risultati ma li esclude dai conteggi", () => {
  const a = assessments[0];
  const next = updateReference(a, {
    referenceId: serviceReferenceId,
    applicability: "No",
    note: "Canale fuori perimetro",
  });
  assert.equal(summarizeChecks(next.checks).nonConformant, 0);
  assert.equal(summarizeChecks(next.checks).notApplicable, 0);
  assert.equal(next.checks[0].outcome, "Non conforme");
  assert.throws(
    () => updateCheck(next, { ...next.checks[0], outcome: "Conforme" }),
    /applicabile/,
  );
});
test("pubblicazione: nessuna pubblicazione incompleta, storico immutabile e nuova revisione", () => {
  const a = assessments[0];
  assert.throws(() => publishAssessment(a, "2026-10-26"), /Completa/);
  const completed = {
    ...a,
    checks: a.checks.map((c) => ({ ...c, outcome: "Conforme" as const })),
  };
  const published = publishAssessment(completed, "2026-10-26");
  assert.throws(
    () => updateCheck(published, published.checks[0]),
    /sola lettura/,
  );
  assert.throws(
    () => updateReference(published, published.references[0]),
    /sola lettura/,
  );
  const next = createRevision(published, "2026-10-27");
  assert.equal(next.version, "1.1");
  assert.equal(next.history[0].version, "1.0");
  const updated = updateCheck(next, {
    ...next.checks[0],
    outcome: "Non conforme",
  });
  assert.equal(updated.history[0].checks[0].outcome, "Conforme");
  assert.equal(published.checks[0].outcome, "Conforme");
});
test("esiti ammessi, motivazioni ed evidenze sicure", () => {
  assert.match(
    validateCheck({ ...base, outcome: "Non verificabile" as never })!,
    /non ammesso/,
  );
  assert.match(
    validateCheck({ ...base, outcome: "Non applicabile" })!,
    /motivazione/,
  );
  assert.match(
    validateCheck({
      ...base,
      attachments: [
        { id: "e", kind: "link", name: "x", url: "javascript:alert(1)" },
      ],
    })!,
    /HTTP/,
  );
  assert.equal(
    validateCheck({
      ...base,
      attachments: [
        { id: "e", kind: "link", name: "x", url: "https://example.org" },
      ],
    }),
    null,
  );
});
test("esempi iniziali e scenari mutui/investimenti, creazione manuale e nessun Gap automatico o duplicato", () => {
  assert.equal(gaps.length, 5);
  const a = assessments[0];
  const c = a.checks.find(
    (c) =>
      c.applicability === "Sì" &&
      c.outcome === "Non conforme" &&
      !gaps.some((g) => g.assessmentId === a.id && g.checkIds.includes(c.id)),
  )!;
  assert.equal(
    syncGaps(gaps, a, "2026-10-26", criterionLabel).length,
    gaps.length,
  );
  const created = createManualGap(gaps, a, c.id, "2026-10-26", criterionLabel, {
    action: "Correggere e verificare",
    owner: "Team prova",
  });
  assert.deepEqual(created.checkIds, [c.id]);
  assert.equal(created.action, "Correggere e verificare");
  assert.equal(created.owner, "Team prova");
  assert.throws(
    () =>
      createManualGap(
        [...gaps, created],
        a,
        c.id,
        "2026-10-26",
        criterionLabel,
        { action: "", owner: "" },
      ),
    /già collegato/,
  );
  assert.throws(
    () =>
      createManualGap(
        gaps,
        a,
        a.checks.find((c) => c.outcome === "Conforme")!.id,
        "2026-10-26",
        criterionLabel,
        { action: "", owner: "" },
      ),
    /non conforme/,
  );
});
test("Gap corretto passa in verifica, non si chiude automaticamente e si riapre se recidivo", () => {
  const a = assessments[0],
    g = gaps.find((g) => g.assessmentId === a.id)!;
  const fixed = updateCheck(a, {
    ...a.checks.find((c) => c.id === g.checkIds[0])!,
    outcome: "Conforme",
  });
  const next = syncGaps(gaps, fixed, "2026-10-26", criterionLabel);
  assert.equal(next.find((x) => x.id === g.id)!.status, "In verifica");
  assert.throws(() => updateGapStatus(g, "Chiuso"), /retest/);
  const closed = next.map((x) =>
    x.id === g.id ? { ...x, status: "Chiuso" as const, verified: true } : x,
  );
  const reopened = syncGaps(closed, a, "2026-10-26", criterionLabel);
  assert.equal(reopened.find((x) => x.id === g.id)!.status, "Da avviare");
  assert.equal(reopened.length, gaps.length);
  assert.equal(isOverdue({ ...g, due: "2026-10-20" }, "2026-10-26"), true);
  assert.equal(isOverdue({ ...g, due: "" }, "2026-10-26"), false);
});
test("catalogo: FK coerenti, nessun esito importato e provenienza bidirezionale", () => {
  const refs = new Set(raw.references.map((r: { id: string }) => r.id)),
    codes = new Set(raw.criteria.map((r: { id: string }) => r.id));
  assert.equal(codes.size, 258);
  for (const m of raw.mappings) {
    assert.ok(refs.has(m.referenceId));
    assert.ok(codes.has(m.criterionId));
    if (m.viaReferenceId) assert.ok(refs.has(m.viaReferenceId));
    assert.ok(m.sourceCell);
    assert.equal("outcome" in m, false);
  }
  assert.equal(getReferenceCriteria(serviceReferenceId).length, 78);
  assert.ok(
    getCriterionReferences("wcag-1.1.1").some(
      (r) => r.id === serviceReferenceId,
    ),
  );
  assert.deepEqual(
    new Set(getReferenceCriteria(serviceReferenceId)[0].contexts),
    new Set(["Web", "iOS", "Android", "ZB4"]),
  );
  for (const a of assessments)
    for (const c of a.checks) {
      assert.ok(codes.has(c.criterionId));
      assert.ok(c.referenceIds.every((id) => refs.has(id)));
    }
});
test("descrizioni testuali da celle esplicative, senza usare esiti o note come descrizione", () => {
  assert.equal(
    raw.criteria.filter((c: { description: string }) => c.description).length,
    226,
  );
  assert.ok(
    raw.criteria
      .find((c: { id: string }) => c.id === "wcag-1.1.1")
      .description.includes("alternativa testuale"),
  );
  for (const c of raw.criteria)
    for (const d of c.descriptions) {
      assert.match(d.cell, /^[NB]\d+$/);
      assert.ok(d.text);
    }
});
test("selezioni delle matrici e controlli diretti senza equivalenze inventate", () => {
  const zb1 = raw.references.find(
    (r: { sourceSheet: string; kind: string }) =>
      r.sourceSheet === "ZB1" && r.kind === "matrix",
  );
  assert.ok(
    getReferenceCriteria(zb1.id, true).length >
      getReferenceCriteria(zb1.id).length,
  );
  const b2 = raw.references.find(
    (r: { description: string; sourceSheet: string }) =>
      r.sourceSheet === "Servizio - Conto di Pagamento" &&
      r.description.includes("livello B2"),
  );
  assert.equal(getReferenceCriteria(b2.id, true).length, 0);
});
test("sottopunti dei terminali e Allegato 4 conservano la loro identità", () => {
  const terminal = raw.references.filter(
    (r: { sourceSheet: string; code: string }) =>
      r.sourceSheet === "Prodotto - Codometro" && /q\)/.test(r.code),
  );
  assert.ok(
    terminal.some((r: { description: string }) =>
      r.description.includes("cuffie"),
    ),
  );
  assert.ok(
    terminal.some((r: { description: string }) =>
      r.description.includes("tempo assegnato"),
    ),
  );
  assert.equal(
    raw.references.filter(
      (r: { sourceSheet: string; code: string }) =>
        r.sourceSheet === "Servizio - Conto di Pagamento" &&
        r.code === "Allegato 4",
    ).length,
    3,
  );
});
test("fonti Excel intatte e snapshot storici separati dagli esiti correnti", () => {
  for (const source of raw.sourceFiles) {
    const bytes = readFileSync(
      new URL("../references/" + source.name, import.meta.url),
    );
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      source.sha256,
    );
  }
  for (const s of snapshots)
    assert.equal(
      s.total,
      s.conformant +
        s.nonConformant +
        s.notApplicable +
        s.notVerifiable +
        s.pending,
    );
  assert.equal(snapshots.find((s) => s.name === "Componenti")!.pending, 444);
});

test("Conto: assessment generale autonomo con tutti i codici del file Servizio", () => {
  const original = assessments.find((a) => a.id === "ASM-007")!;
  const a = {
    ...original,
    references: original.references.map((r) => ({
      ...r,
      applicability:
        r.applicability === "Da definire" ? ("No" as const) : r.applicability,
    })),
  };
  assert.ok(a);
  assert.deepEqual(a.channels, ["Servizio"]);
  const expected = new Set(
    raw.criteria
      .filter((c: { sources: { file: string }[] }) =>
        c.sources.some((s) => s.file === "2026_09_EAA_Dashboard_v05.xlsx"),
      )
      .map((c: { id: string }) => c.id),
  );
  assert.equal(expected.size, 192);
  assert.deepEqual(new Set(a.checks.map((c) => c.criterionId)), expected);
  assert.ok(a.references.length > 1);
  assert.ok(
    a.checks.every(
      (c) =>
        c.channel !== "Web" && c.channel !== "iOS" && c.channel !== "Android",
    ),
  );
  assert.ok(
    !a.checks.some(
      (c) => c.source && c.referenceIds.includes(serviceReferenceId),
    ),
    "Le 55 verifiche del III c rimangono negli assessment digitali",
  );
  const before = JSON.stringify(assessments.find((a) => a.id === "ASM-001"));
  updateCheck(a, {
    ...a.checks.find((c) => c.applicability === "Sì")!,
    outcome: "Conforme",
  });
  assert.equal(
    JSON.stringify(assessments.find((a) => a.id === "ASM-001")),
    before,
  );
});

test("esiti Excel riconciliati, componenti vuote e nessuna duplicazione delle celle", () => {
  const service = assessments.filter((a) => a.assetId === "SRV-001");
  const sum = summarizeChecks(
    service.flatMap((a) => a.checks).filter((c) => c.source),
  );
  assert.equal(sum.active, 1053);
  assert.equal(sum.conformant, 364);
  assert.equal(sum.nonConformant, 263);
  assert.equal(sum.notApplicable, 408);
  assert.equal(sum.pending, 18);
  const product = summarizeChecks(
    assessments
      .find((a) => a.assetId === "PRD-001")!
      .checks.filter((c) => c.source),
  );
  assert.equal(product.active, 315);
  assert.equal(product.conformant, 56);
  assert.equal(product.nonConformant, 93);
  assert.equal(product.notApplicable, 157);
  assert.equal(product.pending, 9);
  const pc = assessments.find((a) => a.assetId === "PRD-001")!;
  assert.ok(
    pc.references.some((r) => r.outcome === "Non conforme" && r.source),
  );
  const components = assessments.filter(
    (a) => assets.find((x) => x.id === a.assetId)?.kind === "component",
  );
  assert.equal(components.length, 4);
  assert.equal(components.flatMap((a) => a.checks).length, 884);
  assert.ok(
    components.flatMap((a) => a.checks).every((c) => c.outcome === null),
  );
  assert.ok(!gaps.some((g) => components.some((a) => a.id === g.assessmentId)));
  for (const a of assessments) {
    assert.equal(
      new Set(
        a.checks
          .filter((c) => c.source)
          .map(
            (c) =>
              `${c.source!.file}|${c.source!.sheet}|${c.source!.cell}|${c.channel}`,
          ),
      ).size,
      a.checks.filter((c) => c.source).length,
    );
    for (const c of a.checks) {
      assert.ok(c.source?.sha256 || c.catalogSource?.sha256);
      if (c.source?.originalOutcome === "Non verificabile")
        assert.equal(c.outcome, null);
    }
  }
});
test("ordine comune e filtri di ambito includono solo le analisi corrette", () => {
  assert.deepEqual(
    orderAnalyses(assessments, assets).map((a) => a.id),
    [
      "ASM-007",
      "ASM-010",
      "ASM-011",
      "ASM-002",
      "ASM-003",
      "ASM-004",
      "ASM-008",
      "ASM-009",
      "ASM-001",
      "ASM-005",
      "ASM-006",
    ],
  );
  for (const [scope, ids] of [
    ["service", ["ASM-007", "ASM-010", "ASM-011"]],
    ["Web", ["ASM-001"]],
    ["app", ["ASM-005", "ASM-006"]],
    ["iOS", ["ASM-005"]],
    ["Android", ["ASM-006"]],
    ["product", ["ASM-002"]],
    ["component", ["ASM-003", "ASM-004", "ASM-008", "ASM-009"]],
  ] as [string, string[]][])
    assert.deepEqual(
      assessments
        .filter((a) => matchesAnalysisScope(a, assets, scope))
        .map((a) => a.id)
        .sort(),
      ids.sort(),
    );
});

test("ogni riferimento abilita i propri criteri senza attendere gli altri", () => {
  const asset = assets.find((a) => a.kind === "product")!,
    template = createChecklist(asset, "NEW");
  const a = { ...assessments[1], id: "NEW", ...template };
  assert.throws(
    () => updateCheck(a, { ...a.checks[0], outcome: "Conforme" }),
    /applicabile/,
  );
  const first = updateReference(a, {
    ...a.references.find((r) => r.referenceId === a.checks[0].requirementId)!,
    applicability: "Sì",
  });
  assert.ok(first.references.some((r) => r.applicability === "Da definire"));
  assert.equal(
    updateCheck(first, { ...first.checks[0], outcome: "Conforme" }).checks[0]
      .outcome,
    "Conforme",
  );
});
test("accordion raggruppati per riferimento senza perdere o duplicare verifiche", () => {
  for (const a of assessments) {
    const groups = groupAnalysisReferences(a.references, a.checks);
    assert.equal(groups.flatMap((g) => g.checks).length, a.checks.length);
    for (const g of groups)
      assert.ok(
        g.checks.every((c) =>
          g.decisions.some((d) => d.referenceId === c.requirementId),
        ),
      );
  }
  const a = assessments.find((a) => a.id === "ASM-007")!;
  assert.ok(
    groupAnalysisReferences(a.references, a.checks).some(
      (g) => g.decisions.length > 1,
    ),
  );
});

test("un Gap rimosso non viene rigenerato e non blocca una nuova creazione manuale", () => {
  const g = gaps[0],
    a = assessments.find((a) => a.id === g.assessmentId)!;
  const removed = gaps.map((x) =>
    x.id === g.id ? { ...x, deleted: true } : x,
  );
  const reconciled = syncGaps(removed, a, "2026-10-26", criterionLabel);
  assert.equal(reconciled.filter((g) => !g.deleted).length, gaps.length - 1);
  const next = createManualGap(
    removed,
    a,
    g.checkIds[0],
    "2026-10-26",
    criterionLabel,
    { action: "Nuovo intervento", owner: "Team" },
  );
  assert.notEqual(next.id, g.id);
  assert.deepEqual(next.checkIds, g.checkIds);
  assert.equal(
    a.checks.find((c) => c.id === g.checkIds[0])!.outcome,
    "Non conforme",
  );
});

test("Mutuo e Global Multimanager: esiti fittizi dichiarati e interventi coerenti", () => {
  for (const [assetId, name] of [
    ["SRV-002", "XME Mutuo"],
    ["SRV-003", "Global Multimanager"],
  ]) {
    const asset = assets.find((a) => a.id === assetId)!;
    assert.equal(asset.name, name);
    assert.equal(asset.kind, "service");
    const related = assessments.filter((a) => a.assetId === assetId);
    assert.equal(related.length, 1);
    assert.deepEqual(related[0].channels, ["Servizio"]);
    assert.ok(related[0].checks.length > 0);
    assert.equal(related[0].demoScenario, true);
    const sample = related[0].checks.filter((check) => check.outcome);
    assert.equal(sample.length, 4);
    assert.ok(
      sample.every(
        (check) =>
          check.note.includes("ESEMPIO FITTIZIO") &&
          !check.source?.originalOutcome,
      ),
    );
    const summary = summarizeChecks(related[0].checks);
    assert.equal(summary.conformant, 2);
    assert.equal(summary.nonConformant, 1);
    assert.equal(summary.notApplicable, 1);
    const intervention = gaps.find(
      (gap) => gap.assessmentId === related[0].id,
    )!;
    assert.ok(intervention);
    assert.ok(intervention.action.includes("ESEMPIO FITTIZIO"));
    assert.ok(
      intervention.checkIds.every((id) =>
        sample.some(
          (check) => check.id === id && check.outcome === "Non conforme",
        ),
      ),
    );
  }
  assert.equal(
    summarizeChecks(
      assessments
        .filter((a) => a.assetId === "SRV-001")
        .flatMap((a) => a.checks),
    ).nonConformant,
    263,
  );
});

test("assessment cross-servizio: un record per canale e nessun duplicato nei cluster", () => {
  const groups = clusterAnalyses(assessments, assets);
  assert.deepEqual(
    groups.map((g) => [g.label, g.items.length]),
    [
      ["Servizi", 3],
      ["Prodotti", 1],
      ["Componenti", 4],
      ["Assessment", 3],
    ],
  );
  assert.equal(
    new Set(groups.flatMap((g) => g.items.map((a) => a.id))).size,
    assessments.length,
  );
  for (const id of ["SRV-001", "SRV-002", "SRV-003"]) {
    const related = assessments.filter((a) => analysisBelongsToAsset(a, id));
    assert.equal(related.length, 4);
    assert.deepEqual(
      related.filter((a) => a.sharedServiceIds).map((a) => a.id),
      ["ASM-001", "ASM-005", "ASM-006"],
    );
  }
  const web = assessments.find((a) => a.id === "ASM-001")!;
  assert.ok(
    gaps.find((g) => g.assessmentId === web.id)!.assetIds.includes("SRV-002"),
  );
  assert.equal(assessments.filter((a) => a.channels[0] === "Web").length, 1);
});

test("III a rimanda al prodotto senza verifiche duplicate nel servizio", () => {
  const service = assessments.find((a) => a.id === "ASM-007")!;
  const groups = groupAnalysisReferences(service.references, service.checks);
  const referral = groups.find((g) => isProductReferral(g.reference.code))!;
  assert.ok(referral);
  assert.equal(referral.checks.length, 0);
  const before = summarizeChecks(service.checks);
  const changed = updateReference(service, {
    ...referral.decisions[0],
    applicability: "Sì",
  });
  assert.deepEqual(summarizeChecks(changed.checks), before);
  assert.ok(
    assets
      .find((a) => a.id === service.assetId)!
      .linkedProductIds!.includes("PRD-001"),
  );
  assert.ok(assessments.find((a) => a.id === "ASM-002")!.checks.length > 0);
});

test("sottogruppi ZB e capitoli conservano esiti indipendenti e combinazioni ammesse", () => {
  const service = assessments.find((a) => a.id === "ASM-007")!;
  const groups = groupAnalysisReferences(service.references, service.checks);
  const matrix = groups.find((g) =>
    g.checks.some(
      (c) => c.source?.sheet === "Tab. ZB4" && c.criterionId === "wcag-1.1.1",
    ),
  )!;
  const sections = groupTechnicalChecks(matrix.checks);
  const occurrences = sections
    .filter((g) => g.table === "ZB4")
    .flatMap((g) => g.checks.filter((c) => c.criterionId === "wcag-1.1.1"));
  assert.equal(occurrences.length, 3);
  assert.deepEqual(
    new Set(sections.filter((g) => g.table === "ZB4").map((g) => g.chapter)),
    new Set(["9", "10", "11"]),
  );
  const changed = updateCheck(service, {
    ...occurrences[0],
    outcome: "Conforme",
  });
  for (const other of occurrences.slice(1))
    assert.equal(
      changed.checks.find((c) => c.id === other.id)!.outcome,
      other.outcome,
    );
  for (const analysis of assessments) {
    assert.equal(
      new Set(analysis.checks.map((c) => c.id)).size,
      analysis.checks.length,
    );
    for (const c of analysis.checks.filter((c) => c.catalogSource)) {
      assert.equal(c.outcome, null);
      assert.equal(c.source, undefined);
      assert.equal(c.attachments.length, 0);
    }
  }
  const component = assessments.find((a) => a.id === "ASM-003")!;
  assert.deepEqual(
    groupTechnicalChecks(component.checks).map((g) => [
      g.chapter,
      g.checks.length,
    ]),
    [
      ["5", 33],
      ["9", 55],
      ["10", 55],
      ["11", 78],
    ],
  );
  const digital = groups.find(
    (g) => g.reference.code === "Allegato 1, Sezione III, c)",
  )!;
  assert.equal(digital.checks.length, 0); // Digital criteria belong only to their dedicated assessments.
});

test("valutazione e Gap: salvataggio atomico, aggiornamento senza duplicati e retest", () => {
  const source = assessments.find((a) => a.id === "ASM-007")!;
  const target = source.checks.find(
    (c) =>
      c.applicability === "Sì" && !gaps.some((g) => g.checkIds.includes(c.id)),
  )!;
  const a = updateReference(source, {
    ...source.references.find((r) => r.referenceId === target.requirementId)!,
    applicability: "Sì",
  });
  const c = a.checks.find((c) => c.id === target.id)!;
  const draft: Check = {
    ...c,
    outcome: "Non conforme",
    note: "Immagine senza testo alternativo.",
    evidence: "Verifica con screen reader.",
  };
  const input = {
    description: draft.note,
    action: "Inserire un’alternativa testuale.",
    owner: "Team Web",
    priority: "Alta" as const,
    due: "2026-12-01",
  };
  const before = JSON.stringify({ a, gaps });
  const withoutAction = saveEvaluation(
    a,
    gaps,
    draft,
    { ...input, action: "" },
    demoDate,
    criterionLabel,
  );
  assert.equal(withoutAction.gaps.length, gaps.length);
  assert.equal(
    withoutAction.assessment.checks.find((x) => x.id === c.id)!.outcome,
    "Non conforme",
  );
  assert.throws(
    () =>
      saveEvaluation(
        a,
        gaps,
        { ...draft, note: "   " },
        undefined,
        demoDate,
        criterionLabel,
      ),
    /motivazione/,
  );
  assert.throws(
    () =>
      saveEvaluation(
        a,
        gaps,
        { ...draft, outcome: null },
        undefined,
        demoDate,
        criterionLabel,
      ),
    /esito/,
  );
  assert.equal(JSON.stringify({ a, gaps }), before);
  const saved = saveEvaluation(a, gaps, draft, input, demoDate, criterionLabel);
  assert.equal(
    saved.assessment.checks.find((x) => x.id === c.id)!.outcome,
    "Non conforme",
  );
  const gap = saved.gaps.find((g) => g.checkIds.includes(c.id))!;
  assert.equal(saved.gaps.length, gaps.length + 1);
  assert.equal(gap.action, input.action);
  assert.equal(gap.description, input.description);
  assert.equal(gap.priority, "Alta");
  assert.equal(gap.due, "2026-12-01");
  const again = saveEvaluation(
    saved.assessment,
    saved.gaps,
    { ...draft, note: "Criticità aggiornata" },
    { ...input, description: "Criticità aggiornata", owner: "Team UX" },
    demoDate,
    criterionLabel,
  );
  assert.equal(again.gaps.length, saved.gaps.length);
  assert.equal(again.gaps.find((g) => g.id === gap.id)!.owner, "Team UX");
  const fixed = saveEvaluation(
    again.assessment,
    again.gaps,
    { ...draft, outcome: "Conforme" },
    undefined,
    demoDate,
    criterionLabel,
  );
  assert.equal(fixed.gaps.find((g) => g.id === gap.id)!.status, "In verifica");
  assert.throws(
    () =>
      saveEvaluation(
        a,
        gaps,
        draft,
        { ...input, due: "2026-02-30" },
        demoDate,
        criterionLabel,
      ),
    /Scadenza/,
  );
  assert.equal(JSON.stringify({ a, gaps }), before);
});

function readExportEntries(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const result = new Map<string, string>();
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const length = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const extra = view.getUint16(offset + 28, true);
    const decoder = new TextDecoder();
    const name = decoder.decode(
      bytes.slice(offset + 30, offset + 30 + nameLength),
    );
    const start = offset + 30 + nameLength + extra;
    result.set(name, decoder.decode(bytes.slice(start, start + length)));
    offset = start + length;
  }
  return result;
}

test("export Excel: revisione selezionata, tutti i criteri, Gap e allegati senza blob o formule attive", () => {
  const a = assessments.find((a) => a.id === "ASM-007")!;
  const exported = {
    ...a,
    version: "test-2.0",
    checks: a.checks.map((c, i) =>
      i
        ? c
        : {
            ...c,
            note: '=HYPERLINK("https://example.com","test") & <nota>',
            attachments: [
              {
                id: "local",
                kind: "image" as const,
                name: "prova.png",
                url: "blob:session-only",
              },
            ],
          },
    ),
  };
  const entries = readExportEntries(exportAnalysis(exported, gaps));
  const book = entries.get("xl/workbook.xml")!;
  for (const name of [
    "Riepilogo",
    "Riferimenti",
    "Criteri",
    "Evidenze",
    "Interventi",
  ])
    assert.ok(book.includes(`name="${name}"`));
  assert.ok(entries.get("xl/worksheets/sheet1.xml")!.includes("test-2.0"));
  const sheet = entries.get("xl/worksheets/sheet3.xml")!;
  assert.equal((sheet.match(/<row /g) || []).length, a.checks.length + 1);
  assert.ok(sheet.includes("&amp; &lt;nota&gt;"));
  assert.ok(!sheet.includes("<f>"));
  assert.ok(entries.get("xl/worksheets/sheet4.xml")!.includes("prova.png"));
  assert.ok(
    !entries.get("xl/worksheets/sheet4.xml")!.includes("blob:session-only"),
  );
  assert.equal(
    (entries.get("xl/worksheets/sheet5.xml")!.match(/<row /g) || []).length,
    gaps.filter((g) => g.assessmentId === a.id).length + 1,
  );
});

test("recap Excel: servizio e digitali distinti, senza duplicati e con esiti correnti", () => {
  const service = assessments.find((a) => a.id === "ASM-007")!;
  const digital = ["ASM-001", "ASM-005", "ASM-006"].map((id) =>
    assessments.find((a) => a.id === id)!,
  );
  const updated = {
    ...service,
    checks: service.checks.map((c, i) =>
      i
        ? c
        : {
            ...c,
            applicability: "No" as const,
            outcome: null,
            note: "Modifica corrente & nota",
            attachments: [
              {
                id: "published",
                kind: "image" as const,
                name: "foto.jpg",
                url: "/evidence/foto.jpg",
              },
            ],
          },
    ),
  };
  const included = [updated, ...digital];
  const before = JSON.stringify(included);
  const entries = readExportEntries(
    exportAnalysisRecap([...included, digital[0]], gaps, "https://example.com"),
  );
  const criteria = entries.get("xl/worksheets/sheet3.xml")!;
  assert.equal(
    (criteria.match(/<row /g) || []).length,
    included.reduce((n, a) => n + a.checks.length, 0) + 1,
  );
  assert.ok(criteria.includes("Modifica corrente &amp; nota"));
  assert.ok(criteria.includes("Escluso dalla valutazione"));
  for (const a of included) {
    assert.equal(
      (
        criteria.match(
          new RegExp(`<t xml:space="preserve">${a.id}</t>`, "g"),
        ) || []
      ).length,
      a.checks.length,
    );
    assert.ok(entries.get("xl/worksheets/sheet1.xml")!.includes(a.name));
  }
  const references = entries.get("xl/worksheets/sheet2.xml")!;
  assert.equal(
    (references.match(/<row /g) || []).length,
    included.reduce(
      (n, a) => n + groupAnalysisReferences(a.references, a.checks).length,
      0,
    ) + 1,
  );
  for (const label of [
    "Applicabile",
    "Esito registrato sul riferimento",
    "Conformi",
    "Non conformi",
    "Da valutare",
  ])
    assert.ok(references.includes(label));
  assert.ok(
    entries
      .get("xl/worksheets/sheet4.xml")!
      .includes("https://example.com/evidence/foto.jpg"),
  );
  assert.equal(JSON.stringify(included), before);
  assert.equal(
    [...entries.keys()].filter((name) =>
      /^xl\/charts\/chart\d+\.xml$/.test(name),
    ).length,
    5,
  );
  assert.ok(
    entries
      .get("xl/charts/chart3.xml")!
      .includes(`<c:v>${summarizeChecks(digital[0].checks).conformant}</c:v>`),
  );
  assert.ok(entries.get("xl/charts/chart3.xml")!.includes("$O$15:$O$18"));
  assert.ok(
    entries
      .get("xl/drawings/_rels/drawing1.xml.rels")!
      .includes("../charts/chart5.xml"),
  );
  assert.throws(() => exportAnalysisRecap([], gaps), /Nessuna analisi/);
});

test("recap dettagliato: totali riconciliati, provenienza, note normative, FPC e hyperlink sicuri", () => {
  const service = assessments.find((a) => a.id === "ASM-007")!;
  const first = service.checks[0];
  const current = {
    ...service,
    references: service.references.map((d) =>
      d.referenceId === first.requirementId
        ? { ...d, note: "Motivazione del riferimento" }
        : d,
    ),
    checks: service.checks.map((c, i) =>
      i
        ? c
        : {
            ...c,
            source: {
              file: "origine.xlsx",
              sheet: "Servizio",
              cell: "G12",
              sha256: "test",
              originalOutcome: "Conforme",
            },
            attachments: [
              {
                id: "published",
                kind: "pdf" as const,
                name: "prova.pdf",
                url: "/evidence/prova.pdf",
              },
              {
                id: "local",
                kind: "image" as const,
                name: "locale.png",
                url: "blob:local",
              },
            ],
          },
    ),
  };
  const entries = readExportEntries(
    exportAnalysisRecap([current], gaps, "https://example.com"),
  );
  const dashboard = entries.get("xl/worksheets/sheet1.xml")!;
  const cell = (address: string) =>
    dashboard
      .match(new RegExp(`<c r="${address}"[^>]*>(.*?)</c>`, "s"))?.[1]
      .match(/<v>(.*?)<\/v>/)?.[1];
  const totals = summarizeChecks(current.checks);
  assert.equal(Number(cell("G11")), totals.active);
  assert.equal(Number(cell("I11")), totals.completed);
  assert.equal(Number(cell("K11")), totals.pending);
  assert.deepEqual(
    ["O8", "O9", "O10", "O11"].map((address) => Number(cell(address))),
    [
      totals.conformant,
      totals.nonConformant,
      totals.notApplicable,
      totals.pending,
    ],
  );
  assert.ok(dashboard.includes('<drawing r:id="drawing"/>'));
  assert.ok(!dashboard.includes("<autoFilter"));
  assert.ok(entries.get("xl/charts/chart2.xml")!.includes("<c:doughnutChart>"));
  assert.ok(
    entries.get("[Content_Types].xml")!.includes("drawingml.chart+xml"),
  );
  const detail = entries.get("xl/worksheets/sheet3.xml")!;
  for (const text of [
    "Motivazione del riferimento",
    "origine.xlsx",
    "G12",
    "prova.pdf",
    "Dettaglio requisito",
    "Utilizzo non visivo",
  ])
    assert.ok(detail.includes(text), text);
  const links = entries.get("xl/worksheets/_rels/sheet4.xml.rels")!;
  assert.ok(
    links.includes(
      'Target="https://example.com/evidence/prova.pdf" TargetMode="External"',
    ),
  );
  assert.ok(!links.includes("blob:"));
  assert.ok(entries.get("xl/worksheets/sheet4.xml")!.includes("<hyperlinks>"));
  assert.ok(
    entries.get("xl/workbook.xml")!.includes('name="Informazioni analisi"'),
  );
  assert.ok(
    entries.get("xl/worksheets/sheet6.xml")!.includes("Versione oggetto"),
  );
});

test("navigazione analisi: contesto servizio/prodotto/componente e canali condivisi", () => {
  const cases = [
    ["ASM-007", "services", "/services/SRV-001?analysis=ASM-007"],
    ["ASM-002", "products", "/products/PRD-001?analysis=ASM-002"],
    ["ASM-003", "components", "/components/CMP-001?analysis=ASM-003"],
    ["ASM-001", "channels", "/channels?analysis=ASM-001"],
    ["ASM-005", "channels", "/channels?analysis=ASM-005"],
    ["ASM-006", "channels", "/channels?analysis=ASM-006"],
  ];
  for (const [id, section, href] of cases) {
    const a = assessments.find((a) => a.id === id)!;
    assert.equal(analysisSection(a, assets), section);
    assert.equal(analysisHref(a, assets), href);
    assert.ok(!analysisHref(a, assets).startsWith("/assessments"));
  }
});

test("Legal Entity e ambiti: isolamento, filtri e assessment condivisi senza doppio conteggio", () => {
  assert.equal(eaaAreas.length, 4);
  assert.deepEqual(assetsForArea(assets, "electronic-money"), []);
  for (const [area, serviceId] of [
    ["payment-accounts", "SRV-001"],
    ["consumer-credit", "SRV-002"],
    ["investments", "SRV-003"],
  ]) {
    const selected = assetsForArea(assets, area).filter(
      (asset) => asset.kind === "service",
    );
    assert.deepEqual(
      selected.map((asset) => asset.id),
      [serviceId],
    );
    const related = analysesForAssets(assessments, selected, assets);
    assert.equal(related.length, 4);
    assert.equal(new Set(related.map((analysis) => analysis.id)).size, 4);
    const summary = summarizeChecks(
      related.flatMap((analysis) => analysis.checks),
    );
    assert.equal(
      summary.active,
      summary.conformant +
        summary.nonConformant +
        summary.notApplicable +
        summary.pending,
    );
  }
  const all = assetsForArea(assets).filter((asset) => asset.kind === "service");
  const related = analysesForAssets(assessments, all, assets);
  assert.equal(related.length, 6); // 3 service analyses + 3 shared, not 12.
  const foreignAsset = {
    ...assets[0],
    id: "FOREIGN",
    legalEntityId: "another-entity",
  };
  assert.ok(
    !assetsForArea([...assets, foreignAsset]).some(
      (asset) => asset.id === "FOREIGN",
    ),
  );
  const sample = assessments.find((analysis) => analysis.id === "ASM-010")!;
  const selected = assetsForArea(assets, "consumer-credit").filter(
    (asset) => asset.kind === "service",
  );
  const before = summarizeChecks(
    analysesForAssets(assessments, selected, assets).flatMap(
      (analysis) => analysis.checks,
    ),
  );
  const nc = sample.checks.find((check) => check.outcome === "Non conforme")!;
  const changed = updateCheck(sample, { ...nc, outcome: "Conforme" });
  const after = summarizeChecks(
    analysesForAssets(
      assessments.map((analysis) =>
        analysis.id === sample.id ? changed : analysis,
      ),
      selected,
      assets,
    ).flatMap((analysis) => analysis.checks),
  );
  assert.equal(after.active, before.active);
  assert.equal(after.conformant, before.conformant + 1);
  assert.equal(after.nonConformant, before.nonConformant - 1);
});

test("sezioni: accesso diretto alla Dashboard dopo la Legal Entity e separazione delle attività operative", () => {
  assert.equal(workspaceMode("/"), "selection");
  assert.equal(workspaceMode("/login"), "selection");
  assert.equal(workspaceMode("/legal-entities"), "selection");
  assert.equal(workspaceMode(entityHome), "dashboard");
  assert.equal(workspaceMode(dashboardHome), "dashboard");
  assert.equal(workspaceMode(dashboardInterventions), "dashboard");
  assert.equal(workspaceMode(analysisHome), "analysis");
  for (const path of [
    "/services",
    "/services/SRV-001",
    "/products/PRD-001",
    "/components/CMP-001",
    "/channels",
    "/gaps/GAP-001",
  ])
    assert.equal(workspaceMode(path), "analysis");
});

test("dashboard aggregata: inclusioni esplicite, nessun duplicato e ambiti EAA dei servizi selezionati", () => {
  const gold = assets.find((asset) => asset.id === "SRV-001")!;
  const serviceAssets = assets.filter((asset) => asset.kind === "service");
  assert.deepEqual(
    dashboardSelection(assets, [gold], false, []).map((a) => a.id),
    [gold.id],
  );
  const combined = dashboardSelection(assets, serviceAssets, true, [
    "CMP-001",
    "CMP-002",
  ]);
  assert.equal(combined.filter((asset) => asset.id === "PRD-001").length, 1);
  assert.deepEqual(
    combined.filter((asset) => asset.kind === "component").map((a) => a.id),
    ["CMP-001", "CMP-002"],
  );
  const analyses = analysesForAssets(assessments, combined, assets);
  assert.equal(new Set(analyses.map((a) => a.id)).size, analyses.length);
  assert.equal(analyses.filter((a) => a.id === "ASM-001").length, 1);
  const web = assessments.find((a) => a.id === "ASM-001")!;
  assert.deepEqual(analysisAreaIds(web, assets, [gold]), ["payment-accounts"]);
  assert.deepEqual(
    new Set(analysisAreaIds(web, assets, serviceAssets)),
    new Set(["payment-accounts", "consumer-credit", "investments"]),
  );
  const product = assets.find((asset) => asset.id === "PRD-001")!;
  assert.deepEqual(
    dashboardSelection(assets, [product], true, ["CMP-001"]).map((a) => a.id),
    [product.id],
  );
});

test("dashboard: cinque tipologie di servizio, categorie distinte e nessuna modifica agli esiti", () => {
  const before = JSON.stringify({ assets, assessments });
  assert.deepEqual(
    dashboardTypes
      .filter((type) => type.kind === "service")
      .map((type) => type.label),
    [
      "Servizi bancari - Contratti di credito",
      "Servizi bancari - Servizi e attività di investimento",
      "Servizi bancari - Servizi di pagamento",
      "Servizi bancari - Servizi collegati al conto di pagamento",
      "Servizi di commercio elettronico",
    ],
  );
  assert.ok(!dashboardTypes.some((type) => type.label === "Servizi"));
  const cases = [
    ["credit-contracts", "SRV-002"],
    ["investment-services", "SRV-003"],
    ["payment-account-services", "SRV-001"],
  ];
  for (const [type, id] of cases) {
    const selected = dashboardAssetsForType(assets, type);
    assert.deepEqual(
      selected.map((asset) => asset.id),
      [id],
    );
    assert.equal(dashboardTypeForAsset(selected[0]), type);
    const analyses = analysesForAssets(assessments, selected, assets);
    for (const channel of ["ASM-001", "ASM-005", "ASM-006"])
      assert.equal(analyses.filter((a) => a.id === channel).length, 1);
  }
  assert.equal(dashboardAssetsForType(assets, "payment-services").length, 0);
  assert.equal(dashboardAssetsForType(assets, "e-commerce").length, 0);
  assert.equal(
    dashboardAssetsForType(assets, "product").length,
    assets.filter((asset) => asset.kind === "product").length,
  );
  assert.equal(dashboardAssetsForType(assets, "component").length, 4);
  const gold = assets.find((a) => a.id === "SRV-001")!;
  const explicit = { ...gold, serviceCategoryId: "payment-services" as const };
  assert.equal(
    dashboardAssetsForType([explicit], "payment-services").length,
    1,
  );
  assert.equal(
    dashboardAssetsForType([explicit], "payment-account-services").length,
    0,
  );
  assert.equal(
    dashboardAssetsForType(
      [{ ...gold, eaaAreaIds: ["electronic-money"] }],
      "payment-services",
    ).length,
    0,
  );
  assert.equal(JSON.stringify({ assets, assessments }), before);
});

test("analisi condivise: stessi record nei servizi e isolamento Legal Entity", () => {
  const gold = assets.find((a) => a.id === "SRV-001")!;
  const mutuo = assets.find((a) => a.id === "SRV-002")!;
  const first = sharedServiceAnalyses(gold, assets, assessments);
  const second = sharedServiceAnalyses(mutuo, assets, assessments);
  assert.deepEqual(first, second);
  assert.deepEqual(
    sharedServiceAnalyses(
      { ...gold, linkedProductIds: [], linkedFunctionIds: [] },
      assets,
      assessments,
    ),
    { digital: first.digital, products: [], functions: [] },
  );
  assert.equal(first.digital.length, 3);
  assert.equal(first.products.length, 1);
  assert.equal(first.functions.length, 4);
  assert.ok(first.products.every((a) => assessments.includes(a)));
  const foreignAsset = {
    ...assets.find((a) => a.id === "PRD-001")!,
    id: "foreign-product",
    legalEntityId: "other",
  };
  const foreignAnalysis = {
    ...first.products[0],
    id: "foreign-analysis",
    assetId: foreignAsset.id,
  };
  assert.deepEqual(
    sharedServiceAnalyses(
      gold,
      [...assets, foreignAsset],
      [...assessments, foreignAnalysis],
    ),
    first,
  );
  assert.deepEqual(
    sharedServiceAnalyses(
      assets.find((a) => a.kind === "product")!,
      assets,
      assessments,
    ),
    { digital: [], products: [], functions: [] },
  );
});

test("il caricamento XME lascia vuote le altre analisi e le nuove checklist", async () => {
  const initial = await import("../src/data/demo.ts");
  assert.equal(initial.gaps.length, 2);
  assert.equal(initial.assessments.length, assessments.length + 2);
  for (const analysis of initial.assessments.filter(
    (a) =>
      !["ASM-007", "ASM-001", "ASM-005", "ASM-006", "ASM-002"].includes(a.id),
  )) {
    assert.equal(analysis.status, "Bozza");
    assert.equal(analysis.history.length, 0);
    assert.ok(
      analysis.checks.every(
        (check) =>
          check.outcome === null &&
          check.applicability === "Da definire" &&
          !check.note &&
          !check.evidence &&
          (analysis.id === "ASM-002" || check.attachments.length === 0) &&
          !check.source,
      ),
    );
    assert.ok(
      analysis.references.every(
        (reference) =>
          !reference.outcome &&
          reference.applicability === "Da definire" &&
          !reference.note &&
          !reference.source &&
          !reference.originalOutcome,
      ),
    );
    assert.ok(analysis.checks.length > 0);
  }
  const fresh = createChecklist(
    initial.assets.find((a) => a.id === "SRV-001")!,
    "NEW",
    "Servizio",
  );
  assert.ok(fresh.checks.every((c) => c.outcome === null));
  assert.ok(fresh.references.every((r) => r.applicability === "Da definire"));
});

test("il reset degli esiti conserva tabella ZB e capitolo di ogni valutazione", async () => {
  const live = await import("../src/data/demo.ts");
  const service = live.assessments.find((a) => a.id === "ASM-007")!;
  const groups = groupAnalysisReferences(service.references, service.checks);
  const matrix = groups.find(
    (g) => g.reference.code === "Allegato 1, Sezione III, b), i)",
  )!;
  const sections = groupTechnicalChecks(matrix.checks);
  assert.deepEqual(
    sections
      .filter((g) => g.table === "ZB4")
      .map((g) => [g.chapter, g.checks.length]),
    [
      ["9", 20],
      ["10", 20],
      ["11", 20],
    ],
  );
  assert.equal(
    groups.find((g) => isProductReferral(g.reference.code))!.checks.length,
    0,
  );
});

test("XME: riconciliazione perimetro 865 e singoli canali senza duplicare le analisi condivise", async () => {
  const {
    assessments: live,
    assets: liveAssets,
    gaps: loadedGaps,
  } = await import("../src/data/demo.ts");
  const selected = live.filter((a) =>
    ["ASM-007", "ASM-001", "ASM-005", "ASM-006"].includes(a.id),
  );
  const total = summarizeChecks(selected.flatMap((a) => a.checks));
  assert.deepEqual(
    [
      total.examined,
      total.conformant,
      total.nonConformant,
      total.notApplicable,
      total.pending,
    ],
    [865, 309, 212, 344, 0],
  );
  for (const [channel, expected] of [
    ["Web", [32, 15, 8]],
    ["iOS", [28, 17, 10]],
    ["Android", [34, 11, 10]],
  ] as const) {
    const analyses = live.filter((a) => a.channels[0] === channel);
    assert.equal(analyses.length, 1);
    assert.deepEqual(analyses[0].sharedServiceIds, [
      "SRV-001",
      "SRV-002",
      "SRV-003",
    ]);
    const s = summarizeChecks(analyses[0].checks);
    assert.deepEqual(
      [s.conformant, s.nonConformant, s.notApplicable],
      expected,
    );
    assert.equal(analyses[0].checks.length, 55);
    for (const asset of liveAssets.filter((a) => a.kind === "service")) {
      assert.equal(
        sharedServiceAnalyses(asset, liveAssets, live).digital.find(
          (a) => a.channels[0] === channel,
        ),
        analyses[0],
      );
    }
  }
  assert.equal(loadedGaps.length, 2);
  for (const gap of loadedGaps) {
    assert.equal(gap.assessmentId, "ASM-007");
    assert.ok(gap.action.trim());
    assert.equal(gap.status, "Da avviare");
    assert.equal(
      selected
        .find((a) => a.id === gap.assessmentId)!
        .checks.find((c) => gap.checkIds.includes(c.id))!.outcome,
      "Non conforme",
    );
  }
});

test("XME: rispetta i nuovi header ZB5, l'applicabilità iniziale e i rimandi senza esiti inventati", async () => {
  const { assessments: live } = await import("../src/data/demo.ts");
  const service = live.find((a) => a.id === "ASM-007")!;
  const groups = groupAnalysisReferences(service.references, service.checks);
  const summarized = (
    await import("../src/domain/catalog.ts")
  ).summarizeReferenceDecisions(service.references);
  assert.equal(summarized.length, 31);
  assert.equal(summarized.filter((d) => d.applicability === "Sì").length, 15);
  assert.equal(summarized.filter((d) => d.applicability === "No").length, 16);
  const support = groups.find(
    (g) => g.reference.code === "Allegato 1, Sezione III",
  )!;
  assert.ok(support.decisions.every((d) => d.applicability === "Sì"));
  assert.equal(
    support.checks.filter((c) => c.technicalTable === "ZB4").length,
    15,
  );
  const payment = groups.find(
    (g) => g.reference.code === "Allegato 1, Sezione IV, d) i)",
  )!;
  assert.equal(payment.checks.length, 0);
  const zb5 = service.checks.filter((c) => c.technicalTable === "ZB5");
  assert.equal(zb5.length, 376);
  assert.ok(zb5.every((c) => c.applicability === "No"));
  const first = zb5.find((c) => c.source?.cell === "C5")!;
  assert.equal(
    getReference(first.requirementId)!.code,
    "Allegato 1, Sezione IV, f)(ii)",
  );
  assert.equal(first.criterionId, "wcag-1.1.1");
  assert.equal(first.outcome, "Non conforme");
  assert.equal(summarizeChecks(zb5).examined, 0);
  assert.ok(
    service.checks.every(
      (c) => !/Sezione III,?\s*c\)/i.test(getReference(c.requirementId)!.code),
    ),
  );
  assert.ok(
    service.checks
      .filter((c) => isFpcReference(c.requirementId))
      .every((c) => c.applicability === "No" && c.outcome === null),
  );
  for (const a of live.filter((a) =>
    ["ASM-007", "ASM-001", "ASM-005", "ASM-006"].includes(a.id),
  )) {
    assert.equal(new Set(a.checks.map((c) => c.id)).size, a.checks.length);
    assert.ok(
      a.checks
        .filter((c) => c.applicability === "Sì")
        .every((c) => c.outcome && c.note.trim()),
    );
    assert.equal(
      a.checks.filter((c) => c.attachments.length).length,
      a.id === "ASM-007" ? 3 : 0,
    );
    assert.ok(
      a.checks.every(
        (c) => c.source?.file === "EAA_Analisi_XMEContoGold (1).xlsx",
      ),
    );
  }
});

test("XME: allegati reali associati soltanto alle celle esplicite e modificabili", async () => {
  const { assessments: live } = await import("../src/data/demo.ts");
  const { validateCheck } = await import("../src/domain/model.ts");
  const { xmeEvidence } = await import("../src/domain/xme-evidence.ts");
  const service = live.find((a) => a.id === "ASM-007")!;
  for (const cell of ["G14", "G15", "G347"]) {
    const check = service.checks.find(
      (c) =>
        c.source?.sheet === "Servizio - XME Conto Gold" &&
        c.source.cell === cell,
    )!;
    assert.equal(check.attachments.length, 1);
    assert.equal(
      check.attachments[0].name,
      cell === "G347" ? "AssessmentWeb.zip" : "FilialeDigitale.jpeg",
    );
    assert.equal(validateCheck(check), null);
    assert.equal(
      xmeEvidence(
        { ...check.source!, sha256: "different-workbook" },
        check.criterionId,
        check.channel,
      ).length,
      0,
    );
    assert.equal(
      validateCheck({
        ...check,
        attachments: [
          { ...check.attachments[0], url: "/evidence/xme/nonexistent.jpeg" },
        ],
      }),
      "Evidenza locale non valida.",
    );
  }
  const { readFileSync } = await import("node:fs");
  const { createHash } = await import("node:crypto");
  const manifest = JSON.parse(
    readFileSync(
      new URL("../src/data/xme-evidence.json", import.meta.url),
      "utf8",
    ),
  );
  for (const file of manifest.files) {
    const bytes = readFileSync(
      new URL("../public" + file.url, import.meta.url),
    );
    assert.equal(bytes.length, file.size);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), file.sha256);
  }
});

test("Codometro: conserva 117 evidenze esplicite senza replicarle in ZB", async () => {
  const { assessments: live } = await import("../src/data/demo.ts");
  const { validateCheck, countEvidence } =
    await import("../src/domain/model.ts");
  const { readFileSync } = await import("node:fs");
  const { createHash } = await import("node:crypto");
  const product = live.find((a) => a.id === "ASM-002")!;
  const attached = product.checks.filter((c) => c.attachments.length);
  assert.equal(attached.length, 117);
  assert.ok(attached.every((c) => countEvidence(c) === 1));
  assert.equal(
    attached.reduce((n, c) => n + c.attachments.length, 0),
    117,
  );
  assert.ok(
    attached.every(
      (c) =>
        c.channel === "Prodotto" &&
        !c.technicalTable &&
        validateCheck(c) === null,
    ),
  );
  assert.deepEqual(
    Object.fromEntries(
      ["ManualeCodometro_1.pdf", "Codometro_video.MP4", "Codometro_1.JPG"].map(
        (name) => [
          name,
          attached.filter((c) => c.attachments[0].name === name).length,
        ],
      ),
    ),
    {
      "ManualeCodometro_1.pdf": 24,
      "Codometro_video.MP4": 87,
      "Codometro_1.JPG": 6,
    },
  );
  const manifest = JSON.parse(
    readFileSync(
      new URL("../src/data/codometro-evidence.json", import.meta.url),
      "utf8",
    ),
  );
  for (const a of manifest.associations) {
    assert.equal(
      product.checks.filter(
        (c) =>
          c.requirementId === a.requirementId &&
          c.criterionId === a.criterionId &&
          c.channel === a.channel &&
          !c.technicalTable,
      ).length,
      1,
    );
  }
  for (const file of manifest.files) {
    const bytes = readFileSync(
      new URL("../public" + file.url, import.meta.url),
    );
    assert.equal(bytes.length, file.size);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), file.sha256);
  }
});

test("Codometro: esiti del workbook aggiornato, matrici separate e nessun esito inventato", async () => {
  const { assessments: live, gaps } = await import("../src/data/demo.ts");
  const { applyCodometroResults } =
    await import("../src/domain/codometro-results.ts");
  const { readFileSync } = await import("node:fs");
  const snapshot = JSON.parse(
    readFileSync(
      new URL("../src/data/codometro-results.json", import.meta.url),
      "utf8",
    ),
  );
  const product = live.find((a) => a.id === "ASM-002")!;
  const counts = summarizeChecks(product.checks);
  assert.equal(product.checks.length, 441);
  assert.equal(counts.active, 315);
  assert.equal(counts.conformant, 57);
  assert.equal(counts.nonConformant, 103);
  assert.equal(counts.notApplicable, 155);
  assert.equal(counts.pending, 0);
  assert.equal(counts.excluded, 126);
  assert.equal(counts.coverage, 100);
  assert.equal(new Set(product.checks.map((c) => c.id)).size, 441);
  for (const record of snapshot.checks) {
    const matches = product.checks.filter(
      (c) =>
        c.source?.sheet === record.source.sheet &&
        c.source?.cell === record.source.cell,
    );
    assert.equal(matches.length, 1);
    assert.equal(matches[0].criterionId, record.criterionId);
    assert.equal(matches[0].outcome, record.outcome);
    assert.equal(matches[0].note, record.note);
    assert.equal(matches[0].source?.sha256, snapshot.sha256);
  }
  assert.deepEqual(
    ["ZB1", "ZB2"].map(
      (table) =>
        product.checks.filter((c) => c.technicalTable === table).length,
    ),
    [55, 91],
  );
  assert.ok(
    product.checks
      .filter((c) => isFpcReference(c.requirementId))
      .every((c) => c.applicability === "No" && c.outcome === null),
  );
  assert.equal(gaps.filter((g) => g.assessmentId === "ASM-002").length, 0);
  const service = live.find((a) => a.id === "ASM-007")!;
  assert.equal(applyCodometroResults(service), service);
  const fresh = createChecklist(
    { ...assets.find((a) => a.id === "PRD-001")!, id: "PRD-NEW" },
    "NEW-PRODUCT",
  );
  assert.ok(fresh.checks.every((c) => c.outcome === null));
});

test("filtro tecnico: mostra il capitolo richiesto senza modificare dati o conteggi", async () => {
  const { filterTechnicalChecks } =
    await import("../src/domain/evaluation-groups.ts");
  const { assessments: live } = await import("../src/data/demo.ts");
  for (const id of ["ASM-002", "ASM-007", "ASM-003"]) {
    const a = live.find((a) => a.id === id)!;
    const before = JSON.stringify(a);
    const totals = summarizeChecks(a.checks);
    assert.deepEqual(filterTechnicalChecks(a.checks, "all"), a.checks);
    for (const chapter of ["9", "10", "11"]) {
      const visible = filterTechnicalChecks(a.checks, chapter);
      assert.ok(visible.every((c) => technicalChapter(c) === chapter));
      assert.equal(
        visible.length,
        a.checks.filter((c) => technicalChapter(c) === chapter).length,
      );
    }
    assert.deepEqual(summarizeChecks(a.checks), totals);
    assert.equal(JSON.stringify(a), before);
  }
});

test("prodotti aggiuntivi vuoti e criteri digitali presenti solo nelle analisi digitali", async () => {
  const { assessments: live, assets } = await import("../src/data/demo.ts");
  assert.equal(assets.filter((a) => a.kind === "product").length, 3);
  for (const id of ["ASM-012", "ASM-013"]) {
    const a = live.find((a) => a.id === id)!;
    assert.ok(a.checks.length);
    assert.ok(a.checks.every((c) => !c.outcome && !c.attachments.length));
  }
  const service = createChecklist(
    assets.find((a) => a.id === "SRV-001")!,
    "TEST",
    "Servizio",
  );
  const catalog = JSON.parse(
    readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"),
  ) as { references: { id: string; code: string }[] };
  const digitalIds = new Set(
    catalog.references
      .filter((r) => /Sezione III,?\s*c\)/i.test(r.code))
      .map((r) => r.id),
  );
  assert.ok(!service.checks.some((c) => digitalIds.has(c.requirementId)));
});

// Import uses a cell fixture so changes to mapping/validation are exercised without the source Excel.
import { xmeWorkbookFixture } from "./fixtures/xme-workbook.ts";
import { applyXmeResults } from "../src/domain/xme-results.ts";
import { buildXmeImport, commitXmeImport } from "../src/domain/xme-import.ts";
import { sheetValue } from "../src/domain/xlsx-reader.ts";
const importAssessments = assessments.map(applyXmeResults);
const importInfo = {
  file: "XME Conto Gold - prova tecnica.xlsx",
  sha256: "f".repeat(64),
  date: "2026-12-01",
};

test("import Excel XME: stessi 1331 criteri, occorrenze distinte e conteggi noti", () => {
  const before = JSON.stringify(importAssessments);
  const plan = buildXmeImport(
    xmeWorkbookFixture(),
    importAssessments,
    importInfo,
  );
  assert.deepEqual(plan.errors, []);
  assert.equal(plan.rows.length, 4);
  assert.equal(
    plan.rows.reduce((n, r) => n + r.changed, 0),
    0,
  );
  assert.equal(plan.updates.flatMap((a) => a.checks).length, 1331);
  assert.equal(
    plan.rows.reduce((n, r) => n + r.checks, 0),
    865,
  );
  assert.equal(
    plan.rows.reduce((n, r) => n + r.pending, 0),
    0,
  );
  assert.equal(
    plan.rows.reduce((n, r) => n + r.nonConformant, 0),
    212,
  );
  assert.equal(plan.actionCount, 2);
  assert.equal(JSON.stringify(importAssessments), before);
  for (const a of plan.updates) {
    assert.equal(new Set(a.checks.map((c) => c.id)).size, a.checks.length);
    assert.ok(a.checks.every((c) => c.source?.file === importInfo.file));
  }
});

test("import Excel XME: riferimenti iniziali, celle unite, legacy e righe spostate", () => {
  const book = xmeWorkbookFixture();
  book.sheets["Servizio - XME Conto Gold"].cells.E13 = "No";
  book.sheets["WCAG - Web"].cells.C4 = "Non verificabile";
  const plan = buildXmeImport(book, importAssessments, importInfo);
  assert.deepEqual(plan.errors, []);
  assert.ok(plan.warnings.some((w) => w.includes("discordante")));
  assert.ok(plan.warnings.some((w) => w.includes("Da valutare")));
  assert.equal(
    plan.updates.find((a) => a.id === "ASM-001")!.checks[0].outcome,
    null,
  );
  assert.equal(
    plan.updates
      .find((a) => a.id === "ASM-007")!
      .references.find((r) => r.referenceId === "ref-cbbd43cec5731eb3")!
      .applicability,
    "Sì",
  );
  assert.equal(
    sheetValue(
      { cells: { C2: "Riferimento", C4: "" }, merges: ["C2:C5"], formulas: [] },
      "C4",
      true,
    ),
    "Riferimento",
  );
  book.sheets["WCAG - Web"].cells.A4 = "WCAG 9.9.9";
  assert.ok(
    buildXmeImport(book, importAssessments, importInfo).errors.some((e) =>
      e.includes("criterio diverso"),
    ),
  );
});

test("import XME precedente: righe UNI 11.8 assenti non recuperano esiti salvati", () => {
  const book = xmeWorkbookFixture();
  for (const [name, firstMissing] of [
    ["Tab. ZB4", 79],
    ["Tab. ZB5", 78],
  ] as const) {
    const sheet = book.sheets[name];
    for (const address of Object.keys(sheet.cells))
      if (Number(address.replace(/\D/g, "")) >= firstMissing)
        delete sheet.cells[address];
  }
  const plan = buildXmeImport(book, importAssessments, importInfo);
  assert.deepEqual(plan.errors, []);
  assert.equal(
    plan.rows.reduce((n, r) => n + r.pending, 0),
    5,
  );
  assert.equal(
    plan.rows.reduce((n, r) => n + r.completed, 0),
    860,
  );
  assert.ok(plan.warnings.some((w) => w.includes("11.8")));
  assert.ok(
    plan.updates
      .flatMap((a) => a.checks)
      .filter((c) => /^uni-11\.8\./.test(c.criterionId) && c.technicalTable)
      .every((c) => c.outcome === null),
  );
  book.sheets["Tab. ZB4"].cells.C79 = "Conforme";
  assert.ok(
    buildXmeImport(book, importAssessments, importInfo).errors.some((e) =>
      e.includes("criterio diverso"),
    ),
  );
});

test("import Excel XME: aggiornamento atomico e condiviso, originali e interventi conservati", () => {
  const book = xmeWorkbookFixture();
  book.sheets["WCAG - Web"].cells.C4 = "Conforme";
  const plan = buildXmeImport(book, importAssessments, importInfo);
  assert.deepEqual(plan.errors, []);
  const oldGaps = JSON.stringify(gaps);
  const committed = commitXmeImport(importAssessments, gaps, plan, false);
  assert.equal(JSON.stringify(gaps), oldGaps);
  assert.deepEqual(committed.gaps, gaps);
  assert.equal(
    committed.assessments.find((a) => a.id === "ASM-001")!.checks[0].outcome,
    "Conforme",
  );
  assert.deepEqual(
    committed.assessments.find((a) => a.id === "ASM-002"),
    importAssessments.find((a) => a.id === "ASM-002"),
  );
  assert.equal(
    committed.assessments.find((a) => a.id === "ASM-001")!.history.length,
    importAssessments.find((a) => a.id === "ASM-001")!.history.length + 1,
  );
  assert.throws(
    () => commitXmeImport(committed.assessments, gaps, plan, false),
    /cambiate/,
  );
  const changed = structuredClone(importAssessments);
  changed.find((a) => a.id === "ASM-007")!.checks[0].note =
    "Modifica successiva";
  assert.throws(() => commitXmeImport(changed, gaps, plan, false), /cambiate/);
});

test("import Excel XME: errori bloccano tutto, nuovi esiti non mappati e formule rifiutati", () => {
  const book = xmeWorkbookFixture();
  delete book.sheets.FPC;
  let plan = buildXmeImport(book, importAssessments, importInfo);
  assert.ok(plan.errors.some((e) => e.includes("FPC")));
  assert.throws(() => commitXmeImport(importAssessments, gaps, plan, false));
  const other = xmeWorkbookFixture();
  other.sheets["WCAG - App"].cells.C4 = "Forse";
  other.sheets["WCAG - App"].cells.A999 = "WCAG 2.4.99";
  other.sheets["WCAG - App"].cells.C999 = "Conforme";
  other.sheets["WCAG - Web"].formulas.push("C4");
  plan = buildXmeImport(other, importAssessments, importInfo);
  assert.ok(plan.errors.some((e) => e.includes("Forse")));
  assert.ok(plan.errors.some((e) => e.includes("non prevista")));
  assert.ok(plan.errors.some((e) => e.includes("formule")));
  assert.throws(() => commitXmeImport(importAssessments, gaps, plan, false));
});

test("dashboard Excel uses the three EAA templates and links only the selected files", async () => {
  const { exportDashboard } = await import("../src/domain/dashboard-export.ts");
  const { unzipSync, strFromU8 } = await import("fflate");
  const { assets, assessments, gaps } = await import("../src/data/demo.ts");
  const selected = assets.filter((a) =>
    ["SRV-001", "PRD-001", "CMP-003"].includes(a.id),
  );
  const data = structuredClone(
    analysesForAssets(assessments, selected, assets),
  );
  const component = data.find((a) => a.assetId === "CMP-003")!;
  for (const c of component.checks) {
    c.applicability = "Sì";
    c.outcome = "Conforme";
    c.note = "Test <&> 📝";
  }
  const load = async (kind: string) =>
    new Uint8Array(readFileSync("public/excel/" + kind + ".xlsx"));
  const download = await exportDashboard(
    selected,
    data,
    gaps,
    "https://example.com",
    load,
  );
  const files = unzipSync(download.bytes);
  assert.equal(download.name, "EAA_Dashboard.zip");
  assert.equal(Object.keys(files).length, 3);
  const sheet = (bytes: Uint8Array, n: number) =>
    strFromU8(unzipSync(bytes)["xl/worksheets/sheet" + n + ".xml"]);
  for (const [name, bytes] of Object.entries(files)) {
    const book = unzipSync(bytes);
    assert.ok(book["xl/charts/chart1.xml"]);
    assert.ok(book["xl/worksheets/view.xml"]);
    assert.match(sheet(bytes, 1), /<f[ >]/);
    const count = Object.keys(book)
      .filter((path) => /^xl\/worksheets\/sheet[2-7]\.xml$/.test(path))
      .reduce(
        (n, path) =>
          n +
          (
            strFromU8(book[path]).match(
              />(Conforme|Non conforme|Non applicabile)<\/t>/g,
            ) || []
          ).length,
        0,
      );
    if (name.includes("Servizio")) {
      const rels = strFromU8(book["xl/worksheets/_rels/sheet2.xml.rels"]);
      for (const other of Object.keys(files).filter((f) => f !== name))
        assert.ok(rels.includes(other));
      assert.equal(count, 865);
      assert.match(sheet(bytes, 1), /XME Conto Gold/);
    } else if (name.includes("Prodotto")) {
      assert.equal(count, 315);
      assert.match(sheet(bytes, 1), /Codometro/);
    } else {
      assert.equal(count, 221);
      assert.match(sheet(bytes, 4), /Test &lt;&amp;&gt; 📝/);
      assert.doesNotMatch(sheet(bytes, 2), /Test &lt;/);
    }
  }
  const single = await exportDashboard(
    [selected[0]],
    data.filter((a) => a.assetId === selected[0].id),
    gaps,
    "https://example.com",
    load,
  );
  assert.match(single.name, /\.xlsx$/);
  assert.doesNotMatch(sheet(single.bytes, 2), /linkI28|linkI3"/);
});

test("product dashboard includes pending references, G311:G315 and separate ZB1 checks", async () => {
  const { exportDashboard } = await import("../src/domain/dashboard-export.ts");
  const { unzipSync, strFromU8 } = await import("fflate");
  const { assets, assessments } = await import("../src/data/demo.ts");
  const product = assets.find((a) => a.id === "PRD-002")!;
  const analysis = structuredClone(
    assessments.find((a) => a.assetId === product.id)!,
  );
  const load = async () =>
    new Uint8Array(readFileSync("public/excel/product.xlsx"));
  const download = async () =>
    unzipSync(
      (
        await exportDashboard(
          [product],
          [analysis],
          [],
          "https://example.com",
          load,
        )
      ).bytes,
    );
  const book = await download();
  const dashboard = strFromU8(book["xl/worksheets/sheet1.xml"]);
  const view = strFromU8(book["xl/worksheets/view.xml"]);
  assert.match(
    dashboard,
    /TRIM\('Prodotto - Nome del prodotto'!\$E\$2\)&lt;&gt;"No"/,
  );
  assert.match(dashboard, /\$G\$311:\$G\$315/);
  assert.match(
    dashboard,
    /COUNTIF\('Vista dashboard'!\$H\$1:\$H\$10000,"ZB1"\)/,
  );
  assert.equal(view.match(/>ZB1<\/t>/g)?.length, 275);
  assert.match(view, /<v>716<\/v>/);
  const extra = analysis.checks.filter(
    (c) => c.technicalTable === "ZB1" && c.channel === "Criteri 10",
  );
  extra[0].applicability = "No";
  extra[1].applicability = "Sì";
  extra[1].outcome = "Non conforme";
  const updated = strFromU8((await download())["xl/worksheets/view.xml"]);
  assert.equal(updated.match(/>ZB1<\/t>/g)?.length, 274);
  assert.match(updated, /<v>715<\/v>/);
  assert.match(updated, />Non conforme<\/t>/);
});
