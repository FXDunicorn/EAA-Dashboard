import Link from "next/link";
import {
  analysisHref,
  summarizeChecks,
  type Assessment,
  type Asset,
  type Check,
} from "@/domain/model";

function EvaluatedOutcomePie({
  title,
  checks,
  href,
}: {
  title: string;
  checks: Check[];
  href?: string;
}) {
  const summary = summarizeChecks(checks);
  const items = [
    { label: "Conformi", count: summary.conformant, color: "#21836b" },
    { label: "Non conformi", count: summary.nonConformant, color: "#b74759" },
    {
      label: "Non applicabili",
      count: summary.notApplicable,
      color: "#7b8291",
    },
  ];
  const total = items.reduce((sum, item) => sum + item.count, 0);
  let angle = 0;
  const segments = items.map((item) => {
    const start = angle;
    angle += total ? (item.count / total) * 360 : 0;
    return `${item.color} ${start}deg ${angle}deg`;
  });
  const percentage = (value: number) =>
    total
      ? `${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format((value / total) * 100)}%`
      : "—";
  return (
    <section className="assessment-pie-card" aria-label={title}>
      <header>
        <h3>{title}</h3>
        {href && (
          <Link className="text-link" href={href} aria-label={`Apri ${title}`}>
            Apri analisi →
          </Link>
        )}
      </header>
      <p className="assessment-pie-total">
        <strong>{total.toLocaleString("it-IT")}</strong>{" "}
        {total === 1 ? "criterio valutato" : "criteri valutati"}
      </p>
      <div
        className={`assessment-outcome-pie${total ? "" : " is-empty"}`}
        aria-hidden="true"
        style={
          total
            ? { background: `conic-gradient(${segments.join(", ")})` }
            : undefined
        }
      >
        {!total && <span>Da valutare</span>}
      </div>
      <dl className="assessment-pie-legend">
        {items.map((item) => (
          <div key={item.label}>
            <dt>
              <i aria-hidden="true" style={{ background: item.color }} />
              {item.label}
            </dt>
            <dd>
              <strong>{item.count.toLocaleString("it-IT")}</strong>
              <span>{percentage(item.count)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="assessment-pie-pending">
        {total
          ? `${summary.pending.toLocaleString("it-IT")} ${summary.pending === 1 ? "criterio ancora da valutare" : "criteri ancora da valutare"}`
          : "Nessun criterio ancora valutato."}
      </p>
    </section>
  );
}

export function AssessmentOutcomeCharts({
  assessments,
  assets,
  readOnly = false,
}: {
  readOnly?: boolean;
  assessments: Assessment[];
  assets: Asset[];
}) {
  const unique = [...new Map(assessments.map((a) => [a.id, a])).values()];
  const channels = [
    { channel: "Web", title: "WCAG Web — esiti dei criteri" },
    { channel: "iOS", title: "WCAG App iOS — esiti dei criteri" },
    { channel: "Android", title: "WCAG App Android — esiti dei criteri" },
  ].map((item) => ({
    ...item,
    analyses: unique.filter((a) => a.channels.includes(item.channel)),
  }));
  if (!channels.some((item) => item.analyses.length)) return null;
  return (
    <section
      className="assessment-outcomes"
      aria-labelledby="assessment-outcomes-title"
    >
      <div className="assessment-outcomes-heading">
        <h2 id="assessment-outcomes-title">Esiti degli assessment digitali</h2>
        <p>
          Le percentuali riguardano i criteri valutati. I criteri da valutare e
          quelli esclusi dalla valutazione sono esclusi dalle torte.
        </p>
      </div>
      <div className="assessment-pies-grid">
        {channels
          .filter((item) => item.analyses.length)
          .map((item) => (
            <EvaluatedOutcomePie
              key={item.channel}
              title={item.title}
              checks={item.analyses.flatMap((a) => a.checks)}
              href={
                readOnly
                  ? undefined
                  : item.analyses.length === 1
                    ? analysisHref(item.analyses[0], assets)
                    : "/channels"
              }
            />
          ))}
      </div>
    </section>
  );
}
