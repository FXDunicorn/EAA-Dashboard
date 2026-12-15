import { fpcSource, isFpcReference } from "@/domain/fpc";
import type { Assessment, Check } from "@/domain/model";
import { ReferenceEvaluation } from "./reference-evaluation";

export function FpcPanel({
  assessment,
  readOnly,
  onEdit,
}: {
  assessment: Assessment;
  readOnly: boolean;
  onEdit: (check: Check, queue: Check[]) => void;
}) {
  return (
    <section className="fpc-panel">
      <h3>Criteri funzionali di prestazione</h3>
      <p>
        {fpcSource.criteria.length} criteri UNI per le modalità d’uso del
        prodotto o del servizio. Indica l’applicabilità dei requisiti
        pertinenti, poi valuta i criteri associati.
      </p>
      <ReferenceEvaluation
        assessment={assessment}
        checks={assessment.checks.filter((check) =>
          isFpcReference(check.requirementId),
        )}
        references={assessment.references.filter((reference) =>
          isFpcReference(reference.referenceId),
        )}
        readOnly={readOnly}
        onEdit={onEdit}
      />
    </section>
  );
}
