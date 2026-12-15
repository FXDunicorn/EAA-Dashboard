"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Modal } from "./ui";

const steps: { title: string; content: ReactNode }[] = [
  {
    title: "Scegli cosa analizzare",
    content: (
      <>
        <p>
          Apri <strong>Analisi</strong> e scegli il servizio, il prodotto o la
          funzionalità da valutare.
        </p>
        <ul>
          <li>
            <strong>Servizi:</strong> cerca l’offerta commerciale sotto il suo
            ambito EAA. Per esempio, XME Conto Gold si trova in Conti di
            pagamento.
          </li>
          <li>
            <strong>Prodotti:</strong> apri l’analisi dedicata, per esempio
            Codometro.
          </li>
          <li>
            <strong>Funzionalità trasversali:</strong> scegli Metodi di
            identificazione, Firme elettroniche, Sicurezza o Servizi di
            pagamento.
          </li>
        </ul>
        <p>
          Prima di compilare, identifica il percorso d’uso, i contenuti e i
          canali effettivamente esaminati: la presenza di un criterio nel
          catalogo non lo rende automaticamente applicabile.
        </p>
      </>
    ),
  },
  {
    title: "Indica l’applicabilità del riferimento",
    content: (
      <>
        <p>
          Nel tab <strong>Servizio</strong>, apri un riferimento normativo e
          leggine la descrizione. Poi compila{" "}
          <strong>Il requisito normativo è applicabile?</strong>.
        </p>
        <ul>
          <li>
            <strong>Sì:</strong> il requisito riguarda l’oggetto analizzato.
            Puoi valutare i criteri associati.
          </li>
          <li>
            <strong>No:</strong> l’intero blocco è escluso dalla valutazione.
            Non compilare i suoi criteri.
          </li>
          <li>
            <strong>Da definire:</strong> manca ancora la decisione. Non
            equivale a No.
          </li>
        </ul>
        <p>
          L’applicabilità riguarda il riferimento normativo; la conformità
          riguarda invece i singoli criteri. Puoi procedere un riferimento alla
          volta.
        </p>
      </>
    ),
  },
  {
    title: "Valuta i criteri associati",
    content: (
      <>
        <p>
          Nel blocco applicabile, premi <strong>Valuta</strong> accanto al
          criterio. Consulta la descrizione tecnica e le indicazioni su cosa
          valutare, quando disponibili.
        </p>
        <ul>
          <li>
            <strong>Conforme:</strong> la verifica dimostra che il criterio è
            rispettato nel contesto esaminato.
          </li>
          <li>
            <strong>Non conforme:</strong> il criterio non è rispettato, anche
            solo in parte.
          </li>
          <li>
            <strong>Non applicabile:</strong> quel singolo criterio non riguarda
            i contenuti o le condizioni presenti. Motiva la scelta.
          </li>
        </ul>
        <p>
          <strong>Esito e note/motivazione sono obbligatori</strong>, indicati
          con un asterisco. Descrivi ciò che hai verificato e perché hai scelto
          l’esito. Se la verifica non è conclusa, lascia il criterio Da
          valutare.
        </p>
        <div className="guide-example">
          <strong>Esempio di criticità</strong>
          <p>
            “Il pulsante per confermare il pagamento non ha un nome accessibile:
            chi usa lo screen reader non può identificarne la funzione.”
          </p>
        </div>
        <p>
          Usa <strong>Salva valutazione</strong> per chiudere il pannello,
          oppure <strong>Salva e passa al successivo</strong> per continuare con
          il criterio seguente.
        </p>
      </>
    ),
  },
  {
    title: "Aggiungi le evidenze",
    content: (
      <>
        <p>
          Nel pannello Valuta puoi allegare{" "}
          <strong>immagini, video, PDF o link</strong>. Aggiungi una descrizione
          che chiarisca cosa dimostra la prova e dove è stata rilevata.
        </p>
        <p>
          Per esempio, una schermata può indicare la pagina e il controllo
          interessato; un video può mostrare il percorso con tastiera o screen
          reader. Per un documento, specifica la pagina o la sezione esaminata.
        </p>
        <p>
          Premi <strong>Aggiungi link</strong> per inserire un indirizzo, quindi
          salva la valutazione. L’<strong>Valutazioni salvate</strong>{" "}
          dell’analisi raccoglie i file e i link salvati, associati ai
          rispettivi criteri.
        </p>
        <p>
          Gli allegati sono facoltativi. Le note restano necessarie anche quando
          alleghi una prova.
        </p>
      </>
    ),
  },
  {
    title: "Registra un eventuale intervento",
    content: (
      <>
        <p>
          Quando selezioni <strong>Non conforme</strong>, compare la sezione{" "}
          <strong>Intervento</strong>. Puoi compilarla nella stessa finestra.
        </p>
        <ul>
          <li>
            <strong>Intervento proposto:</strong> descrivi la soluzione,
            distinguendola dal problema riportato nelle note.
          </li>
          <li>
            <strong>Owner attività:</strong> indica la persona o il gruppo che
            se ne occupa.
          </li>
          <li>
            <strong>Priorità e scadenza:</strong> definisci urgenza e data
            prevista, quando disponibili.
          </li>
        </ul>
        <div className="guide-example">
          <strong>Esempio di intervento</strong>
          <p>
            “Assegnare al pulsante il nome accessibile ‘Conferma pagamento’ e
            verificare nuovamente il percorso con screen reader.”
          </p>
        </div>
        <p>
          L’intervento è facoltativo: se lasci vuota l’azione proposta, salvi
          soltanto la valutazione. Se la compili, il salvataggio crea o aggiorna
          l’intervento anche nella sezione <strong>Interventi</strong>.
        </p>
        <p>
          Da Interventi puoi aggiornare lo stato: Da avviare, In corso, In
          verifica, Chiuso o Sospeso. Prima di chiudere, documenta il retest.
          Cambiare lo stato dell’intervento non rende automaticamente conforme
          il criterio: aggiorna anche la valutazione dopo la verifica.
        </p>
      </>
    ),
  },
  {
    title: "Completa le analisi collegate",
    content: (
      <>
        <p>
          Nel servizio, il tab <strong>Assessment digitali</strong> contiene
          Web, App iOS e App Android. Apri l’accordion del canale e compila
          riferimento e criteri, valutando separatamente le due piattaforme App.
        </p>
        <p>
          Questi assessment sono unici e collegati a più servizi: modificare Web
          da XME Conto Gold aggiorna la stessa analisi consultata dagli altri
          servizi collegati.
        </p>
        <p>
          Il collegamento <strong>Prodotti e funzionalità collegati</strong>{" "}
          apre le analisi dedicate, disponibili anche nella pagina Analisi. Non
          crea copie e non trasferisce gli esiti all’analisi del servizio.
        </p>
        <p>
          Per le funzionalità trasversali, nella versione attuale dell’app,
          indica prima l’applicabilità del riferimento comune e poi valuta i
          criteri della funzione scelta.
        </p>
        <p>
          Le sigle ZB indicano le tabelle di associazione dei criteri. Nel
          pannello Valuta trovi quelle da cui deriva il criterio. Il tab FPC è
          previsto per servizi e prodotti; la sua compilazione è in attesa
          dell’integrazione del documento di riferimento.
        </p>
      </>
    ),
  },
  {
    title: "Controlla il riepilogo",
    content: (
      <>
        <p>
          Apri <strong>Dashboard</strong> per riepilogare lo stato dell’analisi.
          Nella prima tendina scegli la tipologia di servizio oppure Prodotti o
          Funzionalità trasversali. Nella seconda scegli tutti gli elementi
          della tipologia oppure un singolo elemento. Per i servizi puoi
          includere anche i prodotti collegati e le funzionalità trasversali.
        </p>
        <ul>
          <li>
            <strong>Riferimenti normativi:</strong> distinguono applicabili, non
            applicabili e ancora da definire.
          </li>
          <li>
            <strong>Esiti dei criteri:</strong> distinguono conformi, non
            conformi, non applicabili e da valutare.
          </li>
          <li>
            <strong>Analisi da completare:</strong> apre l’elenco delle analisi
            con decisioni o valutazioni mancanti.
          </li>
        </ul>
        <p>
          La copertura misura quante verifiche sono compilate, non il livello di
          conformità. Uno stesso criterio può avere più valutazioni per
          riferimento e canale; gli assessment collegati vengono inclusi una
          sola volta nel riepilogo selezionato.
        </p>
        <p>
          La Dashboard è di sola lettura. Per correggere o completare i dati,
          torna in Analisi o Interventi.
        </p>
        <div className="guide-example">
          <strong>Prima di terminare</strong>
          <p>
            Controlla applicabilità mancanti, criteri Da valutare, motivazioni,
            allegati e interventi aperti. In questa versione i dati e i file
            restano nella sessione: ricaricando la pagina, le modifiche si
            azzerano.
          </p>
        </div>
      </>
    ),
  },
];

export function PlatformGuide({
  onClose,
  onStartTour,
}: {
  onClose: () => void;
  onStartTour: () => void;
}) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus();
      previousStep.current = step;
    }
  }, [step]);
  return (
    <Modal title="Guida alla compilazione" onClose={onClose}>
      <div className="modal-body platform-guide">
        <div className="guide-mode-options">
          <div>
            <strong>Guida testuale</strong>
            <p>Leggi i passaggi e gli esempi qui sotto.</p>
          </div>
          <button
            type="button"
            className="button primary"
            onClick={onStartTour}
          >
            Avvia tour guidato
          </button>
        </div>
        <p className="guide-step-count">
          Passaggio {step + 1} di {steps.length}
        </p>
        <nav className="guide-index" aria-label="Passaggi del tutorial">
          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-label={`${index + 1}. ${item.title}`}
              aria-current={index === step ? "step" : undefined}
              onClick={() => setStep(index)}
            >
              {index + 1}
            </button>
          ))}
        </nav>
        <section aria-labelledby="guide-step-title">
          <h3 id="guide-step-title" ref={heading} tabIndex={-1}>
            {steps[step].title}
          </h3>
          <div className="guide-copy">{steps[step].content}</div>
        </section>
      </div>
      <div className="modal-footer guide-footer">
        <button type="button" className="button secondary" onClick={onClose}>
          Chiudi
        </button>
        <button
          type="button"
          className="button secondary"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          Precedente
        </button>
        <button
          type="button"
          className="button primary"
          onClick={() =>
            step === steps.length - 1 ? onClose() : setStep(step + 1)
          }
        >
          {step === steps.length - 1 ? "Termina guida" : "Successivo"}
        </button>
      </div>
    </Modal>
  );
}
