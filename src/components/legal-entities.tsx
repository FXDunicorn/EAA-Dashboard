import Image from "next/image";
import Link from "next/link";
import { Icon } from "./icons";

export function IntesaBrand() {
  return (
    <div className="entity-brand">
      <Image
        src="/branding/intesa-sanpaolo.svg"
        alt="Intesa Sanpaolo"
        width={356}
        height={40}
        priority
      />
      <span>Legal Entity · Intesa Sanpaolo</span>
    </div>
  );
}

export function LegalEntitySelection() {
  return (
    <div className="page-content entity-selection">
      <header className="entity-welcome">
        <div className="entity-platform-brand">
          <span className="entity-platform-symbol" aria-hidden="true">
            <Icon name="shield" size={24} />
          </span>
          <span>EAA Evaluation Platform</span>
        </div>
        <p className="entity-welcome-kicker">
          Il tuo spazio per l’accessibilità
        </p>
        <h1>Per quale società vuoi consultare o compilare le analisi?</h1>
        <p>
          Scegli la società (Legal Entity) per accedere alla sua dashboard e
          alle analisi di accessibilità.
        </p>
      </header>
      <div className="entity-grid">
        <Link
          aria-label="Apri Intesa Sanpaolo"
          href="/legal-entities/intesa-sanpaolo"
          className="panel entity-card entity-card-active"
        >
          <IntesaBrand />
          <h2>Intesa Sanpaolo</h2>
          <span className="entity-enter">
            Vai al progetto <span aria-hidden="true">→</span>
          </span>
        </Link>
        {[
          { name: "Fideuram", logo: "fideuram", width: 368, height: 57 },
          { name: "isybank", logo: "isybank", width: 516, height: 100 },
        ].map(({ name, logo, width, height }) => (
          <section
            key={name}
            className="panel entity-card entity-preview"
            aria-label={`${name} · Anteprima`}
          >
            <div className="entity-brand entity-preview-brand">
              <Image
                src={`/branding/${logo}.svg`}
                alt={name}
                width={width}
                height={height}
              />
              <span>Legal Entity · {name}</span>
            </div>
            <h2>{name}</h2>
            <p className="entity-preview-note">
              Anteprima · Non ancora disponibile
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
