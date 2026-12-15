import {
  summarizeChecks,
  type Check,
} from "@/domain/model";

export function DashboardOverview({
  checks,
  analysisCount,
}: {
  checks: Check[];
  analysisCount: number;
}) {
  const summary = summarizeChecks(checks);
  const total =
    summary.conformant + summary.notApplicable + summary.nonConformant;
  const formatPercentage = (value: number) =>
    total
      ? `${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format((value / total) * 100)}%`
      : "—";
  const items = [
    { label: "Conformi", value: summary.conformant, color: "#21836b" },
    {
      label: "Non applicabili",
      value: summary.notApplicable,
      color: "#7b8291",
    },
    { label: "Non conformi", value: summary.nonConformant, color: "#b74759" },
  ];
  let angle = 0;
  const segments = items.map((item) => {
    const start = angle;
    angle += total ? (item.value / total) * 360 : 0;
    return `${item.color} ${start}deg ${angle}deg`;
  });
  return (
    <div className="dashboard-results-layout">
      <section
        className="dashboard-results-card"
        aria-labelledby="criteria-overview-title"
      >
        <header className="dashboard-results-heading">
          <h2 id="criteria-overview-title">Esiti dei criteri</h2>
          <p>
            {analysisCount}{" "}
            {analysisCount === 1
              ? "analisi selezionata"
              : "analisi selezionate"}{" "}
            · {summary.active.toLocaleString("it-IT")} criteri in perimetro
          </p>
        </header>
        <div className="dashboard-results-content">
          <div
            className="dashboard-results-ring"
            role="img"
            aria-label={`${total} criteri valutati`}
            style={{
              background: total
                ? `conic-gradient(${segments.join(",")})`
                : "#e2e7e4",
            }}
          >
            <div>
              <strong>{total.toLocaleString("it-IT")}</strong>
              <span>criteri valutati</span>
            </div>
          </div>
          <dl className="dashboard-results-legend">
            {items.map((item, index) => (
              <div
                key={item.label}
                className={`dashboard-result-item result-${index}`}
              >
                <dt>
                  <i aria-hidden="true" style={{ background: item.color }} />
                  {item.label}
                </dt>
                <dd>
                  <strong style={{ color: item.color }}>
                    {formatPercentage(item.value)}
                  </strong>
                  <span>{item.value.toLocaleString("it-IT")} criteri</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="dashboard-results-pending">
          <strong>
            {summary.pending.toLocaleString("it-IT")} criteri da valutare
          </strong>
          <span>
            Percentuali sui criteri valutati; esclusi quelli da valutare e fuori
            perimetro.
          </span>
        </div>
        {!total && (
          <p className="overview-note">
            Nessun esito disponibile: la valutazione deve ancora essere
            completata.
          </p>
        )}
      </section>
    </div>
  );
}
