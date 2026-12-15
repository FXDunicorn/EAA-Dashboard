# Accessibility Management Platform — Project Plan

Data: 26 ottobre 2026. Stato: architettura generale confermata; realizzazione del primo MVP locale autorizzata.

**Perimetro corrente: sezione 24.** Le decisioni più recenti confermate dall’utente prevalgono sulle proposte precedenti: assessment autonomi, nessuna dipendenza servizio/prodotto/componenti, Gap automatici e allegati locali di sessione. Le sezioni precedenti conservano l’analisi e l’evoluzione delle decisioni.


**Integrazione Componenti — 26 ottobre 2026.** Le sezioni 1–12 conservano l’analisi iniziale; il perimetro funzionale è aggiornato secondo le decisioni confermate in sezione 17. Le sezioni 13–16 aggiungono l'analisi di `references/EAA_Dashboard_Componenti 14.46.10.xlsx` e aggiornano il modello e le pagine previste: introdurre Componenti come oggetti versionati, distinguendole dalle categorie e dalle checklist; gestire i loro utilizzi in prodotti/servizi e il riuso controllato degli assessment. I riferimenti nelle sezioni iniziali a «due Excel» o al file Componenti assente descrivono la situazione della prima analisi. A03 è ora aggiornata: il documento è disponibile, ma non contiene esiti compilati né implementazioni identificate. Restano validi gli snapshot precedenti. Il successivo via libera al primo MVP e le variazioni di perimetro sono registrati nella sezione 17.

## 1. Obiettivo e perimetro di questa fase

Trasformare il sistema Excel in una piattaforma per gestire più progetti, prodotti, servizi bancari, assessment, evidenze e Gap, conservando provenienza e storia delle valutazioni.

Stack previsto: **Next.js, TypeScript, Tailwind CSS**. Alla prima analisi questo documento conteneva soltanto progettazione; l’implementazione del primo MVP locale è stata successivamente autorizzata e documentata nella sezione 17. Gli Excel sono stati letti senza modificarli. La conferma ricevuta autorizza il perimetro locale descritto nella sezione 17; Supabase resta escluso.

### Fonti e metodo

| Sigla | File originale | Contenuto |
| --- | --- | --- |
| S | `references/2026_09_EAA_Dashboard_v05.xlsx` | Conto di pagamento, canali Web/iOS/Android, matrici ZB4/ZB5, FPC e dashboard servizio |
| P | `references/EAA_Prodotto_Codometro_Dashboard.xlsx` | Codometro, matrici ZB1/ZB2, FPC e dashboard prodotto |

Analizzati tutti i 12 fogli: celle valorizzate, intestazioni multilivello, formule anche condivise, valori memorizzati, convalide, celle unite, formattazioni condizionali, tabelle, nomi definiti, collegamenti e serie dei grafici. Tutti i fogli sono visibili. Non risultano macro VBA o parti PivotTable nei pacchetti XLSX. Le formule sono concentrate nelle due dashboard: **192 in S e 456 in P**.

Le 648 formule sono state valutate indipendentemente con le funzioni effettivamente utilizzate e confrontate con i valori salvati: nessuna discrepanza. Nessuna cella con tipo errore Excel è presente nei dati estratti. Questo controllo verifica la coerenza aritmetica dello stato attuale; non certifica la correttezza del perimetro normativo o la risposta a ogni modifica futura. Non è stato eseguito un ricalcolo nell'applicazione Microsoft Excel. Sono state renderizzate e ispezionate le sezioni principali di entrambe le dashboard.

Le dimensioni XML includono aree solo formattate: non vanno usate come conteggio dei record. I valori salvati costituiscono uno snapshot importato, non dati aggiornati in tempo reale.

Impronte SHA-256 degli originali:

```text
S: cfd3c097035d9a464216c77f1a1400caf01c449910729c2ca4c0d6b806c0c2b6
P: 1f2b4be4538896da357eac41a537ed630441760bfb03cbbb9dca63952e543c06
```

## 2. Inventario e struttura dei fogli

### 2.1 File S: servizio Conto di pagamento

| Foglio | Area con contenuti effettivi | Ruolo e struttura |
| --- | --- | --- |
| Dashboard servizio | fino a X132 | KPI, riferimenti, recap per sezione e canale, 192 formule, 6 grafici; dimensione XML A1:AK163 |
| Servizio - Conto di Pagamento | A1:O354 | Requisiti legali, applicabilità, criteri diretti e rimandi a ZB/assessment/prodotti; dimensione XML A1:O535 |
| Tab. ZB4 | A1:CT83 | 78 righe di criteri, da 6 a 83; 16 blocchi di valutazione a sei colonne; dimensione XML A1:CT409 |
| Tab. ZB5 | A1:BD82 | 78 righe di criteri, da 5 a 82; 9 blocchi a sei colonne; dimensione XML A1:BD216 |
| WCAG - Web | A1:H58 | 55 criteri, da 4 a 58; un esito per criterio Web; dimensione XML A1:I82 |
| WCAG - App | A1:N58 | Gli stessi 55 criteri, valutati separatamente per iOS e Android; dimensione XML A1:N82 |
| FPC | A1:O25 | Premessa Sezione VII e modalità d'uso collegate a UNI 4.2.1–4.2.11; dimensione XML A1:O175 |

Il foglio principale comprende anche valutazioni non riconducibili a una semplice checklist tecnica: linguaggio B2, informazioni sull'accessibilità e monitoraggio del servizio. Le righe possono essere intestazioni di requisito, verifiche puntuali o rimandi aggregati. Non equivalgono tutte a test atomici.

### 2.2 File P: prodotto Codometro

| Foglio | Area con contenuti effettivi | Ruolo e struttura |
| --- | --- | --- |
| Dashboard prodotto | fino a U89 | KPI, riferimenti applicabili, 456 formule e 1 grafico; dimensione XML A1:AC105 |
| Prodotto - Codometro | A1:O385 | Informazioni, interfaccia/funzionalità, hardware, terminale self-service e assistenza; dimensione XML A1:FZ535 |
| ZB1 | A1:T82 | 78 righe di criteri, da 5 a 82; tre blocchi Web/documento/software; dimensione XML A1:AK235 |
| ZB2 | A1:ED82 | 78 righe di criteri, da 5 a 82; 22 blocchi a sei colonne; dimensione XML A1:HM389 |
| FPC | A1:O25 | Stessa struttura funzionale del file S; una cella unita anomala B11:H11 |

Il Codometro combina hardware, software non Web, documentazione e servizi di supporto. Non va modellato come una sola applicazione Web o mobile.

### 2.3 Dizionario delle intestazioni

I fogli principali e FPC condividono questa struttura:

| Colonna | Intestazione | Interpretazione proposta |
| --- | --- | --- |
| A | Ambito | Categoria o contesto, non identificativo di progetto |
| B | Requisito | Famiglia funzionale o titolo del requisito |
| C | Riferimento Normativo | Localizzatore del requisito nella fonte legale |
| D | Dettaglio requisito | Testo del requisito legale; da versionare |
| E | Applicabilità del requisito | Decisione di applicabilità, con eventuale ereditarietà dal padre |
| F | Criteri UNI / WCAG | Criterio tecnico, insieme di criteri oppure istruzione di rimando |
| G | Conformità criteri UNI / WCAG | Esito della verifica, oppure sintesi manuale di un insieme |
| H | Note | Motivazione, contesto, limitazione o rimando |
| I | Evidenze | Nome file, URL, riferimento ad altra scheda o descrizione libera |
| J | Intervento | Azione proposta per il problema |
| K | Owner | Responsabile operativo |
| L | Data di scadenza | Data obiettivo della remediation |
| M | Stato di avanzamento | Stato del lavoro di remediation |
| N | Colonna che spiega il requisito tecnico | Spiegazione tecnica, talvolta testo normativo inglese |
| O | Cosa valutare | Istruzioni operative per il valutatore |

Nelle matrici ZB, A identifica il criterio e B lo spiega. Le righe superiori identificano tabella ZB, riferimento legale e capitolo tecnico. Ciascun blocco ripete: **Conformità, Evidenze/Note, Intervento, Owner, Data di scadenza, Stato di avanzamento**. Web e App adottano gli stessi sei campi; nel foglio App C:H riguarda iOS e I:N Android.

Non bisogna dedurre l'editabilità dalla sola protezione o dal colore di una cella. La separazione proposta è: catalogo amministrato per A–D/F/N/O; valutazione per E/G/H/I; remediation per J–M. In importazione F deve prima essere classificata come criterio, rimando o testo libero.

## 3. Relazioni normative e tecniche

### 3.1 Catena concettuale

```mermaid
flowchart LR
    L[Requisito legale versionato] --> M[Mapping ZB / collegamento diretto]
    M --> T[Criterio tecnico UNI / EN]
    T --> W[Criterio WCAG correlato, se presente]
    T --> V[Verifica in un assessment e contesto]
    W --> V
    V --> E[Evidenze e osservazioni]
    E --> G[Gap e interventi]
    PR[Assessment prodotto collegato] --> D[Valutazione della dipendenza del servizio]
    D --> V
```

Le relazioni sono molti-a-molti: un requisito richiama più criteri; uno stesso criterio ricorre in più requisiti e tabelle. Una verifica può supportare più collegamenti normativi solo quando il contesto e l'evidenza sono effettivamente riutilizzabili.

### 3.2 Riferimenti osservati nei file

| Famiglia | Localizzatori presenti | Collegamenti osservati |
| --- | --- | --- |
| Informazioni sui prodotti | Allegato 1, Sezione I, b), i–ix | Criteri diretti e ZB1, con blocchi capitoli 9/10/11 |
| Interfaccia e funzionalità dei prodotti | Allegato 1, Sezione I, a–q e sottopunti | UNI capitoli 5/8/11/12/13, WCAG e ZB2 |
| Terminali self-service | Sezione I, q), i) | Requisito generale e sottorequisiti su audio, cuffie, timeout, contrasto, controlli e attivazione accessibilità |
| Prodotti utilizzati dal servizio | Allegato 1, Sezione III, a) | S, righe 3–5: dipendenza dal file P e dalle sue ZB1/ZB2 |
| Accessibilità dei canali digitali | Allegato 1, Sezione III, c) | S, righe 6–8: rimandi testuali ZB4; dashboard basata sui fogli WCAG Web/App |
| Informazioni sul funzionamento del servizio | Allegato 1, Sezione III, b), i–vii | Criteri diretti e ZB4; iv e v gestiti direttamente, non come blocchi ZB4 dedicati |
| Assistenza | Allegato 1, Sezione III, d) | UNI 12/13 e blocco ZB4 software; supporto prodotto anche in ZB2 |
| Servizi bancari per consumatori | Allegato 1, Sezione IV, d), i) e ii) | ZB5 per identificazione/firme/sicurezza/pagamenti; B2 come controllo autonomo |
| Commercio elettronico | Allegato 1, Sezione IV, f), i–iii | Criteri diretti e ZB5, con applicabilità No nel caso S |
| Modalità d'uso funzionali | Allegato 1, Sezione VII | FPC e UNI 4.2.1–4.2.11 |
| Informazioni e monitoraggio di conformità | Allegato 4, punti 1–3 | S, righe 348–354: UNI 12.2/12.3 e verifiche organizzative senza mapping UNI completo |

Il riferimento «Allegato 1, Sezione I, b)» da solo è ambiguo: compare nelle informazioni sul prodotto e nelle funzionalità. Anche i vari obblighi del terminale condividono la stringa q), i). Servono un identificativo interno, una gerarchia e un discriminatore del sottorequisito; il testo di colonna C non può essere una chiave unica.

### 3.3 Matrici ZB effettivamente presenti

| Tabella | Struttura rilevata | Regola da preservare |
| --- | --- | --- |
| ZB1 | Un blocco comune per b), i–ix; C:H Web, I:N documento non Web, O:T software non Web | Contare il blocco comune una volta quando almeno un punto padre è applicabile |
| ZB2 | a, b, c, f, h, p ciascuno con 9/10/11; q)(i) solo 11; supporto con 9/10/11 | Applicabilità del relativo padre; esclusione dei rimandi di sintesi dal conteggio dei test |
| ZB4 | b)(i), b)(ii), b)(iii), b)(vi), b)(vii) ciascuno con 9/10/11; d) solo 11 | Preservare riferimento, tipo di contenuto e selezione dei criteri; le altre lettere restano nei controlli diretti |
| ZB5 | d)(i), f)(ii), f)(iii), ciascuno con 9/10/11 | Nel servizio analizzato è incluso solo d)(i); gli altri due padri sono No |

Ogni matrice comprende 55 righe WCAG e 23 righe UNI aggiuntive del capitolo 11. Il trattino permette di escludere le combinazioni non previste in uno specifico blocco. Non tutte le 78 righe sono perciò valutazioni applicabili a ogni colonna.

ZB3 è richiamata nelle note della dashboard S ma non è presente come foglio in nessuno dei due file. Non va creata una checklist ZB3 senza una fonte o un'esigenza di perimetro validata.

### 3.4 UNI, WCAG e canali: distinzione necessaria

- I capitoli 9, 10 e 11 designano rispettivamente contenuti Web, documenti non Web e software non Web. Sono tipi tecnici del contenuto, distinti dal canale di erogazione.
- iOS e Android sono contesti di verifica differenti del software non Web. Una matrice con il solo titolo «Software non Web» non dimostra quale sistema operativo sia stato testato.
- Un servizio in filiale può utilizzare hardware, software, documenti e informazioni di assistenza. «Filiale» non basta per identificare il tipo tecnico.
- WCAG 1.1.1 e una clausola UNI/EN che lo richiama devono mantenere codici e versioni distinti, collegati da mapping verificati. Non dedurre tutti i codici 10/11 concatenando prefissi: i file riportano anche forme come «UNI 10.1.1», da riconciliare.
- Le 55 righe Web/App comprendono criteri introdotti in WCAG 2.2, fra cui 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7 e 3.3.8. Il set è coerente con una checklist WCAG 2.2 A/AA; versione e livello non sono dichiarati esplicitamente nei fogli e vanno confermati.
- Un requisito legale senza criterio UNI associato, come alcuni controlli dell'Allegato 4 o il linguaggio B2, deve poter essere valutato direttamente.

Riscontro esterno limitato alla struttura tecnica: la pubblicazione ufficiale [ETSI EN 301 549 V4.1.1, settembre 2026, introduzione e Annex ZB](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf) distingue le tabelle per prodotti e servizi e i capitoli 9/10/11. È un riscontro di compatibilità strutturale, non prova dell'edizione UNI usata per costruire gli Excel. I nuovi criteri sono verificabili nella [raccomandazione W3C WCAG 2.2, confronto con 2.1](https://www.w3.org/TR/WCAG22/#comparison-with-wcag-2-1). La specifica fonte legislativa italiana, l'edizione UNI e l'eventuale rilevanza delle citazioni in GUUE non sono determinabili dai soli file: restano oggetto di validazione prima di attribuire effetti legali ai report.

## 4. Formule, dashboard e indicatori

### 4.1 Funzioni e dipendenze

Le formule usano IF, OR, AND, TRIM, UPPER, SUM, COUNTIF, SUMIF, COUNTA, ROWS e operazioni aritmetiche. I nomi definiti sono filtri locali `_xlnm._FilterDatabase`, non un catalogo di regole di dominio. Sono presenti due tabelle strutturate in S e una in P; i calcoli dipendono principalmente da indirizzi di cella e intervalli espliciti.

| Logica | Esempio verificabile | Significato |
| --- | --- | --- |
| Applicabilità | S, Dashboard servizio!U2: riconoscimento SI/SÌ dopo TRIM/UPPER | Normalizzazione parziale delle varianti Sì/Si |
| Riferimenti | S, C34:F34; P, B9/E9/H9/K9 | Conteggio di blocchi di requisito censiti e decisioni del padre, non di tutte le righe |
| Esiti diretti | S, D73:G73 | COUNTIF su intervalli selezionati, esclusi se il padre è No |
| Esiti matrice | S, D74:G75; P, helper N2:U64 | Conteggio per blocco e canale, escludendo i trattini |
| Totale in esame | S, C73 = N73-O73-P73 | Candidati meno esclusioni da padre No e collegamenti «-» |
| Residuo | S, H73 = C73-SUM(D73:G73); P, U2 = P2-SUM(Q2:T2) | «Da valutare» ottenuto per differenza |
| Blocco condiviso | P, helper ZB1 e nota B21 | ZB1 attiva se almeno uno dei nove punti è applicabile |
| Aggregazione | S, C84:H84; P, C13:H17 | Somma delle sezioni e canali inclusi nel perimetro |

Nella dashboard servizio il controllo «padre diverso da No» può includere un padre vuoto, mentre varie formule del prodotto richiedono esplicitamente Sì/Si. Un'applicabilità ancora da definire dovrà essere trattata in modo uniforme e separato dai test attivi.

### 4.2 Snapshot dei risultati del servizio

Dashboard servizio!C34:F34: **31 riferimenti censiti, 15 applicabili, 16 non applicabili, 0 da definire**. Sono 19 blocchi del foglio principale più 12 voci FPC, inclusa la premessa generale.

| Sezione, righe 73–84 | In esame | Conforme | Non conforme | Non verificabile | N/A criterio | Da valutare |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Servizio, controlli diretti | 218 | 12 | 35 | 4 | 167 | 0 |
| ZB4 | 482 | 191 | 134 | 8 | 149 | 0 |
| ZB5 | 188 | 70 | 51 | 3 | 64 | 0 |
| WCAG Web | 55 | 31 | 15 | 1 | 8 | 0 |
| WCAG App iOS | 55 | 27 | 17 | 1 | 10 | 0 |
| WCAG App Android | 55 | 33 | 11 | 1 | 10 | 0 |
| FPC servizi | 0 | 0 | 0 | 0 | 0 | 0 |
| **Totale** | **1.053** | **364** | **263** | **18** | **408** | **0** |

I sei grafici sono torte: applicabilità dei riferimenti; esiti complessivi; Web; iOS; Android; ulteriore riepilogo degli esiti complessivi. Le rispettive serie leggono C10:D11, H10:K11, B107:C110, H107:I110, B129:C132 e H129:I132.

Le note B85:B87 esplicitano le esclusioni di Componenti, Prodotto, ZB1/ZB2/ZB3 e ZB4 Sezione III c), e il conteggio delle ricorrenze. «0 da valutare» riguarda questo perimetro tecnico: non significa che ogni obbligo del servizio abbia una verifica conclusa. Per esempio il linguaggio B2 in G117 è Non verificabile ma non entra negli intervalli del recap tecnico.

### 4.3 Snapshot dei risultati del prodotto

Dashboard prodotto!B9/E9/H9/K9: **44 riferimenti censiti, 25 applicabili, 19 non applicabili, 0 da definire**. Sono 32 blocchi prodotto più 12 voci FPC, incluse voci generali.

| Sezione, righe 13–17 | In esame | Conforme | Non conforme | Non verificabile | N/A criterio | Da valutare |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Prodotto, controlli diretti | 170 | 26 | 49 | 7 | 88 | 0 |
| ZB1 | 55 | 21 | 7 | 1 | 26 | 0 |
| ZB2 | 91 | 9 | 38 | 1 | 43 | 0 |
| FPC | 0 | 0 | 0 | 0 | 0 | 0 |
| **Totale** | **316** | **56** | **94** | **9** | **157** | **0** |

Il grafico «Non conformità per ambito» legge Dashboard prodotto!B13:B16 ed E13:E16. Le note B19/B21/B23/B43 documentano ricorrenze, ZB1 condivisa, blocchi self-service e testi statici dei riferimenti. L'applicabilità della riga 338 è indicata come scelta esplicita dell'utente: va conservata come decisione specifica di quel caso.

### 4.4 Politica KPI proposta

Separare quattro unità di misura: **requisiti legali**, **obblighi tecnici per mapping**, **verifiche tecniche distinte**, **Gap unici**. Non sommare i 263 e 94 esiti per dichiarare 357 Gap. Non sommare indiscriminatamente assessment storici e correnti.

Definizioni proposte, da approvare:

- Obblighi tecnici in esame: collegamenti attivi sotto requisiti applicabili; includono gli esiti N/A motivati, escludono i collegamenti disabilitati.
- Da valutare: collegamenti attivi privi di un esito valido. Valori sconosciuti di importazione sono anomalie, non esiti validi.
- Copertura della compilazione: esiti validi / obblighi attivi, mostrando a parte Non verificabile e N/A. Non è un indice di conformità.
- Percentuale di esiti conformi fra verifiche conclusive: Conforme / (Conforme + Non conforme). Escludere N/A, Non verificabile e vuoti; mostrare sempre denominatore e popolazione. Se il denominatore è zero, visualizzare «non calcolabile».
- Gap aperti: ID Gap distinti, con stati Da avviare/In corso/In verifica/Sospeso; dettaglio separato per scaduti e privi di owner o scadenza.
- Gap scaduto: scadenza precedente alla data di riferimento, stato diverso da Chiuso. Le scadenze mancanti non sono considerate puntuali o rispettate.
- Confronto storico: stessa revisione del target e stesso catalogo, oppure riconciliazione esplicita dei cambi di perimetro; distinguere miglioramenti, regressioni e nuovi criteri.

Prevedere una vista «riconciliazione Excel» con la politica legacy e una vista operativa. Ogni metrica deve esporre data di riferimento, assessment/revisione, filtri, regola e drill-down. Gli esiti aggregati di conformità legale richiedono una regola approvata; nessuna percentuale produce da sola una dichiarazione di conformità.

## 5. Compilazione ed esiti

### 5.1 Vocabolari

| Concetto | Valori osservati | Modello proposto |
| --- | --- | --- |
| Applicabilità del requisito | Sì, Si, No, vuoto | `applicable`, `not_applicable`, `undetermined`, con motivazione/autore/data |
| Esito di verifica | Conforme, Non conforme, Non applicabile, Non verificabile | `conformant`, `non_conformant`, `not_applicable`, `not_verifiable`; NULL = da valutare |
| Esclusione collegamento | `-` | Stato di inclusione separato dall'esito: `included`, `excluded`, `pending_review` |
| Sinonimi trattati dalle formule | Non valutabile, N/A | Alias da mappare solo nella fase di importazione approvata, preservando il valore originale |
| Remediation | Da avviare, In corso, In verifica, Chiuso, Sospeso | Vocabolario Gap separato dall'esito della verifica |

Gli ultimi due alias sono riconosciuti da alcune formule ma non risultano esiti aggiuntivi nelle checklist analizzate. Anche spazi non separabili, ritorni a capo e trattini tipografici devono essere trattati esplicitamente: il valore originale va conservato.

### 5.2 Informazioni utili ai Gap

Disponibili: criterio/requisito interessato, esito, motivazione, evidenza libera, intervento, owner, scadenza e stato. Nel servizio le azioni e «Da avviare» sono compilati per i 263 esiti non conformi inclusi in dashboard; ulteriori esiti di blocchi esclusi restano nel file. Nel prodotto gli interventi, gli owner, le scadenze e gli stati sono vuoti anche nei blocchi ZB. Nei campi operativi di entrambi i file non risultano owner e scadenze valorizzati.

Le 60 occorrenze Non conforme nella colonna G del foglio principale S e le 66 in P non coincidono con 35 e 49 del recap diretto: includono anche sintesi, rimandi o blocchi fuori perimetro. Non generare Gap da ogni cella G senza classificare la riga.

Campi da aggiungere nella piattaforma: ID stabile, titolo del Gap, descrizione riproducibile, oggetto/revisione e contesto, componente/pagina/journey, impatto sull'utente, severità e priorità motivate, referente organizzativo, data rilevazione, eventuale ticket esterno, storico degli stati, azioni multiple, evidenze prima/dopo e verifica di chiusura. Severità, priorità e SLA sono nuovi requisiti proposti: non sono ricavabili dai colori o dagli esiti Excel.

Workflow proposto: **Da avviare → In corso → In verifica → Chiuso**, con sospensione motivata e riapertura dopo regressione. «Chiuso» richiede verifica documentata sugli ambiti interessati. Una correzione tecnica non deve aggiornare automaticamente tutti i contesti collegati. Un Non verificabile genera un'attività di approfondimento; non diventa automaticamente una non conformità.

Un Gap può avere più osservazioni e interessare più criteri o asset; una verifica può evidenziare più Gap. La deduplicazione richiede revisione umana basata su componente, causa e intervento: lo stesso codice WCAG non basta.

## 6. Modello dati relazionale proposto

### 6.1 Principi

Database relazionale compatibile con PostgreSQL, senza scelta attuale di provider o collegamento. UUID come PK; codici funzionali separati. Tutte le entità operative hanno organizzazione, autore e timestamp. FK e vincoli composti impediscono collegamenti fra organizzazioni o progetti incompatibili. I campi indicati sotto sono il nucleo del modello, non migrazioni eseguite.

Usare un supertipo `assets` per prodotti e servizi, con sottotipi 1:1: evita riferimenti polimorfici del tipo `entity_type/entity_id` privi di FK. Il catalogo è condiviso e versionato; le decisioni di applicabilità appartengono all'assessment, non al catalogo globale.

### 6.2 Organizzazione e oggetti valutati

| Tabella | Campi principali e relazioni |
| --- | --- |
| `organizations` | `id`, `name` |
| `users`, `memberships` | Identità; associazione utente–organizzazione e ruolo; autenticazione da decidere successivamente |
| `projects`, `project_members` | Organizzazione, codice, nome, responsabile, stato; membri e ruolo nel progetto |
| `assets` | Organizzazione, codice, nome, `kind` product/service, owner; UNIQUE organizzazione+codice |
| `products`, `services` | `asset_id` PK/FK e attributi specifici di prodotto/servizio; sottotipo coerente con `assets.kind` |
| `project_assets` | M:N progetti–asset; consente riuso dello stesso prodotto in più progetti senza duplicarlo |
| `asset_revisions` | Asset, versione/release, descrizione e metadati tecnici; UNIQUE asset+versione; revisioni usate da assessment pubblicati immutabili |
| `service_product_links` | FK al sottotipo servizio e prodotto, ruolo della dipendenza, validità temporale; relazione M:N |
| `assessment_dependencies` | Collega una revisione di assessment servizio a una precisa revisione di assessment prodotto/componente; motivazione e stato della verifica della dipendenza |

Esempio: Conto di pagamento e Codometro sono asset distinti. Il loro legame è registrato, ma il servizio deve riferirsi a una versione precisa della valutazione del prodotto. Un nuovo assessment Codometro non riscrive l'esito storico del servizio.

### 6.3 Catalogo normativo e mapping

| Tabella | Campi principali e relazioni |
| --- | --- |
| `reference_documents`, `reference_versions` | Fonte di tipo legge/standard/linea guida, ente, giurisdizione, codice, edizione, URL, validità e stato di verifica; nessuna edizione presunta |
| `requirements` | Identità logica stabile di un requisito legale |
| `requirement_versions` | Requisito, versione della fonte, padre versionato, localizzatore, discriminatore del punto, titolo, testo e ambito; consente obblighi senza criterio tecnico |
| `criteria`, `criterion_versions` | Identità tecnica e versione: fonte, codice, titolo, descrizione, capitolo, tipo di contenuto e livello A/AA/AAA quando pertinente |
| `criterion_relations` | M:N fra versioni di criteri: richiamo, adattamento, corrispondenza o sostituzione; fonte e validazione della relazione UNI/EN–WCAG |
| `mapping_groups` | Versione della fonte del mapping, codice ZB1/ZB2/ZB4/ZB5 o gruppo diretto, titolo e unità di conteggio |
| `mapping_group_requirements` | M:N fra gruppo e requisiti versionati; ruolo, regola `single_parent`/`any_parent` per gruppi comuni e condizione documentata |
| `requirement_criterion_mappings` | Gruppo, requisito contestuale se necessario, criterio versionato, tipo tecnico, condizione e provenienza; nessun esito operativo nel mapping |
| `catalog_releases`, `catalog_release_entries` | Release immutabile del catalogo con elenco delle versioni requisito, criterio e mapping incluse; l'assessment punta a una release precisa |

I tre tipi di voce della release devono avere FK tipizzate o tabelle ponte dedicate in implementazione, non ID generici senza integrità. UNIQUE su versione fonte+codice+discriminatore, quando applicabile. Un mapping non si modifica dopo essere stato usato in una revisione pubblicata: si crea una nuova versione.

### 6.4 Assessment e valutazioni storicizzate

| Tabella | Campi principali e relazioni |
| --- | --- |
| `assessments` | Progetto, codice, obiettivo, tipo baseline/reassessment, eventuale assessment precedente |
| `assessment_revisions` | Assessment, numero revisione, release catalogo, stato draft/in_review/published/archived, periodo test, valutatore/revisore e data pubblicazione |
| `assessment_scopes` | Revisione assessment, revisione asset, canale, tipo contenuto, piattaforma, versione OS/browser, ambiente, campione e limiti del perimetro |
| `scope_samples` | Scope, identificativo pagina/schermata/documento/componente/journey e descrizione; campione esplicito anche quando copre l'intero target |
| `requirement_evaluations` | Revisione assessment, scope, requisito versionato, applicabilità, motivazione, provenienza della decisione, esito legale diretto/sintesi quando previsto |
| `assessment_items` | Istanze dei collegamenti tecnici congelate per assessment/scope: gruppo di conteggio, mapping, criterio, inclusione e motivo dell'esclusione |
| `assessment_item_requirements` | M:N fra item e valutazioni dei requisiti; preserva il gruppo ZB1 comune senza replicare i test per ogni padre |
| `test_results` | Scope, campione, criterio versionato, esito, note, metodo, autore e data; una verifica tecnica distinta |
| `assessment_item_results` | M:N item–risultati; esplicita il riuso di un test per più obblighi e la motivazione del riuso |
| `assessment_events` | Cronologia di creazione, revisione, invio, pubblicazione e riapertura; autore e motivazione |

Vincoli essenziali: UNIQUE assessment+numero revisione; UNIQUE scope+requisito versionato per valutazioni; UNIQUE scope+gruppo contestuale+mapping per item. Scope e risultati associati devono appartenere alla stessa revisione, salvo il collegamento tipizzato a una dipendenza esterna congelata. Esito non verificabile/N/A ed esclusioni richiedono motivazione; l'applicabilità da definire non abilita implicitamente i test.

Un item può avere risultati di più campioni. Proposta di sintesi tecnica: almeno un Non conforme implica Non conforme; senza non conformità, test necessari mancanti implicano Da valutare; tutti i necessari compilati ma almeno uno Non verificabile implicano Non verificabile; tutti N/A motivati implicano N/A; altrimenti Conforme se tutti gli applicabili sono conformi. La regola deve essere versionata e approvata. Non applicarla automaticamente ai giudizi legali diretti.

In bozza le modifiche sono tracciate; dopo pubblicazione dati, perimetro, catalogo e collegamenti alle evidenze sono immutabili. Le rettifiche creano una nuova revisione con motivazione. Un nuovo ciclo di test crea un reassessment collegato alla baseline. Nessuna sovrascrittura dell'esito precedente.

### 6.5 Evidenze, Gap, interventi e importazione

| Tabella | Campi principali e relazioni |
| --- | --- |
| `evidence_records` | Tipo file/URL/testo/riferimento, titolo, localizzatore, checksum quando disponibile, data acquisizione, versione e stato available/unresolved; metadati dei file separati dallo storage futuro |
| `result_evidence`, `requirement_evidence` | Tabelle ponte tipizzate per collegare evidenze a test e valutazioni dirette; ruolo e pagina/timecode |
| `observations` | Scope/campione, risultato tecnico oppure valutazione diretta, descrizione del problema, impatto, passi di riproduzione; almeno un'origine tipizzata |
| `observation_evidence` | M:N osservazioni–evidenze |
| `gaps` | Organizzazione/progetto, codice, titolo, descrizione, severità, priorità, owner, scadenza, stato e data di apertura/chiusura |
| `gap_observations`, `gap_assets` | M:N Gap–osservazioni e Gap–asset; consente un problema condiviso con impatti distinti |
| `remediation_actions` | Gap, descrizione dell'intervento, owner, scadenza e avanzamento; più azioni per Gap |
| `gap_events`, `gap_verifications` | Cambi di stato/commenti e verifiche di chiusura o riapertura, collegate ai nuovi risultati o giudizi diretti |
| `import_batches`, `source_files`, `source_records` | Batch, checksum originale, file/foglio/cella o blocco, valori e formule originali, parser version e record normalizzato associato |
| `import_issues` | Batch/record, tipo di ambiguità, valore originale, proposta, decisione, autore e data di risoluzione |

Per `source_records` usare collegamenti tipizzati ai record importati nella futura implementazione. I documenti evidenza citati ma assenti diventano riferimenti `unresolved`, senza inventare contenuti, checksum o upload. Le osservazioni storiche rimangono immutate anche quando il Gap operativo cambia stato.

### 6.6 Relazioni principali

```mermaid
erDiagram
    ORGANIZATION ||--o{ PROJECT : contiene
    PROJECT ||--o{ PROJECT_ASSET : include
    ASSET ||--o{ PROJECT_ASSET : partecipa
    ASSET ||--o{ ASSET_REVISION : versiona
    PROJECT ||--o{ ASSESSMENT : pianifica
    ASSESSMENT ||--o{ ASSESSMENT_REVISION : storicizza
    CATALOG_RELEASE ||--o{ ASSESSMENT_REVISION : fissa_catalogo
    ASSESSMENT_REVISION ||--o{ ASSESSMENT_SCOPE : definisce
    ASSET_REVISION ||--o{ ASSESSMENT_SCOPE : valuta
    ASSESSMENT_SCOPE ||--o{ REQUIREMENT_EVALUATION : applica
    REQUIREMENT_VERSION ||--o{ REQUIREMENT_EVALUATION : riferisce
    ASSESSMENT_SCOPE ||--o{ ASSESSMENT_ITEM : include
    ASSESSMENT_SCOPE ||--o{ TEST_RESULT : verifica
    CRITERION_VERSION ||--o{ TEST_RESULT : specifica
    ASSESSMENT_ITEM ||--o{ ITEM_RESULT : usa
    TEST_RESULT ||--o{ ITEM_RESULT : supporta
    TEST_RESULT ||--o{ OBSERVATION : rileva
    GAP ||--o{ GAP_OBSERVATION : aggrega
    OBSERVATION ||--o{ GAP_OBSERVATION : documenta
    GAP ||--o{ REMEDIATION_ACTION : risolve
```

Il diagramma mostra il nucleo; le valutazioni dirette possono anch'esse originare osservazioni. Il numero delle tabelle non determina il numero delle pagine: molti dettagli saranno sezioni di uno stesso editor.

## 7. Architettura applicativa prevista

### 7.1 Strati e responsabilità

- **Next.js con App Router** per navigazione, layout e letture lato server quando sarà disponibile un backend; componenti client per editor, filtri e interazioni.
- **TypeScript** per entità, vocabolari, servizi di dominio e contratti dei repository. Separare stati assessment, esiti e stati Gap.
- **Tailwind CSS** per stile e componenti semantici accessibili. Tabelle consultabili da tastiera, focus visibile, errori associati ai campi e indicatori comprensibili senza colore.
- Dominio indipendente dal framework: applicabilità, inclusione, aggregazione, deduplicazione, chiusura dei Gap e versionamento.
- Repository dietro interfacce: primo sviluppo approvato con dati locali e fixture riconciliate; adattatore di persistenza successivo. Non scegliere ora ORM, provider, pacchetti UI o versioni da installare.
- Query dedicate per dashboard, dettaglio e confronto storico; nessun calcolo di dominio duplicato dentro i componenti grafici.
- Autorizzazioni previste sul server per organizzazione/progetto. Ruoli proposti: amministratore catalogo, responsabile progetto, assessor, responsabile remediation, revisore, lettore. Matrice definitiva da approvare.

Struttura logica futura: `app/` per route/layout; `features/` per progetti, asset, assessment, Gap e catalogo; `domain/` per tipi e regole; `data/` per contratti/adattatori; `components/` per UI condivisa; `imports/` per parsing e riconciliazione. È una proposta, non scaffolding già creato.

La prima versione locale non deve far credere che salvataggio, collaborazione, autenticazione o storage documentale siano già persistenti. Scegliere esplicitamente il comportamento locale prima dell'implementazione; evitare che dati sensibili importati vengano salvati implicitamente nel browser.

## 8. Architettura delle pagine

Navigazione principale: Dashboard, Progetti, Prodotti, Servizi, Assessment, Gap, Evidenze, Catalogo, Impostazioni. Filtri di progetto, target, canale, revisione e data devono essere coerenti e condivisibili nell'URL.

| Pagina / route proposta | Contenuti e azioni principali |
| --- | --- |
| `/dashboard` | Portafoglio progetti, stato assessment correnti, verifiche da completare, non conformità e Gap distinti, scadenze; scelta esplicita della politica KPI |
| `/projects` | Elenco, ricerca, responsabile, stato e avanzamento |
| `/projects/[projectId]` | Overview, asset associati, assessment, Gap, team e cronologia; riepilogo delle dipendenze prodotto–servizio |
| `/products` e `/products/[assetId]` | Anagrafica, revisioni, componenti tecniche, documenti, servizi collegati, assessment e Gap del prodotto |
| `/services` e `/services/[assetId]` | Anagrafica, canali/journey, prodotti impiegati, revisioni, assessment e dipendenze mancanti |
| `/assessments` | Elenco per target, progetto, periodo, tipo e stato; nuovo assessment o reassessment |
| `/assessments/new` | Definizione guidata di progetto, target/revisioni, catalogo, perimetro, campioni e valutatori |
| `/assessments/[assessmentId]` | Overview della revisione selezionata, stato, completezza, limiti e invio in revisione/pubblicazione |
| `/assessments/[assessmentId]/scope` | Canali e tipi tecnici, ambienti, campioni, dipendenze e motivazioni delle esclusioni |
| `/assessments/[assessmentId]/requirements` | Albero normativo, applicabilità motivata, controlli diretti inclusi B2/Allegato 4 e sintesi dei criteri collegati |
| `/assessments/[assessmentId]/checks` | Verifiche per criterio e contesto; viste Web/iOS/Android/documenti/software/hardware/FPC, filtri per ZB e requisito; niente matrici orizzontali con decine di blocchi |
| `/assessments/[assessmentId]/checks/[itemId]` | Test e campioni, esito, motivazione, evidenze, osservazioni e collegamento/creazione Gap; visualizzazione dei mapping serviti dallo stesso test |
| `/assessments/[assessmentId]/history` | Revisioni immutabili, autori, cambiamenti e confronti; revisione sempre identificata anche nelle altre sottopagine |
| `/assessments/compare` | Confronto baseline/reassessment con differenze di esito e perimetro esplicite |
| `/gaps` e `/gaps/[gapId]` | Registro globale filtrabile; dettaglio con impatti, osservazioni, owner, priorità, scadenza, azioni, evidenze e retest |
| `/evidence` e `/evidence/[evidenceId]` | Registro e utilizzi delle evidenze; stato dei riferimenti mancanti, versione, pagina/timecode e preview futura se disponibile |
| `/catalog` | Fonti/versioni, requisiti gerarchici, criteri UNI/WCAG/FPC, mapping ZB, provenienza e stato di validazione; modifiche riservate |
| `/reports` | Report per progetto/asset/assessment, KPI con drill-down ed esportazioni future con data e revisione |
| `/settings` | Organizzazione, ruoli, vocabolari, politiche KPI e workflow; connessioni rinviate |

Vista assessment consigliata: elenco gerarchico di requisiti affiancato dal dettaglio selezionato; il dettaglio tecnico mantiene visibili contesto, versione e stato. Questa è una descrizione funzionale, non una schermata sviluppata. Gli editor dovranno supportare salvataggio esplicito, avviso per modifiche non salvate e gestione dei conflitti quando arriverà la collaborazione.

## 9. Ambiguità e problemi da risolvere

| ID | Evidenza concreta | Impatto / decisione necessaria |
| --- | --- | --- |
| A01 | «Allegato 1/4» senza identificazione completa del provvedimento; edizione UNI assente | Confermare fonte legislativa, standard e baseline; salvare la provenienza originale senza attribuire versioni presunte |
| A02 | 55 criteri con nuove voci WCAG 2.2 ma senza livello/versione dichiarati | Confermare WCAG 2.2 A/AA e validare corrispondenze UNI/EN; non riempire automaticamente i mapping mancanti |
| A03 | S!I28 richiama `EAA_Dashboard_Componenti.xlsx`, non presente in references | Registrare dipendenza non risolta e chiarire il perimetro Componenti; non inventare test o risultati |
| A04 | S conserva due externalLink verso nomi Web/Wcag; i test attuali sono locali | I 192 calcoli dashboard non richiedono tali file; trattare i collegamenti come residui da documentare, non da aggiornare automaticamente |
| A05 | Note di S!H7:H8, H202:H204, H344:H346 e P!H371 richiamano nomi/colonne non coerenti con le matrici attuali | Risolvere tramite intestazioni multilivello e fonte tecnica; non trasformare il testo del rimando in una FK senza verifica |
| A06 | S!G117 è Non verificabile; S!G349:G350, G352 e G354 sono N/A perché rimandati a stream futuri | Separare obbligo applicabile, limite di assessment e rinvio operativo; mantenere esiti importati e aprire una decisione, senza riclassificazione silenziosa |
| A07 | P!C253/C281/C310/C316/C320/C327/C338/C340 usano lo stesso q)(i) per contenuti distinti | Modellare sottorequisiti con ID autonomi; validare sovrapposizioni e regole di conteggio del requisito generale |
| A08 | P, Dashboard!B23 cita la scelta specifica sulla riga 338 | Preservare l'override con motivazione; non assumerlo come regola universale per tutti i prodotti |
| A09 | P, FPC!B11:H11 è unita; F11 non contiene UNI 4.2.4, presente invece in S | Importare come anomalia; una futura applicabilità positiva renderebbe incompleta la verifica del criterio «utilizzo senza udito» |
| A10 | S!E2:E354 contiene Si/Sì ripetuti e alcune celle NBSP nelle colonne F/G/H | Normalizzare alias e spazi per la lettura, preservando raw e decisioni del padre; non contare ogni ripetizione come nuovo requisito |
| A11 | «-» compare anche nelle celle di evidenza/nota e ha significato diverso da N/A | Interpretazione dipendente dal tipo di campo; non convertirlo globalmente in un esito |
| A12 | S, Dashboard!D74:G74 conteggia CO6:CO83 senza la condizione su E12 del foglio principale | Risultati attuali coerenti perché E12 è Sì; se cambia, il blocco assistenza può restare contato. Definire gate esplicito nel dominio |
| A13 | Dashboard servizio includono criteri se il padre non è No; prodotto spesso richiede Sì | Approvare una regola unica per applicabilità da definire e misurare separatamente gli item sospesi |
| A14 | Testi di requisito dashboard statici, mentre l'applicabilità è collegata ai fogli | Il nuovo report deve leggere la medesima versione del requisito; evitare divergenza tra testo visualizzato e valutazione |
| A15 | ZB software non identifica iOS/Android; le evidenze non hanno sempre pagina/journey | Non riusare esiti fra piattaforme senza verifica del contesto; concordare granularità minima di campione e ambiente |
| A16 | Evidenze citano video, manuali, foto e `AssessmentWeb.zip`, ma in references sono disponibili solo i due Excel | Metadati e riferimenti importabili; contenuto e disponibilità non verificati |
| A17 | In P, alcune note motivano esiti con assenza di funzionalità; es. G280 Conforme pur non essendoci animazioni | Concordare policy self-scoping e uso di Conforme/N/A; nessuna correzione automatica basata sulla prosa |
| A18 | Gap non identificati; molte non conformità ripetono criterio e contesto | Validare processo di deduplicazione, ruoli, severità, SLA e prove necessarie alla chiusura |

## 10. Preparazione tecnica del catalogo iniziale

Decisione confermata dall'utente: **nessuna sezione Importazioni nell'interfaccia**, nessun caricamento di workbook, nessun workflow utente di importazione. Gli Excel servono esclusivamente come fonti per la preparazione del catalogo normativo iniziale. Le precedenti considerazioni su parsing e tracciabilità sono conservate come conoscenza tecnica, non come requisito applicativo di importazione.

Lo script locale `scripts/prepare_catalog.py`, eseguito con `npm run prepare:catalog`, legge in sola lettura tutti e tre gli Excel e genera `src/data/catalog.json`: 258 codici distinti (55 WCAG e 203 UNI), etichette originali, tutte le occorrenze con file/foglio/cella e checksum. Il sottoinsieme della checklist Componenti rimane di 111 codici. Il raggruppamento per famiglia/codice è provvisorio e non certifica equivalenze fra edizioni sconosciute. Non importa assessment, giudizi di conformità, evidenze operative, owner o Gap dagli Excel e non altera gli originali. Non richiede librerie Python esterne.

Le versioni normative non dichiarate restano nulle e marcate «Da validare». Le relazioni ZB e i requisiti derivati dall'analisi sono rappresentati con provenienza e limiti di validazione; non vengono inventate equivalenze normative. Gli snapshot delle dashboard precedenti restano documentati nelle sezioni 4 e 13, separati dalle metriche dei dati dimostrativi.

Eventuali tabelle di batch/provenienza descritte nelle analisi iniziali sono metadati tecnici opzionali; nessuna pagina o API di importazione è inclusa nell'MVP o nella roadmap UI confermata.

## 11. Fasi di sviluppo e criteri di completamento

| Fase | Lavoro previsto | Criterio di completamento |
| --- | --- | --- |
| **0 — Analisi, eseguita** | Lettura dei 12 fogli, formule e dashboard; questo piano | Piano disponibile; originali invariati; sviluppo fermo in attesa di conferma |
| **1 — Validazione del dominio** | Risolvere A01–A09 e decisioni su KPI, contesti, stati e Gap; definire MVP | Baseline normativa, dizionario dati e politica di conteggio approvati; ambiguità residue visibili |
| **2 — Fondazioni locali** | Solo dopo conferma: inizializzare Next.js/TypeScript/Tailwind, tipi, repository locali e fixture | Navigazione di base e dati dimostrativi coerenti, senza connessioni esterne |
| **3 — Catalogo e portafoglio** | Progetti, prodotti, servizi, revisioni e relazioni, consultazione catalogo | Più progetti e prodotti condivisi gestiti senza duplicazioni |
| **4 — Assessment** | Scope/campioni, applicabilità, verifiche, evidenze, controlli diretti, revisione e storia | Web/iOS/Android distinti, vincoli validati, nessuna modifica a revisioni pubblicate |
| **5 — Gap e remediation** | Osservazioni, deduplicazione assistita, assegnazioni, scadenze, azioni e retest | Un Gap condiviso mantiene tutti gli impatti e chiude solo dopo verifica |
| **6 — Dashboard e confronti** | KPI legacy/operativi, filtri, drill-down e confronto revisioni | Totali riconciliabili; nessun doppio conteggio di Gap o versioni storiche |
| **7 — Preparazione tecnica dei dati** | Script locale per il solo catalogo iniziale, provenienza e anomalie | Output deterministico; nessun import di assessment o Gap e nessuna UI di importazione |
| **8 — Persistenza e collaborazione** | Decisione successiva su database, autenticazione, storage e deployment | Autorizzazione specifica; migrazioni e isolamento organizzativo verificati. Supabase resta una scelta futura |
| **9 — Verifica e rilascio** | Test di dominio, percorsi utente e accessibilità della piattaforma, report e documentazione | Casi critici superati e accettazione utente |

Ordine MVP proposto: portafoglio e catalogo consultabile → assessment con perimetro e storico → registro Gap → dashboard operative. La complessità dell'importatore completo è separata dalla realizzazione dell'interfaccia, ma le fixture iniziali devono già riflettere le anomalie rilevate.

### Casi di accettazione da implementare nelle fasi appropriate

- Stesso criterio richiamato da più allegati: più obblighi visibili, test riutilizzato solo esplicitamente, un Gap unico se la causa è comune.
- ZB1 comune a nove punti: nessuna moltiplicazione per nove; almeno un padre Sì abilita il gruppo.
- Padre No, padre da definire, criterio N/A, collegamento «-» e test vuoto producono cinque situazioni distinguibili.
- iOS non conforme e Android conforme mantengono esiti e prove separati.
- B2 e Allegato 4 restano visibili anche senza criterio UNI e non scompaiono dietro il completamento tecnico.
- Assenza del file Componenti e delle evidenze binarie resta esplicita; nessun esito conforme di default.
- Cambio di catalogo, perimetro o versione del prodotto non modifica una revisione pubblicata.
- Reimportazione dello stesso file non duplica asset, valutazioni o Gap.
- Chiusura di un Gap con più contesti richiede verifiche su tutti quelli richiesti; una regressione può riaprirlo conservando lo storico.
- Totali e sezioni legacy coincidono con gli Excel quando si mantengono regole e perimetro originali; le correzioni approvate sono documentate separatamente.
- Filtri e drill-down usano la stessa popolazione dei KPI; zero denominatore restituisce «non calcolabile».
- La piattaforma è utilizzabile da tastiera e con tecnologie assistive, incluse tabelle, form, dialoghi, errori e aggiornamenti di stato.

## 12. Decisioni da confermare prima dell'implementazione

1. Baseline delle fonti: provvedimento legislativo, edizione UNI/EN, WCAG e livello; trattamento delle incongruenze dei riferimenti.
2. Unità di assessment e livello minimo del campione: target/revisione, canale, piattaforma e journey/documento/componente.
3. Separazione di esiti legali e tecnici, politica di applicabilità da definire, esclusioni e rinvii ad altri stream.
4. Uso delle due viste KPI e modalità di riuso dei test, con approvazione dei mapping ZB condivisi.
5. Processo Gap: deduplicazione, severità/priorità, owner, scadenze e revisore della chiusura.
6. Sequenza MVP e comportamento del prototipo locale; persistenza, utenti e integrazioni verranno decisi in una fase successiva.

**Decisione storica superata dalla conferma in sezione 17:** il primo MVP locale è autorizzato; i collegamenti a servizi remoti restano esclusi.

## 13. Integrazione: analisi del documento Componenti

### 13.1 Fonte, metodo e copertura

Nuova fonte **C**: `references/EAA_Dashboard_Componenti 14.46.10.xlsx`.

```text
SHA-256 C: 319ad0b0dbcd746f4ecb7feafe072c71565dadc1ac220faf360bfcbfc643fc26
```

Analizzati tutti i cinque fogli, intestazioni, celle valorizzate, formule condivise, valori salvati, convalide, nomi definiti, celle unite e serie dei grafici. Tutti i fogli sono visibili. Il file non contiene parti di tabelle strutturate, PivotTable, macro VBA, commenti o externalLink. I quattro nomi definiti sono filtri locali delle intestazioni B3:H3. Non sono stati individuati collegamenti a file prodotto o servizio all'interno di C.

Le **95 formule** sono tutte nella dashboard. Sono state valutate indipendentemente in sola lettura, incluse COUNTIFS, confronto «<>», formule condivise e concatenazione del riepilogo: nessuna discrepanza rispetto ai valori memorizzati e nessuna cella con tipo errore Excel. Non è stato eseguito un ricalcolo in Microsoft Excel. Ispezionate anche le rese della dashboard, del recap e delle intestazioni di una scheda rappresentativa; le altre tre schede hanno gli stessi contenuti, salvo il nome in B2.

Con la nuova fonte il materiale analizzato comprende **3 Excel, 17 fogli e 743 formule**. I risultati precedenti di S e P restano invariati: le 95 formule di C si aggiungono alle 648 già verificate. Le impronte degli originali S e P coincidono con quelle riportate nella sezione 1.

| Foglio | Area effettiva | Contenuto |
| --- | --- | --- |
| Dashboard componenti | fino a P133; dimensione XML A1:AK151 | 95 formule, sei grafici, riepilogo normativo comune, quattro recap e avvisi sulla disponibilità dei dati |
| Metodi di identificazione | A1:H114 | Intestazioni su tre righe e 111 criteri; campi operativi tutti vuoti |
| Firme elettroniche | A1:H114 | Stessa checklist e stessi campi; cambia soltanto B2 |
| Sicurezza | A1:H114 | Stessa checklist e stessi campi; cambia soltanto B2 |
| Servizi di pagamento | A1:H114 | Stessa checklist e stessi campi; cambia soltanto B2 |

### 13.2 Componenti e caratteristiche effettivamente documentate

Nel file «componente» identifica un **ambito funzionale bancario**, non un widget UI o una misura di accessibilità. Non sono documentati nomi di sistemi concreti, fornitori, versioni, API, browser, OS, canali, dispositivi o architetture tecniche. La presenza di un foglio non prova che sia già censita una specifica implementazione riutilizzabile.

| Componente indicata in B2 | Caratteristica documentata | Informazioni da raccogliere in futuro |
| --- | --- | --- |
| Metodi di identificazione | Funzione di identificazione nel contesto dei servizi bancari per i consumatori; propria checklist | Soluzione effettiva, flusso, canali, schermate/campioni e dipendenze tecniche |
| Firme elettroniche | Funzione di firma elettronica; checklist separata da identificazione | Implementazione e versione, percorso utente, eventuali dipendenze e condizioni di utilizzo |
| Sicurezza | Funzione di sicurezza collegata allo stesso ambito normativo | Confini della funzione e flussi valutati; non assumere che si tratti di un audit generale di cybersecurity |
| Servizi di pagamento | Funzionalità di pagamento nel medesimo ambito bancario | Funzioni effettive, journey, canali e prodotti/servizi che le impiegano; non assimilare automaticamente il foglio a un intero servizio commerciale |

Tutte e quattro le schede condividono il riferimento B1 «Allegato 1, Sezione IV, d) Servizi bancari per i consumatori». Nessuna descrive caratteristiche tecniche specifiche della propria componente oltre al nome e all'elenco dei criteri. Perciò il catalogo iniziale può riconoscere quattro **categorie funzionali**; l'anagrafica delle implementazioni concrete rimane da completare.

### 13.3 Criteri e riferimenti associati

La colonna A contiene la stessa sequenza di 111 codici distinti in ciascuna scheda:

| Intervallo, uguale nei quattro fogli | Quantità | Famiglia e contenuti |
| --- | ---: | --- |
| A4:A58 | 55 | WCAG: alternative testuali, media, struttura, contrasto, tastiera, tempi, focus, puntatore, comprensibilità, assistenza, errori, autenticazione e compatibilità |
| A59:A91 | 33 | UNI capitolo 5: funzionalità chiusa, tecnologie assistive, output audio/visivo, dati personali, ricevute, focus, accesso senza parlato, biometria, controlli e azioni manuali |
| A92:A114 | 23 | UNI capitolo 11: servizi di accessibilità della piattaforma, esposizione di oggetti/valori/testo/azioni, notifiche, preferenze e creazione di contenuti accessibili |
| **Totale per componente** | **111** | **55 WCAG + 56 UNI** |

La lista WCAG coincide, anche nei testi delle etichette, con quella di S, foglio `WCAG - Web` A4:A58. Comprende le voci WCAG 2.2 già rilevate nella sezione 3.4; restano aperte le decisioni A01/A02 sull'edizione dello standard e sulla baseline. La parte UNI 11 riprende le 23 voci aggiuntive delle matrici ZB; il capitolo 5 introduce verifiche funzionali che non si esauriscono nella checklist Web/App.

In C non sono presenti tabelle ZB, codici di capitolo 9/10 assegnati ai singoli test o una matrice esplicita WCAG–UNI. L'elenco è una checklist comune: **non dimostra che tutti i 111 criteri siano applicabili a tutte le implementazioni o piattaforme**. Il tipo tecnico e le condizioni dei criteri vanno valutati nel contesto concreto.

Il riferimento condiviso in B1 non specifica il punto i). Il collegamento al punto **d), i)** deriva dall'incrocio con S, `Servizio - Conto di Pagamento` C27:D28, che nomina identificazione, firme, sicurezza e servizi di pagamento e rinvia al file Componenti. È una relazione documentale ricostruita fra i file, da validare nel catalogo; non autorizza a sostituire il testo originale di C. Non emerge una nuova fonte normativa autonoma.

### 13.4 Campi di compilazione e disponibilità degli esiti

| Colonna nelle schede Componenti | Campo | Collegamento al modello precedente |
| --- | --- | --- |
| A | Criteri | Catalogo e voce della checklist, con codice originale |
| B | Conformità criteri UNI / WCAG | Esito di verifica, distinto dall'applicabilità |
| C | Note | Motivazione e contesto |
| D | Evidenze | Riferimenti e documenti di prova |
| E | Intervento | Azione proposta per il Gap |
| F | Owner | Responsabile dell'intervento |
| G | Data di scadenza | Scadenza operativa |
| H | Stato di avanzamento | Workflow di remediation |

**B4:H114 è interamente vuoto in tutte le schede**: nessun esito, motivazione, evidenza, intervento, owner, scadenza o stato. Non esiste un campo dedicato all'applicabilità del requisito padre, benché l'intestazione B3 chieda di compilare l'esito solo quando il requisito è applicabile.

Le convalide prevedono i quattro esiti e i cinque stati già presenti in S/P. Gli intervalli delle liste sono B4:B113 e H4:H113: **la riga 114, UNI 11.8.5 Modelli, viene conteggiata dalla dashboard ma non è coperta dalle liste di convalida**. Ulteriori convalide prive di regola esplicita interessano anche alcune celle sovrapposte, quindi non vanno assunte come specifica affidabile dei campi modificabili.

Non si possono derivare Gap accertati dai vuoti. Le 444 righe rappresentano verifiche previste ancora prive di risultato, non 444 non conformità, né 444 verifiche concluse.

### 13.5 Dashboard e formule

Snapshot della dashboard C, C64:H68:

| Componente | In esame secondo la regola legacy | Conforme | Non conforme | Non verificabile | N/A | Da valutare |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Identificazione | 111 | 0 | 0 | 0 | 0 | 111 |
| Firme elettroniche | 111 | 0 | 0 | 0 | 0 | 111 |
| Sicurezza | 111 | 0 | 0 | 0 | 0 | 111 |
| Pagamenti | 111 | 0 | 0 | 0 | 0 | 111 |
| **Totale** | **444** | **0** | **0** | **0** | **0** | **444** |

Regole individuate:

- C32 = `IF(COUNTA(F35:F38)>0,1,0)`: espone un riferimento comune se almeno una scheda riporta un riferimento. Oggi il totale 1 è coerente con quattro B1 identiche; la formula **non deduplica valori diversi** e non sarebbe sufficiente se in futuro i riferimenti cambiassero.
- D32 ed E32 sono formule costanti `0`; F32 = C32-D32-E32 restituisce **1 da definire**. L35:L38 contengono testo statico «Da definire». Non esiste un'origine operativa per aggiornare automaticamente l'applicabilità.
- Per ogni componente N64:N67 conta le celle dei criteri A4:A114; O64:O67 è costante `0`, quindi non esclude alcun test sulla base di un requisito padre.
- P64:P67 usa COUNTIFS per escludere `-` e `–` nella colonna B solo quando la colonna A è valorizzata. C64:C67 = N-O-P.
- D:G conta gli esiti con COUNTIFS; Non verificabile comprende l'alias Non valutabile. N/A non è un alias esplicito in queste formule, che cercano «Non applicabile».
- H64:H67 calcola il residuo C-SUM(D:G); il testo B127 concatena numero di componenti, item in esame e residuo. Un valore errato non riconosciuto potrebbe quindi comparire come «Da valutare», senza segnalazione dell'anomalia.
- Le note B70:B71 confermano la distinzione fra N/A ed esclusione e il conteggio delle ricorrenze per componente. B75/B129 dichiarano che l'applicabilità padre non è disponibile e che non vi sono esclusioni automatiche.

I sei grafici sono torte e leggono: D31:F32 per applicabilità; H9:L10 per esiti complessivi; B95:C99 per identificazione; H95:I99 per firme; B117:C121 per sicurezza; H117:I121 per pagamenti. A differenza delle torte degli esiti di S, includono «Da valutare».

**Decisione KPI:** conservare questi numeri nella vista di riconciliazione Excel. Nella vista operativa, esporre 444 voci di checklist da qualificare, applicabilità da definire ed esiti assenti; attivare gli obblighi solo dopo le decisioni di perimetro già previste in sezione 4.4. Zero non conformità registrate non significa conformità. Non sommare 444 ai 1.053 item di S o ai 316 di P senza una politica esplicita e un confronto dei contesti.

### 13.6 Collegamenti verificati e limiti

| Relazione | Evidenza | Conclusione |
| --- | --- | --- |
| Servizio → Componenti | S, C27:D28/H28/I28: requisito d)(i), «Visualizzare file Componenti», nome `EAA_Dashboard_Componenti.xlsx` | Il nuovo file è coerente per nome e contenuto con il documento richiamato; registrare il nome effettivo e l'alias, con conferma della versione prima di considerare risolta la dipendenza di assessment |
| Servizio → esito componente | S, G28 = Non conforme; C, tutte le celle esito vuote | Il giudizio precedente va conservato come sintesi importata non supportata da risultati nel nuovo documento. Non sostituirlo con Conforme, né inventare evidenze o Gap di dettaglio |
| Componenti → ZB5 | Stesso ambito bancario; 55 WCAG e 23 UNI 11 condivisi con ZB5, oltre a 33 UNI 5 | Possibile sovrapposizione tecnica; validare mapping e contesto prima di riusare test. La presenza dello stesso criterio non prova identità della verifica |
| Componenti → Web/App | Lista WCAG uguale a S Web/App; nessuna piattaforma assegnata in C | Dati riutilizzabili solo per un'implementazione, versione, campione e canale compatibili; nessun trasferimento automatico da Web a iOS/Android |
| Componenti → Codometro | Nessun riferimento esplicito in C o rimando al file Componenti in P | Associazione prodotto–componente possibile nel modello, ma non accertata per questo prodotto. La condivisione di criteri o del contesto bancario non basta |
| Componenti → prodotti/servizi multipli | Nessun elenco di implementazioni o impieghi nel file | Capacità richiesta alla piattaforma futura, da popolare con dati verificati |

L'assenza del file segnalata inizialmente in A03 è quindi **superata sul piano documentale**, mentre restano aperte identità/versione della fonte richiamata, anagrafica delle implementazioni, applicabilità e disponibilità di assessment effettivi. Non cambiare retroattivamente i totali S/P: la dashboard S esclude esplicitamente Componenti in B85.

## 14. Estensione del modello dati per le Componenti

### 14.1 Decisione e distinzione fra categorie, oggetti e utilizzi

**Prevedere Componenti come entità di dominio autonome**, riutilizzando l'architettura di asset, revisioni, assessment, evidenze e Gap della sezione 6. Distinguere:

1. **Categoria funzionale**: identificazione, firma elettronica, sicurezza, pagamento. Sono le quattro categorie effettivamente riconoscibili nel documento.
2. **Componente concreta**: un sistema/modulo identificato dall'organizzazione, con nome, responsabile e versione. Questi dati non sono presenti in C.
3. **Utilizzo della componente**: una sua specifica revisione impiegata in una revisione di prodotto o servizio, con canale, configurazione e journey.
4. **Checklist e assessment**: un modello di verifiche non equivale a un assessment eseguito; un risultato su una componente non certifica tutti i suoi utilizzi.

La parola «componente» nelle route o nel modello di business non indica i componenti React della futura interfaccia. Il tipo «Servizi di pagamento» è una categoria della componente; un eventuale asset `service` commerciale resta un oggetto distinto.

### 14.2 Estensioni relazionali

| Tabella / modifica | Campi e vincoli proposti |
| --- | --- |
| `component_types` — nuova | `id`, codice stabile, nome, descrizione, provenienza; quattro categorie iniziali. Nessun esito o versione di deployment nella categoria |
| `assets.kind` — estensione | Valori `product`, `service`, **`component`**. Rimangono organizzazione, UUID, codice univoco e owner già previsti |
| `components` — nuovo sottotipo 1:1 | `asset_id` PK/FK, `component_type_id`, descrizione della funzione, eventuale fornitore/sistema di riferimento. Coerenza con `assets.kind=component`; gli attributi tecnici variabili appartengono alla revisione |
| `asset_revisions` — riuso | Versiona anche le componenti: release, configurazione tecnica, confini funzionali e ambiente di riferimento. Versioni tecniche non ricavabili dal nome del file Excel |
| `asset_component_usages` — nuova relazione M:N | `id` della versione, `usage_key` logica stabile, numero revisione, eventuale predecessore, `parent_asset_revision_id`, `component_asset_revision_id`, ruolo funzionale, canale, piattaforma/ambiente, localizzatore journey/schermata, configurazione e validità. Il padre deve essere prodotto o servizio e il figlio componente; FK reali e controllo della stessa organizzazione |
| `assessment_templates`, `assessment_template_versions` — nuove | Identità e versioni immutabili del modello di checklist, provenienza, release del catalogo, stato di validazione. Non contengono esiti di test |
| `assessment_template_sections` — nuova | Versione template, categoria componente, titolo e ordinamento. Permette di preservare le quattro schede del modello C senza inventare quattro implementazioni |
| `assessment_template_items` — nuova | Sezione, criterio versionato, ordinamento, collegamento normativo proposto e condizioni di selezione. UNIQUE sezione+criterio+contesto; il mapping al requisito resta da validare |
| `assessment_scopes` — estensione | Target anche di tipo componente; `component_usage_id` opzionale per distinguere verifica intrinseca e verifica in uno specifico utilizzo. La revisione componente deve coincidere con quella dell'utilizzo; contesto e progetto coerenti |
| `assessments` / revisioni / risultati — riuso | Checklist generata dal template con versione fissata; esiti, campioni, evidenze e cronologia secondo le regole precedenti. Registrare la versione del template usato nella revisione assessment |
| `assessment_dependencies` — precisazione | Per il riuso: revisione assessment padre, revisione assessment componente, utilizzo/scope interessato e motivazione. Un riferimento solo documentale ancora non risolto resta evidenza/import issue e non una falsa FK verso un assessment inesistente |
| `dependency_result_adoptions` — nuova | Dipendenza, `source_test_result_id`, `target_assessment_item_id`, verifica di compatibilità, revisore/data, motivazione e stato proposed/accepted/rejected. È il ponte tipizzato per riuso fra revisioni diverse |

Confermate le tabelle `project_assets`, `test_results`, `observations`, `gaps`, `gap_assets`, `gap_observations` e le relazioni di evidenza. Non introdurre tabelle separate per ogni categoria funzionale o duplicati di criteri WCAG per ogni componente. In caso di versione normativa sconosciuta, il template importato resta in staging con codici raw e decisione aperta, senza assegnare una release presunta.

Vincoli ulteriori:

- Un utilizzo ha chiave logica stabile e versioni con UUID distinti, con UNIQUE organizzazione+usage_key+numero revisione; eventuali impieghi multipli della stessa revisione nello stesso servizio devono distinguersi per contesto/ruolo. Non imporre unicità sulla sola coppia padre–figlio.
- Le relazioni fra revisioni già referenziate da assessment pubblicati sono immutabili; cambi di configurazione o contesto producono una nuova versione dell'utilizzo e una nuova decisione di riuso.
- `assessment_item_results` mantiene il vincolo di stessa revisione stabilito nella sezione 6.4. Il riuso esterno passa esclusivamente per una dipendenza e un'adozione accettata, con risultato sorgente appartenente alla revisione componente indicata e item destinazione alla revisione padre.
- La sintesi dell'item considera i risultati locali e quelli adottati esplicitamente, senza contarli due volte. Versione componente, catalogo, canale, configurazione, campione e limiti dell'assessment devono essere compatibili.
- La pubblicazione del padre congela anche l'adozione e la revisione sorgente; aggiornamenti della componente producono un avviso di revisione necessaria, non la modifica dell'assessment storico.
- L'applicabilità viene decisa nello scope e nella valutazione del requisito, non nel tipo componente globale. La stessa categoria può essere pertinente in un servizio e fuori perimetro in un altro.
- Un Gap condiviso può collegare asset componente e prodotti/servizi impattati, ma gli impatti devono derivare da utilizzi e osservazioni verificati; nessuna propagazione indiscriminata a tutti gli utilizzatori.

```mermaid
erDiagram
    COMPONENT_TYPE ||--o{ COMPONENT : classifica
    ASSET ||--o| COMPONENT : specializza
    ASSET ||--o{ ASSET_REVISION : versiona
    ASSET_REVISION ||--o{ COMPONENT_USAGE : padre_prodotto_o_servizio
    ASSET_REVISION ||--o{ COMPONENT_USAGE : revisione_componente
    COMPONENT_USAGE ||--o{ ASSESSMENT_SCOPE : contestualizza
    ASSESSMENT_SCOPE ||--o{ TEST_RESULT : verifica
    ASSESSMENT_REVISION ||--o{ ASSESSMENT_DEPENDENCY : padre
    ASSESSMENT_REVISION ||--o{ ASSESSMENT_DEPENDENCY : sorgente_componente
    ASSESSMENT_DEPENDENCY ||--o{ RESULT_ADOPTION : autorizza_riuso
    TEST_RESULT ||--o{ RESULT_ADOPTION : risultato_sorgente
    ASSESSMENT_ITEM ||--o{ RESULT_ADOPTION : item_destinazione
    TEMPLATE_VERSION ||--o{ TEMPLATE_SECTION : contiene
    COMPONENT_TYPE ||--o{ TEMPLATE_SECTION : distingue
    TEMPLATE_SECTION ||--o{ TEMPLATE_ITEM : include
    CRITERION_VERSION ||--o{ TEMPLATE_ITEM : riferisce
```

### 14.3 Interpretazione iniziale e migrazione

Importare C inizialmente come **modello di checklist con quattro sezioni**, 111 voci ciascuna, riferimento normativo grezzo e snapshot della dashboard. Conservare i quattro ambiti e le 444 ricorrenze, pur usando un catalogo condiviso di 111 codici. Non creare quattro assessment conclusi o quattro componenti tecniche già identificate.

Quando verranno censite le implementazioni, il modello potrà generare assessment in bozza sui relativi scope. I campi di risultato iniziano a NULL, l'applicabilità a da definire e le esclusioni richiedono motivazione. Se si sceglie di importare le schede come bozze preliminari invece che template, devono essere marcate «target e contesto da completare», senza pubblicazione o riuso fino alla risoluzione.

Per il rimando S!I28: conservare il nome originale, collegare come fonte candidata il checksum di C e registrare una decisione di riconciliazione del nome/versione. Conservare G28 = Non conforme come giudizio originario; segnalare l'assenza delle valutazioni di supporto. L'esito non si ricava dai 444 vuoti.

## 15. Estensione dell'architettura funzionale

### 15.1 Sezione Componenti dedicata

**È utile prevedere una sezione dedicata** perché le funzioni sono trasversali ai servizi, possono avere cicli di valutazione propri e richiedono una vista degli impatti sui diversi utilizzi. La sezione deve distinguere chiaramente categorie, componenti concrete e checklist. Non basta aggiungere un filtro alle liste Prodotti o Servizi.

Navigazione aggiornata: **Dashboard, Progetti, Prodotti, Servizi, Componenti, Assessment, Gap, Evidenze, Catalogo, Impostazioni**. Restano valide tutte le pagine della sezione 8, con queste integrazioni:

| Pagina / route | Funzione aggiuntiva |
| --- | --- |
| `/components` | Registro delle implementazioni concrete; filtri per categoria, owner, versione, stato assessment e utilizzi. Stato vuoto esplicito se sono note soltanto le categorie |
| `/components/[assetId]` | Overview con categoria/funzione, revisioni, owner, assessment, Gap, evidenze e prodotti/servizi utilizzatori |
| `/components/[assetId]/usages` | Impieghi della revisione selezionata, canali/configurazioni/journey e decisioni di riuso; avvisi per versioni superate e contesti non verificati |
| `/components/[assetId]/history` | Evoluzione delle revisioni e confronti degli assessment della componente |
| `/catalog/component-types` | Quattro categorie funzionali, descrizioni validate e checklist associate; distinta dall'anagrafica delle implementazioni |
| `/catalog/assessment-templates` | Modelli versionati, compreso C con quattro sezioni; criteri, condizioni di selezione e stato di validazione normativa |
| `/products/[assetId]` e `/services/[assetId]` | Scheda Componenti con revisione effettivamente usata, ruolo, contesto, assessment sorgente e copertura; in assenza di prova, associazione da confermare |
| `/projects/[projectId]` | Componenti incluse e condivise, relativi owner e dipendenze con gli asset del progetto |
| `/assessments/new` e `/assessments/[assessmentId]/scope` | Scelta fra target prodotto/servizio/componente, template, revisione, uso intrinseco/contestuale, piattaforma e campioni |
| `/assessments/[assessmentId]/requirements` e `/checks` | Filtro componente/categoria; distinguere risultato locale, risultato proposto per riuso e risultato adottato. Accesso al requisito bancario d)(i) senza moltiplicarne il conteggio per le quattro categorie |
| `/assessments/[assessmentId]/dependencies` | Revisione delle dipendenze e confronto del contesto prima di accettare il riuso; risultato sorgente, limiti, evidenze e motivazione |
| `/gaps/[gapId]` | Causa nella componente, osservazioni nei diversi utilizzi e verifiche ancora necessarie; chiusura con copertura di tutti gli impatti richiesti |
| `/dashboard`, `/reports` | KPI separati per componenti, template non compilati, dipendenze irrisolte e assessment adottati; riconciliazione delle 444 ricorrenze di C |

Il motore di assessment resta unico per tutti i target. Le liste per categoria usano lo stesso catalogo di criteri; le regole di applicabilità, storico, Gap e autorizzazione restano nei servizi di dominio TypeScript, non nelle singole schermate. In futuro il responsabile di una componente condivisa non acquisisce automaticamente diritti sui dati di tutti i progetti che la utilizzano: la visibilità va filtrata per le autorizzazioni previste nella sezione 7.

### 15.2 Indicatori e flusso operativo

Mostrare separatamente: categorie disponibili, implementazioni censite, utilizzi verificati, assessment pubblicati, verifiche da qualificare, verifiche attive senza esito e Gap accertati. La presenza di quattro schede non prova quattro implementazioni censite. Il riferimento comune conta una sola volta a livello di fonte/requisito, mentre le verifiche contestuali possono ricorrere per componente e utilizzo.

Flusso proposto: censire componente e revisione → associare gli utilizzi a prodotti/servizi → definire perimetro e applicabilità → eseguire test e raccogliere evidenze → pubblicare l'assessment → proporre il riuso negli assessment dipendenti → approvare la compatibilità del contesto → gestire remediation e retest. Ogni nuovo utilizzo richiede almeno la verifica dell'integrazione e dei limiti di copertura.

Per lo snapshot corrente di C: **4 categorie, 444 verifiche di checklist prive di esito, 1 riferimento comune con applicabilità da definire; nessuna evidenza di test o Gap accertato ricavabile dal documento**. Non inferire il numero delle implementazioni reali.

## 16. Aggiornamento delle ambiguità e delle fasi

### 16.1 Registro integrativo

Gli ID A01–A18 restano conservati nella sezione 9. La tabella seguente ne aggiorna lo stato dove interviene la nuova fonte e introduce i nuovi punti da chiarire.

| ID | Nuova evidenza / stato | Decisione o approfondimento |
| --- | --- | --- |
| A03 — aggiornata | File C ora disponibile, con nome diverso dall'alias S!I28; quattro schede tutte non compilate | Reperibilità risolta; confermare identità/versione e poi qualificare implementazioni, applicabilità e assessment. La dipendenza di risultato rimane non risolta |
| A15 — integrata | Anche C non distingue Web, iOS, Android, documenti o software nel singolo test | Nessun riuso automatico; definire componente concreta, campione e contesto |
| A16 — aggiornata | Ora sono disponibili tre Excel; C non aggiunge evidenze binarie o riferimenti di test compilati | Resta valida l'indisponibilità di video/manuali/foto/zip citati in S/P |
| A19 — nuova | Dashboard C!C32 conta 1 se esiste almeno un riferimento; non confronta i valori | Modellare requisiti distinti e relative versioni; non trasferire questa scorciatoia nel conteggio globale |
| A20 — nuova | C!D32/E32 e O64:O67 sono costanti; L35:L38 sono testo statico | Applicabilità da definire; introdurre decisioni effettive e distinguere il conteggio legacy dagli item attivi |
| A21 — nuova | S!G28 Non conforme contro 444 esiti vuoti in C | Conservare giudizio originario e aprire riconciliazione delle evidenze; nessun Gap di dettaglio inventato e nessuna conferma implicita |
| A22 — nuova | In tutte le schede C, B/H si validano fino a 113, ma i criteri arrivano a 114 | Verifica del criterio UNI 11.8.5 inclusa nei totali e nei futuri editor/import, senza esclusione dovuta al difetto di convalida |
| A23 — nuova | Le quattro schede sono identiche salvo B2 e non identificano sistemi reali | Distinguere categorie e template dalle istanze; concordare nomi, owner, revisioni e utilizzi concreti |
| A24 — nuova | C!B1 indica d) senza punto i); nessuna tabella ZB o mapping esplicito | Collegamento d)(i) candidato derivato dal rimando S, con provenienza e validazione; mantenere il riferimento originale |
| A25 — nuova | Sovrapposizione di codici fra C, ZB5 e Web/App, senza contesto di prova | Deduplicare il catalogo, non gli esiti; riusare risultati solo con decisione di adozione e dipendenza congelata |
| A26 — nuova | COUNTIFS riconosce quattro esiti e alcuni alias; residuo calcolato per differenza | Valori sconosciuti diventano import issue, non semplici vuoti o risultati validi |

### 16.2 Impatto sulla roadmap precedente

Alla chiusura di questa analisi non era iniziata alcuna fase implementativa. La sequenza originaria era ampliata come segue; il perimetro MVP successivamente confermato è in sezione 17:

| Fase precedente | Integrazione richiesta |
| --- | --- |
| 0 — Analisi | Completata anche l'analisi dei cinque fogli C, delle 95 formule e delle relazioni con S/P; totali correnti 17 fogli e 743 formule |
| 1 — Validazione dominio | Confermare significato e granularità delle componenti, alias/versione del documento, appartenenza al requisito e trattamento di G28; risolvere A19–A26 e stabilire chi approva il riuso |
| 2 — Fondazioni locali | Includere tipo asset componente, categorie, template e contratti per gli utilizzi; nessun provider o dipendenza installato in questa fase di analisi |
| 3 — Catalogo e portafoglio | Aggiungere registro Componenti, revisioni e relazioni di utilizzo; le quattro categorie possono essere note anche se le implementazioni restano da censire |
| 4 — Assessment | Template componenti, scope contestuali e adozioni da dipendenze; chiarire applicabilità prima di attivare i test |
| 5 — Gap | Impatti trasversali e retest per gli utilizzi interessati, senza creare Gap dai vuoti del template |
| 6 — Dashboard | Vista C separata e KPI per categorie/istanze/utilizzi; niente somma indiscriminata delle 444 verifiche ai vecchi totali |
| 7 — Preparazione tecnica | Leggere i criteri A4:A114 come catalogo/checklist di riferimento; campi operativi esclusi. Nessuna pagina di importazione |
| 8–9 — Persistenza e rilascio | Vincoli su revisioni/utilizzi e permessi fra progetti; test di regressione sul riuso e sulla propagazione degli impatti |

### 16.3 Casi di accettazione aggiuntivi

- Importare C produce quattro sezioni di template e 444 voci di checklist, conservando 111 codici distinti; non produce esiti di conformità o Gap accertati.
- Le 95 formule e lo snapshot 111×4/444 da valutare sono riconciliabili nella vista legacy; l'applicabilità indefinita resta visibile nella vista operativa.
- Il criterio della riga 114 compare nell'importazione e nell'editor anche se il foglio originale non lo include nella lista di convalida.
- Il rimando S!I28 conserva il nome originario e la fonte candidata C; il Non conforme S!G28 non viene sovrascritto dai vuoti né presentato come supportato da test in C.
- Un'unica componente concreta può essere usata da più prodotti/servizi; la categoria funzionale, il nome del servizio e l'istanza della componente restano distinguibili.
- Un assessment sulla componente versione 1 non certifica la versione 2 o lo stesso modulo configurato diversamente; un cambio di utilizzo segnala revisione necessaria senza riscrivere risultati pubblicati.
- Un risultato Web della componente non vale automaticamente per iOS/Android; un'adozione rifiutata o ancora proposta non contribuisce alla sintesi come risultato accettato.
- Lo stesso requisito d)(i) può collegarsi alle quattro categorie senza diventare quattro fonti normative; le occorrenze di test e i Gap restano misure separate.
- Nessun collegamento fra Codometro e una specifica componente viene creato dalla sola presenza degli stessi criteri.
- Un Gap condiviso nella componente espone osservazioni e retest richiesti per ciascun utilizzo impattato, rispettando visibilità e permessi dei progetti.

**Stato alla chiusura della sola analisi Componenti:** sviluppo non ancora avviato. La conferma successiva, documentata nella sezione 17, autorizza il primo MVP con Next.js, TypeScript e Tailwind CSS. Supabase resta escluso e gli originali preservati.


## 17. Decisioni confermate e perimetro MVP

L'utente ha confermato l'architettura generale e autorizzato inizializzazione e sviluppo del primo MVP locale. Questa sezione prevale sulle precedenti ipotesi di fase: le analisi normative e gli snapshot storici rimangono conservati; le ipotesi di importazione applicativa sono ritirate.

### 17.1 Perimetro funzionale

MVP: **Dashboard, Progetti, Servizi, Prodotti, Componenti, Assessment, Catalogo normativo, Gap**. Sidebar con accesso diretto alle otto aree, pagine elenco e dettaglio, ricerca e filtri. Le evidenze e lo storico si consultano nel contesto dell'assessment e del Gap; non occorre un modulo autonomo di gestione documentale in questa prima versione.

Le categorie funzionali delle componenti sono quattro e rimangono distinte dalle implementazioni concrete. Le implementazioni eventualmente mostrate sono esempi esplicitamente dimostrativi, non deduzioni dai workbook. Le 444 verifiche vuote del file Componenti restano descritte come checklist non valutata; non generano non conformità o Gap.

Il catalogo consultabile contiene 258 codici distinti letti dai tre Excel, inclusi i 111 della checklist Componenti. Nessuna equivalenza di edizione viene dedotta dal raggruppamento per codice. Requisiti, famiglie ZB, collegamenti prodotto–servizio e controlli diretti mantengono il significato documentato. Relazioni dedotte e versioni non dichiarate rimangono visibili come da validare. Nessuna modifica delle fonti originali.

### 17.2 Comportamento dei dati e limiti della prima versione

- Dati operativi dimostrativi in TypeScript, chiaramente identificati nell'interfaccia. Owner, date, nomi delle implementazioni, progetti aggiuntivi e workflow sono esempi, non evidenze di assessment reali.
- Navigazione fra asset, progetti, assessment, criteri e Gap. Creazione di bozze dimostrative e aggiornamenti locali possono avvenire in memoria nella sessione; ricaricare la pagina ripristina i dati iniziali. Nessuna persistenza implicita nel browser.
- Snapshot pubblicati in sola lettura, revisioni storiche consultabili e provenienza delle evidenze visibile. Nessun upload effettivo di allegati.
- Applicabilità del requisito, esclusione del mapping, esito e avanzamento della remediation restano concetti distinti. Indicatori calcolati dai dati dimostrativi; i totali Excel sono identificati come snapshot separati e non sommati al campione operativo.
- Nessuna autenticazione, database remoto, Supabase, API esterna, storage documentale, deployment o collaborazione multiutente implementati.
- Ambiguità A01–A26 conservate. Le scelte tecniche dell'MVP non certificano la baseline normativa né risolvono implicitamente i mapping dubbi.

### 17.3 Sequenza di realizzazione MVP

1. Fondazioni Next.js App Router, TypeScript e Tailwind CSS; layout responsive e navigazione accessibile.
2. Catalogo iniziale e fixture dimostrative con ID stabili e relazioni verificabili.
3. Pagine Progetti, Servizi, Prodotti, Componenti e dettagli collegati; categorie distinte dalle istanze.
4. Assessment con scope, checklist, esiti, evidenze e revisioni storiche; protezione degli snapshot pubblicati.
5. Registro Gap con filtri, stato operativo, scadenze, impatti ed evidenze di verifica.
6. Dashboard con contatori riconciliabili e drill-down sulla stessa popolazione.
7. Verifica TypeScript, lint, test delle regole di dominio, build e avvio locale, navigazione desktop/mobile e documentazione README.

La disponibilità di questo prototipo non implica la realizzazione dell'intero database proposto: i contratti di dominio sono predisposti per un adattatore futuro, mentre la prima versione usa dati locali in memoria.


### 17.4 Stato della prima versione navigabile

Realizzata una prima interfaccia locale con sidebar responsive, otto aree principali, elenchi e dettagli collegati. Disponibili ricerca e filtri, creazione di progetti e bozze assessment in memoria, editor degli esiti non pubblicati, consultazione degli snapshot storici e aggiornamento dello stato Gap con vincolo di retest per la chiusura. Il catalogo tecnico legge i codici da tutti e tre gli Excel: 258 gruppi famiglia/codice con occorrenze originali conservate; sottoinsieme Componenti di 111 codici. I nove riferimenti normativi mostrati sono famiglie rappresentative ancora da validare.

Restano fuori da questa prima versione: gestione completa delle associazioni per nuovi asset/progetti, configurazione di nuovi campioni, pubblicazione e creazione delle revisioni, adozione di assessment dipendenti e workflow completo del catalogo. I relativi vincoli di dominio rimangono descritti nel piano; la loro presenza documentale non implica implementazione. Nessuna autenticazione, persistenza remota, Supabase o acquisizione allegati. Le modifiche della demo si azzerano ricaricando la pagina.

Verifiche: sei test di dominio, TypeScript, lint, build di produzione e avvio Next.js locale; controlli HTTP su 17 percorsi e assenza delle route Importazioni/upload. Collaudo browser di editor, motivazioni obbligatorie, revisioni in sola lettura, categorie, creazione progetto/assessment e viewport mobile a 390 px. Gli originali Excel sono invariati. Comandi e limiti sono riportati in README.md.


## 18. Correzione delle associazioni normative e semplificazione UI

Su richiesta dell’utente, il catalogo ora espone associazioni consultabili in entrambe le direzioni fra riferimenti e criteri. Lo script tecnico ricostruisce 101 riferimenti contestuali distinti per fonte, ambito e sottorequisito, con 258 codici tecnici condivisi. Il numero dei contesti non è un conteggio di obblighi legali unici né una metrica di assessment.

Origini dei collegamenti: criterio esplicito in colonna F dei fogli principali/FPC; appartenenza a blocchi di matrice ZB identificati dalle intestazioni; rimandi espliciti compatibili e blocco comune ZB1; gate della dashboard servizio che collega le checklist Web/iOS/Android al requisito Sezione III c). Rimandi non risolvibili restano segnalati. I trattini nelle matrici sono conservati come esclusioni documentali, consultabili su richiesta e distinti da esiti N/A. Nessun esito operativo è importato. Le edizioni e le equivalenze restano da validare.

Le varianti testuali dello stesso punto sono conservate senza moltiplicarne il riferimento; i sottopunti dei terminali e i tre punti dell’Allegato 4 rimangono distinti. I requisiti senza criterio tecnico esplicito, incluso B2, non ricevono associazioni inventate. Le nove famiglie usate nelle fixture demo non sostituiscono il catalogo estratto, e i collegamenti dalla sezione Perimetro dell’assessment portano al riferimento effettivo.

La Dashboard mostra tre indicatori e le attività da riprendere; grafici e regole sono espandibili. Nel Catalogo la vista predefinita è Riferimenti, con ricerca, filtro per ambito e paginazione. Ogni riferimento apre i propri criteri; ogni criterio mostra i riferimenti associati, con ulteriori informazioni espandibili. È disponibile anche il filtro dei criteri per riferimento. Note normative, provenienza e snapshot sono conservati in sezioni secondarie. Rimossi banner decorativi e intestazioni tecniche ripetute.

Restano invariati: regole KPI, evidenze, revisioni pubblicate in sola lettura, distinzione fra categorie e implementazioni delle componenti, assenza di Importazioni UI, autenticazione, Supabase e upload effettivi. Gli Excel originali rimangono invariati.

## 19. Assessment autonomi e compilazione completa — decisioni confermate

Questa sezione aggiorna il perimetro operativo delle sezioni precedenti; l’analisi documentale e le anomalie degli Excel rimangono conservate. Le dipendenze documentali rilevate nelle fonti non costituiscono dipendenze fra gli assessment della web app.

### 19.1 Separazione del dominio

- Conto di pagamento: tre assessment autonomi, Web, App iOS e App Android, tutti e soltanto su **Allegato 1, Sezione III, c)**. Ognuno contiene tutti i 55 criteri WCAG del rispettivo foglio, con esiti, evidenze, Gap e storico indipendenti. Il servizio raccoglie le tre valutazioni senza fonderle.
- Codometro: assessment prodotto autonomo con il modello comune ricavato dal suo Excel. La fixture comprende 224 codici tecnici distinti e 394 verifiche per criterio/contesto, con 47 riferimenti diretti. Sono incluse anche le voci delle matrici indicate come escluse nelle fonti: nel nuovo assessment l’applicabilità va decisa esplicitamente. Il catalogo conserva la selezione originale senza importarla come esito corrente.
- Ogni componente concreta ha una valutazione autonoma soltanto su **Allegato 1, Sezione IV, d) — Servizi bancari per i consumatori**, con 111 criteri, incluso UNI 11.8.5. Categorie funzionali e istanze restano distinte. Rimossi utilizzi e dipendenze dimostrativi da servizi e prodotti.
- Prodotti e componenti condividono modelli di checklist, mai risultati: nessuna propagazione automatica, adozione o dipendenza degli esiti. Progetti e appartenenze di portafoglio non creano dipendenze di assessment.

### 19.2 Regole operative aggiornate

L’applicabilità è una decisione sul riferimento normativo (Sì/No/Da definire), motivata obbligatoriamente per No. Per un criterio condiviso tra più riferimenti, basta un riferimento applicabile per mantenere attiva la relativa verifica. Se tutti sono non applicabili la compilazione è sospesa e il criterio entra nei non applicabili; i risultati precedenti sono conservati ma esclusi dai conteggi attivi. Le decisioni indefinite restano riconoscibili.

Rimosso dall’editor il campo “Collegamento del criterio”: le associazioni normative provengono dal catalogo e non sono una scelta tecnica da esporre al compilatore. **Non verificabile** non è più un esito ammesso: gli esiti sono Conforme, Non conforme e Non applicabile; l’assenza di esito resta Da valutare. Le eventuali classificazioni precedenti degli Excel restano soltanto nello snapshot documentale originale, senza conversioni arbitrarie.

Ogni verifica non conforme genera automaticamente un solo Gap nell’assessment d’origine. Il salvataggio ripetuto non duplica il Gap. Se il criterio torna Conforme, il Gap passa In verifica, senza chiusura automatica; per chiuderlo occorrono esito Conforme, note ed evidenza di retest. Un Gap chiuso si riapre se torna la non conformità. Una successiva esclusione dal perimetro non cancella il Gap o la sua traccia storica. La fixture iniziale ha sei assessment e dodici Gap fittizi, due per assessment.

### 19.3 Modalità, testi ed evidenze

Lettura è la modalità iniziale; Compilazione consente le modifiche sulle bozze. Pubblicazione consentita solo con applicabilità definita e criteri applicabili compilati; revisioni pubblicate e storico sono in sola lettura. Nuova revisione congela lo snapshot della pubblicata e copia dati indipendenti nella bozza successiva, senza alterare lo storico.

Descrizioni del criterio e del riferimento sono visibili nell’editor; i riferimenti sono presenti anche nelle tabelle dei criteri. Le spiegazioni sono estratte dalle colonne esplicative B dei fogli WCAG e N/O dei fogli principali: **226 dei 258 codici hanno una descrizione; 32 ne sono privi** e sono segnalati senza inventare testi. Le varianti di fonte restano tracciate. Per WCAG si privilegiano i testi dei fogli WCAG: esistono discrepanze editoriali con descrizioni in righe dei fogli principali (esempio: S!N290 associata a WCAG 1.1.1 contiene una spiegazione di caratteristiche sensoriali). La priorità di visualizzazione non risolve la validazione normativa della fonte. Le componenti riportano d) senza testo normativo completo: la descrizione completa resta da integrare; non viene sostituita arbitrariamente con d)(i).

Evidenze multiple per criterio: immagini, video, PDF e link HTTP/HTTPS. File selezionati localmente con anteprima, rimozione e salvataggio in memoria mediante blob URL; nessun endpoint upload o trasferimento a un server. Gli URL sono liberati alla fine della vita del provider e non al cambio pagina, per mantenere consultabili anche gli snapshot di sessione. Ricaricando la pagina si perdono tutte le modifiche e gli allegati, come concordato.

**A27 — nuova ambiguità documentale:** descrizioni mancanti o discordanti fra fogli, da validare con la baseline normativa.

### 19.4 Riepiloghi e modello dati

Grafici nella Dashboard e nel dettaglio assessment:
- Riferimenti: totale, applicabili, non applicabili e da definire. Nel dettaglio il conteggio è sul perimetro della revisione selezionata; nella Dashboard è la somma delle decisioni dei singoli assessment, non un numero di obblighi legali unici.
- Criteri: totale delle verifiche criterio/contesto, presi in esame (criteri attivi con esito), conformi, non conformi e non applicabili. I non applicabili comprendono gli esiti N/A e le verifiche fuori perimetro per riferimento, senza duplicarli. L’eventuale applicabilità indefinita non è conteggiata come esaminata. La copertura resta esaminati/criteri attivi, distinta dalla conformità.

Aggiornamento del modello relazionale previsto: `assessment_reference_decision` per applicabilità/motivazione e versione; `assessment_check_reference` per collegamenti multipli della stessa verifica; `criterion_description_source` per testi/varianti/celle di provenienza; `evidence` con tipo e metadati; chiave univoca Gap su assessment/verifica, riutilizzata fra revisioni dello stesso assessment. Snapshot di verifiche e decisioni normative versionati insieme. Il prototipo implementa questi contratti in TypeScript e memoria locale; schema remoto e storage restano futuri.

Interfaccia alleggerita: rimosse schede Relazioni/Utilizzi, anagrafica spostata nei Dettagli, ridotte label decorative e istruzioni ripetute. Liste criteri paginate e filtrabili; le descrizioni essenziali sono immediatamente accessibili tramite Apri/Valuta.

### 19.5 Verifica della versione aggiornata

Quindici test di dominio superati, controllo TypeScript e lint senza errori, build di produzione e smoke test su 23 percorsi con HTTP 200. Route Importazioni e API upload assenti (404). Nel browser verificati cambio Lettura/Compilazione, salvataggio di una nuova non conformità con immagine locale e link, creazione del Gap, applicabilità motivata, aggiornamento dei grafici, pubblicazione, nuova revisione e storico bloccato. SHA-256 dei tre Excel invariati.

## 20. Sidebar e verifica della copertura dei criteri

Sidebar riordinata: Dashboard, Catalogo normativo, Assessment, sottomenu **Perimetro** (Servizi, Prodotti, Componenti), Progetti e Gap. Il sottomenu è espandibile, accessibile tramite tastiera e aperto inizialmente sulle pagine del perimetro. Aggiunto spazio fra logo e Dashboard.

Verifica indipendente in lettura su tutte le celle dei tre Excel: nessun codice iniziante con UNI/WCAG e localizzatore numerico esplicitamente elencato risulta assente dai 258 codici del catalogo. Ripetizioni della stessa coppia famiglia/codice sono raggruppate, mantenendo le occorrenze. Conteggi per file, non sommabili per sovrapposizione: Servizio 192 codici unici; Prodotto 224; Componenti 111 per categoria e 111 unici complessivi. Le righe ripetute e i rimandi in prosa non equivalgono a nuovi codici distinti.

La copertura del catalogo non equivale alla copertura di ogni checklist: i tre assessment Conto di pagamento comprendono ciascuno soltanto i 55 criteri Web/App relativi alla Sezione III c), secondo il perimetro confermato. Gli altri 137 codici rilevati nel file Servizio sono consultabili nel catalogo ma non sono attualmente compilabili in questi tre assessment. Per valutarli occorre definire un ulteriore perimetro di assessment del servizio; non sono stati aggiunti implicitamente ai canali. Il prodotto comprende i suoi 224 codici (394 verifiche criterio/contesto); ogni componente comprende i propri 111 codici.

“Hardware”, “Software non Web” e “Documenti” sono etichette descrittive inserite nella fixture del prodotto per indicare parte fisica, applicativo installato e documentazione. Non identificano tre nuovi prodotti né tre assessment separati e non costituiscono una classificazione del Codometro già validata. I contesti effettivi delle verifiche provengono dalle righe e dai capitoli delle matrici Excel, mantenuti separati dai metadati dimostrativi dell’anagrafica.


## 21. Chiarimento: assessment generale del servizio e voce Analisi

L’utente ha precisato che **Conto di pagamento · Servizio è un quarto assessment**, distinto e aggiuntivo rispetto a Web, App iOS e App Android. Questo chiarimento sostituisce la precedente interpretazione limitata ai tre canali nelle sezioni 19–20.

Aggiunto ASM-007 con tutti i **192 codici distinti** del file Servizio: 360 verifiche criterio/contesto e 32 riferimenti diretti (inclusi FPC). Le tre checklist digitali restano da 55 criteri ciascuna sul solo III c). Il riferimento III c) è consultabile anche nel perimetro generale, ma le sue 55 associazioni di tipo `assessment_reference` non creano copie delle checklist digitali nell’assessment generale; eventuali criteri presenti anche nelle matrici ZB mantengono il proprio contesto documentale indipendente. Nessun risultato o Gap viene ereditato dai canali o da prodotti/componenti.

La pagina del servizio mostra prima Servizio, poi Web, App iOS e App Android. Nuovo assessment permette di scegliere Servizio o uno dei tre canali, predisponendo la relativa checklist completa. La fixture comprende ora sette assessment, 1.141 verifiche criterio/contesto e 14 Gap fittizi. Il catalogo rimane di 258 codici condivisi, con gli originali invariati.

Nel menu **Assessment è rinominato Analisi**; URL tecnici `/assessments` e denominazione delle valutazioni nei dettagli restano invariati. Sidebar: Dashboard, Catalogo normativo, Analisi, Perimetro (Servizi, Prodotti, Componenti), Progetti, Gap.

Verifica: 16 test di dominio, incluso confronto dei 192 codici dell’assessment generale con tutti i codici del file Servizio, isolamento dai tre canali e controllo dei rimandi III c). Smoke test esteso a 24 percorsi.

## 22. Terminologia dell’interfaccia

Su richiesta dell’utente, “assessment” è sostituito con **analisi** in tutta l’interfaccia: titoli, pulsanti, schede, tabelle, ricerca, messaggi, guida, descrizioni demo e metadati. Articoli e accordi adattati (Nuova analisi, Analisi creata, Analisi dimostrative collegate). Gli identificatori interni e i percorsi tecnici restano stabili per conservare la navigazione esistente. I testi originali delle fonti non vengono riscritti.

La modalità iniziale rimane Lettura: il pulsante della riga è Apri. Selezionando Compilazione diventa Valuta; le revisioni pubblicate e storiche rimangono in sola lettura. Verificata nel browser la comparsa di Valuta nella compilazione dell’analisi generale del Conto di pagamento. TypeScript e lint superati.

## 23. Consolidamento: dati Excel, dashboard e flussi operativi

Le decisioni di questa sezione prevalgono sui prototipi descritti nelle sezioni precedenti; analisi e ambiguità documentali restano conservate.

### Origine degli esiti e associazione del riferimento

Su richiesta esplicita dell’utente, le fixture di esito sono sostituite dai risultati effettivamente presenti negli Excel. `scripts/prepare_analysis.py` legge i file in sola lettura tramite `source_workbooks.py` e produce `src/data/analysis-seed.json`. Ogni verifica conserva file, foglio, cella, SHA-256 ed esito originale; note, riferimenti testuali di evidenza e interventi sono riportati dalle rispettive colonne. Gli allegati citati negli Excel non vengono inventati o caricati.

Una verifica corrisponde a una cella fisica di esito e al suo specifico riferimento normativo. Nessuna lista di riferimenti alternativi viene mostrata nella tabella o nell’editor Valuta. Il catalogo mantiene le relazioni documentali complete. Le espansioni delle matrici non replicano gli esiti: ciascuna cella è importata una volta, incluso il blocco comune ZB1. Trattini di selezione delle matrici esclusi dalle verifiche; righe vuote autentiche conservate. Celle unite utilizzate soltanto per ricostruire l’applicabilità dichiarata. I gate espliciti delle formule originali, incluso il blocco ZB4 CO non condizionato, determinano il conteggio di perimetro senza inventare equivalenze normative.

Popolazione preparata: analisi generale Servizio 1.354 verifiche (incluse quelle fuori perimetro); Web, iOS e Android 55 ciascuna; Codometro 440; quattro componenti da 111 ciascuna. Totale preparato 2.403 verifiche fisiche, distinto dai 258 codici del catalogo. Nove analisi iniziali, nessuna revisione storica inventata.

Riconciliazione del servizio, riunendo le quattro analisi: **1.053 verifiche in perimetro = 364 conformi + 263 non conformi + 408 non applicabili + 18 esiti storici Non verificabile**. Le 466 verifiche fuori perimetro sono conservate e non entrano nei risultati. Per il prodotto: **315 verifiche tecniche = 56 conformi + 93 non conformi + 157 non applicabili + 9 Non verificabile**; il totale legacy 316 e i 94 non conformi includono anche un controllo diretto sul riferimento, che resta nei dati originali e non viene trasformato in un criterio artificiale. Tre verifiche prodotto hanno applicabilità da confermare: gli esiti originali sono visibili, ma la decisione va completata prima di compilarle. Le quattro checklist delle componenti sono vuote: **444 Da valutare, zero esiti inventati e zero Gap**.

Gli esiti storici Non verificabile rimangono nell’attributo di provenienza e diventano Da valutare nell’interfaccia, senza convertirli in Conforme/Non conforme/N/A. Il compilatore può consultarne l’origine nell’editor. I criteri fuori perimetro non vengono confusi con l’esito Non applicabile; le decisioni ancora indefinite sono segnalate e gli esiti già riportati nella fonte restano nel riepilogo delle osservazioni. Le dashboard mostrano i criteri in perimetro, con i vuoti/valori storici da riesaminare nel residuo.

### Componenti, dashboard e ordine

Scheda Componenti con esattamente **Metodi di identificazione, Firme elettroniche, Sicurezza, Servizi di pagamento**, ciascuna con la propria analisi. Rimosso il tab Categorie funzionali e la duplicazione della classificazione nella tabella; i tipi rimangono un metadato interno distinto dalle istanze, per un’eventuale futura gestione di più implementazioni.

Dashboard suddivisa in tre viste complessive, **Servizi / Prodotti / Componenti**, selezionabili tramite tab. Ogni vista filtra indicatori, grafici e attività sulla relativa tipologia; il progetto è un filtro ulteriore. Ordine comune delle analisi: Servizio, Prodotto, quattro Componenti, Web, iOS, Android. Nella singola dashboard sono presenti soltanto le analisi della tipologia selezionata. Progetti resta un contenitore organizzativo opzionale, spostato sotto Gap nella sidebar.

### Nuova analisi e compilazione in due passaggi

Nuova analisi dalla pagina generale o Dashboard crea un **nuovo prodotto o servizio** con nome, progetto e responsabile. Un servizio ha l’analisi generale e, se selezionati, i canali aggiuntivi Web/iOS/Android. Il nuovo elemento è visibile nel relativo elenco; checklist, applicabilità ed esiti non sono copiati come risultati dagli elementi esistenti. Le nuove checklist riusano la struttura normativa ma azzerano esiti, evidenze e metadati operativi degli interventi. Nei dettagli di un elemento restano disponibili analisi ulteriori e revisioni.

Flusso: **1. Applicabilità dei riferimenti → 2. Valutazione dei criteri**. Una nuova analisi parte sul primo passaggio in Compilazione. La valutazione dei criteri viene abilitata solo dopo aver definito tutti i riferimenti. Il vincolo è applicato anche nel dominio, non soltanto ai pulsanti. Le analisi importate mantengono la consultazione in Lettura degli esiti preesistenti. Nell’editor del riferimento si sceglie soltanto l’applicabilità; rimossa la motivazione obbligatoria per No, secondo l’ultima indicazione dell’utente. Nella scheda Riferimenti sono rimossi riquadri degli esiti originali e relative note: quei dati sono conservati nella preparazione tecnica. Restano testo del riferimento, applicabilità e relativo comando di modifica.

### Gestione Gap

Generati inizialmente **356 Gap**, uno per ogni criterio non conforme non escluso dal perimetro: 263 nel servizio/canali e 93 nel prodotto. Applicabilità incerta segnalata senza cancellare una non conformità esplicita della fonte. Nessun Gap per i vecchi Non verificabile o per checklist vuote.

Registro paginato e filtrabile per **Servizio, Web, App, iOS, Android, Prodotto, Componenti**, oltre a stato, priorità e ricerca. Ogni riga riporta l’analisi di origine e l’intervento. Modifica apre una finestra con **stato, intervento proposto e responsabile**; l’assegnazione è apribile anche cliccando sul responsabile. I medesimi campi sono modificabili nel dettaglio Gap. Nessuna rubrica utenti o notifica è simulata: il responsabile è un nome inserito nella sessione. Mantenuti cronologia e vincolo di retest per la chiusura.

### Verifica e limiti

19 test di dominio coprono anche riconciliazione degli esiti, singolo riferimento per verifica, unicità delle celle, quattro componenti vuote, ordine, filtri e passaggio obbligatorio dall’applicabilità ai criteri. Verificati TypeScript e lint. Collaudo browser di dashboard per tipologia, creazione di nuovo prodotto con checklist vuota, filtri Gap e modifica di stato/intervento. Autenticazione, Supabase, database remoto e persistenza restano esclusi. Gli Excel originali non sono modificati; dati e allegati locali della sessione si perdono ricaricando la pagina.

### 23.1 Ordinamento della checklist

La tabella criteri consente l’ordinamento crescente/decrescente tramite intestazioni cliccabili o selettore: codice del criterio (con ordinamento numerico dei segmenti), riferimento normativo, esito e numero di evidenze. Disponibile il ripristino dell’ordine fisico Excel. Ordinamento applicato all’intera popolazione filtrata prima della paginazione; ricerca e filtri rimangono combinabili. Intestazioni con stato `aria-sort` per accessibilità.


## 24. Valutazione unificata e Gap manuali — ultime decisioni confermate

Questa sezione sostituisce le scelte precedenti di separazione fra Riferimenti/Criteri, blocco globale di compilazione e generazione automatica dei Gap.

- Un solo tab **Valutazione**: accordion del riferimento con descrizione, scelta inline **Applicabile? Sì/No**, criteri associati e avanzamento Completati x/y. Testo introduttivo: “Definisci l’applicabilità dei riferimenti e poi valuta i criteri.”
- Sì abilita subito i criteri di quel riferimento; non occorre completare gli altri. No nasconde i criteri del gruppo e li esclude dai risultati senza cancellarne gli esiti conservati. Lettura e revisioni storiche non permettono modifiche.
- Uno stesso punto normativo del perimetro, presente sia nel foglio principale sia in una matrice, è raccolto nello stesso accordion. Le decisioni del gruppo vengono aggiornate atomicamente, mantenendo gli identificatori originali delle singole verifiche. Sottopunti self-service e punti dell’Allegato 4 restano distinti. Il raggruppamento UI non certifica equivalenze normative o edizioni.
- I criteri fuori perimetro non sono mostrati nelle tabelle. Il filtro dei riferimenti contiene soltanto i punti dell’analisi corrente con applicabilità Sì o da definire; i punti No rimangono riconoscibili negli accordion per poter cambiare la decisione. Ricerca, filtro esiti, ordinamento e paginazione restano disponibili. Non viene ripetuta una lista di normative sulla riga del criterio: il contesto è l’accordion padre.
- Rimossi dal catalogo il tab **Note e fonti** e il riquadro **Provenienza e note** del riferimento. Provenienza, anomalie e snapshot restano nei JSON e in questo piano. La provenienza del singolo esito resta consultabile nell’editor del criterio.
- **Creazione manuale dei Gap**, confermata dall’utente: il registro iniziale contiene soltanto **tre esempi**, basati su un criterio non conforme Web, uno prodotto e uno del servizio generale. Gli altri esiti Excel non sono cancellati o trasformati. Nessun nuovo Gap nasce automaticamente da una valutazione.
- **Aggiungi Gap**: scelta dell’analisi e di un criterio non conforme nel perimetro, intervento proposto e responsabile. I criteri già associati a un Gap attivo sono indicati e non selezionabili; il dominio rifiuta duplicazioni e criteri conformi/N/A/fuori perimetro. Le variazioni successive di un criterio aggiornano soltanto i Gap già esistenti.
- **Compila un esempio** nell’editor Gap riempie stato, responsabile di esempio e intervento, senza salvare automaticamente. **Modifica** e clic sul responsabile permettono stato/intervento/assegnazione. **Elimina** richiede conferma e marca il Gap rimosso nella sessione; **Annulla eliminazione** lo ripristina se non esiste già un Gap attivo per lo stesso criterio. L’esito della verifica rimane invariato e il Gap eliminato non viene ricreato automaticamente.

21 test di dominio includono associazioni per accordion, abilitazione locale per riferimento, tre esempi, creazione manuale, prevenzione duplicati e rimozione recuperabile. Verifiche browser: Sì/No inline, scomparsa dei criteri esclusi, ordinamento numerico e creazione di un nuovo Gap da un criterio selezionato. Restano validi import degli esiti Excel, quattro componenti, tre dashboard per tipologia, ordine delle analisi, nuove analisi su nuovi prodotti/servizi e assenza di Supabase/persistenza remota.

### 24.1 Contesto esplicito della Dashboard

I tab Servizi/Prodotti/Componenti restano generici. Titolo secondario e selettore identificano però l’elemento visualizzato (ad esempio Servizio: Conto di pagamento, Prodotto: Codometro). Se sono presenti più elementi è disponibile anche il totale della tipologia. Selezione dell’elemento e progetto filtrano insieme indicatori, grafici e attività.

### 24.2 Nome della piattaforma

Nome visualizzato aggiornato a **EAA Evaluation Platform** in logo testuale, titolo della scheda e footer. Le analisi e le denominazioni storiche delle sezioni precedenti rimangono conservate.


## 25. Più servizi e assessment trasversali

- Aggiunti i servizi dimostrativi **Mutuo** e **Global Multimanager**, con analisi generali autonome ASM-010/011, senza esiti, applicabilità o evidenze copiati. Le checklist usano il modello esistente; non attestano la correttezza del perimetro normativo dei nuovi servizi, ancora da validare.
- Su indicazione dell’utente, **Web, App iOS e App Android sono gli stessi assessment trasversali ai tre servizi**. Un unico record per canale (ASM-001/005/006), con relazioni molti-a-molti verso i servizi tramite `sharedServiceIds`; nessuna copia degli esiti o dei Gap. L’asset originario resta come provenienza tecnica e non indica esclusività. In futuro la relazione relazionale sarà `assessment_services(assessment_id, service_id)`.
- Gli esiti Excel originali sono conservati, anche negli assessment condivisi. Il collegamento ai servizi di prova è una decisione dimostrativa dell’utente e non un nuovo esito proveniente dagli Excel. La modifica di un assessment condiviso ha effetto in tutti i servizi collegati.
- Elenco Analisi raggruppato in quattro accordion: **Servizi (3), Prodotti (1), Componenti (4), Assessment (3)**. “Assessment” è il nome richiesto per il solo gruppo Web/iOS/Android; il resto della piattaforma mantiene “Analisi”. Ricerca e stato si applicano ai gruppi.
- Schede dei servizi: analisi specifica e accesso ai tre assessment condivisi. Dashboard: selettore dei tre servizi e riepilogo comparativo; conteggi complessivi su record unici, senza moltiplicare gli assessment o i Gap per il numero dei servizi. I totali dei singoli servizi si sovrappongono e non devono essere sommati. Nuovi servizi si collegano agli assessment condivisi esistenti, senza crearne copie.
- Confermata e applicata la semplificazione: nelle schede dei servizi la tabella ripetuta Web/iOS/Android è sostituita con un unico collegamento al gruppo Assessment.

Validazione: 23 test di dominio, TypeScript, lint e smoke su 33 percorsi. Originali Excel invariati; dati e relazioni rimangono locali alla sessione.


## 26. Deploy senza database — autorizzato

L’utente ha autorizzato il deploy della versione dimostrativa nel proprio account **Vercel**. Aggiunti `vercel.json`, runtime Node.js 22 e `.vercelignore`: Excel originali, documentazione e strumenti tecnici esclusi dall’upload; catalogo ed esiti già presenti nell’interfaccia inclusi. Nessuna autenticazione applicativa, database, Supabase, storage remoto o variabile segreta aggiunti. Rimane lo stato in memoria per visitatore, azzerato al reload. La pubblicazione richiede l’accesso dell’utente a Vercel; l’autorizzazione al deploy non costituisce prova di pubblicazione riuscita.

Deploy completato il 26 ottobre 2026: https://eaa-evaluation-platform.vercel.app — stato Vercel READY, deployment `dpl_42dB6Gk3CuNGboyGo46iGdqP5vya`. Verificati dashboard e raggruppamenti Analisi sul dominio definitivo.


### 26.1 Semplificazione Dashboard — 27 ottobre 2026

Rimosso il filtro per progetto dalla Dashboard su richiesta dell’utente. Indicatori e riepiloghi dipendono dalla tipologia e dal servizio/prodotto/componente selezionato, considerando tutti i progetti. Rimangono la sezione Progetti e le relative associazioni dei dati.


## 27. Criteri dei rimandi ZB nei riferimenti vuoti — 27 ottobre 2026

Su richiesta dell’utente, i gruppi della Valutazione senza verifiche ricevono i criteri delle tabelle ZB esplicitamente richiamate nelle celle F dei fogli principali. Il resolver legge anche i riferimenti ereditati da celle unite. Preferisce la tabella nello stesso workbook; se assente usa un’unica tabella omonima disponibile nelle fonti, conservando il rimando tra workbook. Non sceglie fra più alternative ambigue. I richiami condizionali Web/Documento/Software conservano il contesto di capitolo e le selezioni incluse della matrice; i richiami “Tutti i criteri” includono tutte le righe codificate.

- III, a): rimandi F4/F5 del file servizio a ZB1/ZB2 del file prodotto. 78 criteri distinti, con indicazione di entrambe le tabelle; nessun esito Codometro trasferito al servizio.
- III, c): aggiunte 78 verifiche tecniche ZB4 al riferimento generale prima vuoto. Sono nuove valutazioni nel contesto del riferimento, separate dalle 55 verifiche importate di ciascun assessment Web/iOS/Android, che rimangono immutate.
- Prodotto: i cinque punti I, b), ii)–vi) prima vuoti ricevono 55 criteri ciascuno dai rimandi a ZB1, rispettando le selezioni di capitolo presenti nella matrice.
- Un solo criterio per gruppo normativo, anche se richiamato da più ZB; verifiche sotto riferimenti diversi rimangono autonome. I gruppi già popolati non vengono estesi dal fallback.
- Nuove verifiche con esito nullo, nessuna nota o evidenza copiata. `catalogSource` conserva file/foglio/cella del codice, hash e celle del rimando; `source` continua a indicare esclusivamente una reale cella di esito importato. Identificatori originali stabili, nuovi identificatori deterministici per riferimento e criterio.
- Catalogo aggiornato con i collegamenti espliciti `tableLinks` e associazioni `table_reference`. Nessun criterio inventato per riferimenti senza codici né rimandi ZB. Restano da validare le edizioni e la pertinenza normativa dei rimandi tra workbook; l’espansione riproduce il catalogo documentale richiesto, senza certificare equivalenze normative.
- Totali operativi aumentati per le nuove verifiche da compilare: 1510 verifiche del servizio generale (1354 celle originarie + 156 nuove), 715 del prodotto (440 originarie + 275 nuove). I conteggi storici delle celle Excel e i relativi esiti restano separati e invariati.

24 test di dominio coprono completezza dei rimandi, deduplicazione, indipendenza degli esiti, applicabilità, coerenza del catalogo e hash degli originali. Nessun database aggiunto.

Pubblicazione completata: deployment `dpl_HJM359s3cVmiatRTLzvMJjYvfv4y`, Vercel READY. Verificati online il gruppo III, a) con 78 criteri ZB1/ZB2 e apertura dell’editor in Compilazione con riferimento corretto e campo evidenze.


## 28. Compilazione e consultazione integrate — decisioni confermate

- Catalogo consultabile dentro **Analisi** con il pulsante **Consulta criteri** e nei riferimenti/criteri della Valutazione. Pannello laterale con ricerca, descrizioni, associazioni e paginazione. Rimossa la voce Catalogo normativo dalla sidebar; i collegamenti legacy `/catalog` e `/catalog/:id` rimandano ad Analisi aprendo la consultazione richiesta. Dati, descrizioni mancanti e ambiguità documentate restano preservati.
- Editor della verifica in un pannello laterale. Descrizione e riferimento sono espandibili senza uscire dalla compilazione. Switch **Lettura / Compilazione** sulla stessa riga dei tab Valutazione/Evidenze/Gap/Storico. Revisioni storiche e pubblicate rimangono bloccate.
- **Salva e successivo** percorre i criteri applicabili del gruppo corrente secondo ricerca, filtri e ordinamento, anche oltre la pagina corrente. Il salvataggio semplice chiude il pannello; l’ultimo criterio del gruppo dispone del solo salvataggio.
- Con **Non conforme** compaiono criticità, intervento proposto, responsabile, priorità e scadenza. Criticità e intervento sono richiesti; assegnazione e scadenza possono restare da definire. **Salva valutazione** valida e salva atomicamente esito e Gap. Nessun salvataggio parziale in caso di dati invalidi. Il Gap viene creato nel registro oppure aggiornato mantenendo l’identificatore esistente; non si duplica. Un criterio successivamente conforme porta il Gap in verifica; rimangono le regole del retest per la chiusura.
- Questo flusso sostituisce la sola creazione manuale dal registro per le nuove valutazioni. Rimane Aggiungi Gap per le non conformità storiche senza Gap; nessuna creazione massiva dei Gap all’avvio.

## 29. Esportazione delle analisi e pulizia delle diciture

- Pulsante **Esporta Excel** nella singola analisi: `.xlsx` della revisione corrente o storica visualizzata, con cinque fogli: Riepilogo, Riferimenti, Criteri, Evidenze, Gap. Valori di sessione inclusi; nel foglio Gap lo stato è quello corrente dei record collegati, senza inventare uno storico Gap mai registrato.
- Workbook con intestazioni formattate, filtri, righe bloccate, descrizioni e applicabilità. Comprende anche i criteri esclusi, distinti per applicabilità, per non cancellare informazioni registrate. Celle testuali esplicite, mai formule ottenute dai testi dell’utente. Nessuna dipendenza o chiamata server necessaria per generare l’export.
- Link HTTP/HTTPS conservati come testo. Allegati locali elencati per tipo e nome, senza includere i binari né esportare URL `blob:` inutilizzabili fuori dalla sessione. La limitazione è indicata nel riepilogo del workbook.
- Rimossa dalla Dashboard la dicitura “Esiti dai file Excel · 26 ott 2026”; footer e guida aggiornati. Ordinamento iniziale non più presentato come “Ordine Excel”. Metadati tecnici della provenienza rimangono conservati.

Validazione: 26 test di dominio, TypeScript e lint. Export aperto con un lettore XLSX indipendente: cinque fogli, 1510 criteri e Gap della sessione. Collaudo browser: Non conforme mostra campi Gap; un unico salvataggio crea il Gap nel registro e apre il criterio successivo; consultazione normativa senza cambio pagina; download Excel con dati compilati nella sessione. Persistenza, Supabase e caricamento remoto di allegati restano esclusi.

### 29.1 Ordine del pannello Valuta

Su richiesta dell’utente, le evidenze precedono la sezione Gap: esito, criticità/note, evidenze, intervento e assegnazione. Il salvataggio atomico rimane invariato.

Pubblicazione finale: `dpl_2ff3sQ7V99j1wvgCTfkCPiDZ1WVG`, stato Vercel READY. Verificati online lo switch accanto a Valutazione, il pannello laterale con evidenze prima dei Gap, i collegamenti legacy al catalogo integrato e il pulsante Esporta Excel.


## 30. Analisi integrate negli oggetti — 27 ottobre 2026

- Rimossa la voce autonoma Analisi dalla sidebar. Il gruppo prima denominato **Perimetro** si chiama ora **Analisi**, con Servizi, Prodotti, Componenti e Assessment. Gli assessment Web/iOS/Android restano trasversali ai servizi e accessibili in un solo punto.
- Le liste delle tre tipologie includono **Valuta** e avanzamento delle analisi proprie dell’oggetto; la scheda apre direttamente la valutazione completa, senza una seconda tabella intermedia delle analisi. Eventuali analisi multiple sono selezionabili nella scheda. Per servizi, un collegamento conduce agli assessment condivisi, senza duplicare dati o valutazioni.
- Rimossi il pulsante **Dettagli** e il relativo pannello nella scheda oggetto, come richiesto durante la revisione. Responsabile, versione, descrizione e categoria rimangono nei dati, senza esporre un pannello aggiuntivo nel percorso di compilazione.
- **Catalogo normativo** è il nome del pulsante di consultazione, disponibile nelle pagine delle tipologie e nelle schede. Non è una voce autonoma della navigazione.
- Percorsi canonici delle valutazioni: `/services/:id?analysis=:id`, `/products/:id?analysis=:id`, `/components/:id?analysis=:id`; canali condivisi in `/channels?analysis=:id`. I precedenti link `/assessments/:id` portano al contesto corrispondente per i dati iniziali; le nuove creazioni aprono direttamente il nuovo percorso canonico. `/assessments` porta alla pagina Servizi. I link legacy del catalogo aprono il pannello nella pagina Servizi.
- Rimangono compilazione/lettura, esito e Gap salvati insieme, evidenze prima dei campi Gap, storico ed export della revisione visualizzata. Nessuna migrazione o duplicazione di dati, autenticazione o database remoto.

### 30.1 Creazione Gap soltanto dalla valutazione

Rimossi il pulsante **Aggiungi Gap** e il relativo dialogo dal registro. Un Gap si crea salvando la valutazione Non conforme con criticità e intervento compilati. Il registro permette consultazione, filtri, modifica dello stato, intervento e responsabile, rimozione recuperabile e retest. Le tre righe iniziali di esempio rimangono. Questo supera la scelta precedente di consentire anche la creazione manuale dal registro.

Validazione: 27 test di dominio, TypeScript e lint; smoke esteso a 38 percorsi con verifica della destinazione dei vecchi link. Collaudo locale: Valuta apre la compilazione dentro la scheda servizio; un nuovo prodotto di prova apre direttamente la propria analisi nel contesto Prodotti.

Pubblicazione: `dpl_A6LgUd5YpUnZtJByJwJJ4KgyXG2U`, Vercel READY, https://eaa-evaluation-platform.vercel.app. Schede oggetto integrate senza pannello Dettagli e registro senza pulsante Aggiungi Gap.

## 31. Restyling dell’interfaccia — 27 ottobre 2026

Su richiesta dell’utente, adottato il riferimento visivo fornito: cornice arrotondata su fondo lavanda, navigazione chiara con selezione bianca, tipografia di sistema, azioni primarie scure e riepiloghi pastello. Il linguaggio visivo è condiviso da dashboard, liste, catalogo contestuale, accordion e pannello Valuta. Su schermi piccoli la cornice si estende a tutta la pagina e rimane il menu mobile.

La dashboard presenta tre indicatori compatti, un grafico a colonne degli esiti e un riepilogo circolare dell’applicabilità normativa. Le colonne mostrano conteggi reali della selezione corrente, senza inventare serie temporali o confronti. Presi in esame continua a includere Conforme, Non conforme e Non applicabile; non è una categoria da sommare alle altre. Etichette e valori testuali affiancano i colori. Conservati filtro per oggetto, tipologie, tabella servizi e collegamenti alle analisi.

Nessuna variazione al modello dati, alle relazioni normative o ai flussi: evidenze prima dei Gap, salvataggio atomico, revisioni ed export invariati. Il cambio pagina riporta all’inizio il nuovo contenitore scorrevole. Nessun database remoto o nuova dipendenza.

### 31.1 Contrasto e leggibilità

A seguito della revisione dell’utente, testi principali portati a 14–16 px, titoli 20–32 px, testi secondari prevalentemente 12–14 px. Carattere di sistema con pesi più leggibili, testi secondari scuri anche sulle superfici pastello, bordi dei controlli più evidenti e azioni alte almeno 44 px. Focus da tastiera ad alto contrasto; le schede supportano frecce sinistra/destra, Home e End con un solo tab selezionato nel percorso Tab. Conservati i dialoghi nativi con chiusura Escape e ripristino del focus. Il registro Gap è focalizzabile e scorrevole da tastiera, con azioni sempre visibili nella colonna finale.

Verificati nel browser colori e dimensioni effettive su dashboard, elenco servizi, analisi prodotto e pannello Valuta; corretti anche testi secondari e stati vuoti a contrasto insufficiente. Controllo mirato del rapporto testo/sfondo a 4,5:1; non costituisce una certificazione completa della piattaforma.

Validazione finale: 27 test di dominio, TypeScript, lint e smoke dei 38 percorsi superati. Controllo browser di contrasto e dimensioni nelle viste principali; schede provate con frecce e Home, chiusura del pannello con Escape. I dati e gli originali restano invariati.

Pubblicazione: `dpl_B1XvS98FQYusjvMraGJG9KAzr5Eb`, Vercel READY, https://eaa-evaluation-platform.vercel.app. Verificati online dashboard, contrasto dei testi e focus completo nelle schede.

## 32. Compilazione diretta senza selettore di modalità

Rimosso lo switch Lettura/Compilazione su richiesta dell’utente. Tutte le analisi correnti non pubblicate si aprono direttamente in compilazione, anche se contengono esiti già registrati. Riferimenti applicabili e relativi criteri sono modificabili senza cambiare modalità. Rimangono le protezioni delle revisioni storiche e pubblicate; una nuova revisione torna automaticamente compilabile. Questa decisione sostituisce lo switch descritto nelle sezioni precedenti.

Verifica: TypeScript, lint e 27 test superati. Collaudato online Valuta senza selezione di modalità: editor con esito, note, evidenze e salvataggio attivi. Pubblicazione `dpl_C1BonAGaeuYqPYdDbtYJiZqc8xSj`, Vercel READY.

## 33. Riepilogo degli esiti nella Dashboard

Sostituita la scheda “Verifiche compilate” con “Esiti della valutazione”: conteggi di Conformi, Non conformi, Non applicabili e Da valutare, barra di distribuzione e totale dei criteri in perimetro. Nessuna percentuale sintetica di conformità. Il riepilogo usa i medesimi filtri e conteggi di dominio, esclude i criteri fuori perimetro e considera una sola volta gli assessment condivisi nell’aggregato.

Il grafico dei criteri mostra soltanto i quattro esiti; rimosso “Presi in esame” dal grafico della Dashboard perché comprendeva anche categorie già rappresentate. Restano gli indicatori di avanzamento nelle analisi e nella tabella servizi. Conteggi e regole di applicabilità invariati.

Verifica: TypeScript, lint e 27 test superati; controllati nel browser i conteggi di Servizi, Prodotti e Componenti e la resa della scheda. Pubblicazione `dpl_4CMiuT5riRdyhEmVRS7b5jytFaiN`, Vercel READY; riepilogo verificato online.

### 33.1 Rimozione della scheda degli esiti

Su ulteriore richiesta dell’utente, rimossa interamente la scheda “Esiti della valutazione”, inclusi barra e conteggi. I due indicatori iniziali rimasti (Analisi da completare e Gap aperti) occupano lo spazio disponibile. Resta il grafico a quattro esiti “Esiti dei criteri”, insieme al riepilogo dei riferimenti normativi. Non viene ripristinata la precedente percentuale “Verifiche compilate”.

### 33.2 Servizio preselezionato

La Dashboard si apre con Conto di pagamento selezionato. Tornando alla tipologia Servizi viene riproposto lo stesso servizio iniziale. Restano disponibili gli altri servizi e “Tutti i servizi”; i riepiloghi seguono la selezione. In assenza del servizio iniziale, viene usato il primo servizio disponibile oppure il riepilogo complessivo.

### 33.3 Descrizione del perimetro

Nella Dashboard del Conto di pagamento aggiunta la dicitura “Perimetro: Servizio, WCAG, ZB4, ZB5 e FPC.” L’utente ha confermato che si tratta di una descrizione: nessuna modifica alla selezione dei criteri, all’applicabilità, agli esiti o ai conteggi. La dicitura non viene estesa automaticamente ai servizi di prova o alle altre tipologie.

## 34. Grafici degli assessment e pulizia della Dashboard

Aggiunti nella Dashboard Servizi quattro grafici a torta: WCAG Web, WCAG App iOS, WCAG App Android ed Esiti valutati del perimetro. I tre assessment sono condivisi tra i servizi; ogni record viene contato una sola volta nel riepilogo. I grafici seguono la selezione della Dashboard e usano gli esiti correnti, senza derivare valori dalle immagini di esempio.

Le torte comprendono Conformi, Non conformi e Non applicabili del criterio. Percentuali calcolate sui soli criteri valutati in perimetro. I criteri da valutare sono indicati separatamente; quelli fuori perimetro sono esclusi. Legende con nomi, conteggi e percentuali accompagnano i colori; assenza di risultati rappresentata senza percentuali inventate. Ogni grafico dei canali permette di aprire l’analisi corrispondente.

Rimossa interamente la disclosure “Esiti delle verifiche e regole di lettura”. Conservati i riepiloghi principali e i collegamenti operativi.

### 34.1 Perimetri descrittivi di Prodotti e Componenti

Aggiunte le diciture richieste: Prodotti — “Prodotto, ZB1, ZB2 e FPC”; Componenti — “Identificazione, Firme elettroniche, Sicurezza e Pagamenti”. Come per il Conto di pagamento, sono descrizioni nella Dashboard: nessun cambiamento ai dati normativi, alle checklist o ai conteggi.

## 35. Comandi della valutazione e chiarezza degli aggregati

Rimossi dalla testata delle valutazioni il selettore Revisione e il comando Pubblica/Nuova revisione. Conservati lo storico già registrato, le protezioni delle versioni storiche/pubblicate e l’export della versione visualizzata. Il pulsante Catalogo normativo è rimosso dalla testata delle schede di servizi, prodotti e componenti; rimangono le consultazioni contestuali di riferimenti/criteri e il catalogo nelle liste. I collegamenti diretti al catalogo restano funzionanti.

Chiarita la differenza tra riepilogo Dashboard e singola analisi: per il Conto di pagamento la Dashboard include Servizio più Web/iOS/Android (1044 + 3×55 = 1209 criteri; 33 + 3×1 = 36 riferimenti nelle analisi). Le ricorrenze normative nelle diverse analisi non sono riferimenti unici. Titolo e nota della Dashboard esplicitano il conteggio per analisi; nessuna modifica ai numeri.

## 36. Prodotti collegati ai servizi

Aggiunta alla tabella Servizi la colonna “Prodotti collegati”. Il Conto di pagamento presenta il collegamento al Codometro (SRV-001 → PRD-001), su richiesta dell’utente; non sono dedotte associazioni per Mutuo e Global Multimanager. Relazione descrittiva opzionale `linkedProductIds`: nessuna eredità di esiti, criteri, Gap o dipendenza di conformità. L’analisi del prodotto resta autonoma e il collegamento apre la sua scheda.

### Riconciliazione del perimetro Excel

Ricontrollata in sola lettura Dashboard servizio!C84:H84 del file originale: 1053 totali, 364 conformi, 263 non conformi, 18 Non verificabili, 408 N/A, 0 da valutare originari. Lo screenshot successivo con 382 conformi e 0 N/A non corrisponde ai valori del file disponibile e non riconcilia il totale. Nell’app i 18 esiti storici sono Da valutare secondo la decisione precedente; le ulteriori 156 verifiche senza esito aggiunte dai rimandi ZB ampliano la checklist corrente a 1209. Non vengono rimossi criteri aggiuntivi né riassegnati esiti senza una scelta esplicita sul perimetro di rendicontazione.

### 36.1 Codometro condiviso dai tre servizi

L’utente ha esteso esplicitamente il collegamento anche a Mutuo e Global Multimanager. Tutti e tre i servizi puntano allo stesso PRD-001; nessuna duplicazione del prodotto o della sua analisi.

## 37. Accordion inizialmente chiusi

Tutti gli accordion dei riferimenti normativi partono chiusi, in servizi, prodotti, componenti e assessment. L’apertura avviene soltanto con la selezione dell’utente; rimane la gestione di un gruppo aperto alla volta e la compilazione dei criteri al suo interno.

## 38. Lista Prodotti semplificata

Rimossa la colonna Ambiti dalla tabella Prodotti. I metadati del prodotto restano nei dati; la colonna rimane nella lista Servizi. Nessuna modifica alle checklist o ai conteggi.

### 38.1 Rimozione di Ambiti anche nei Servizi

L’utente ha richiesto la stessa semplificazione per la lista Servizi. La colonna Ambiti è rimossa da entrambe le liste, mentre Prodotti collegati rimane nei Servizi con i tre collegamenti al Codometro. Metadati dei canali e assessment condivisi restano invariati.

Validazione finale delle sezioni 34–38: TypeScript, lint e 27 test di dominio superati; smoke dei percorsi principali superato. Verificati nel browser grafici e percentuali, testi dei perimetri, rimozione della disclosure, rimozione dei tre comandi dalla testata, tre link al medesimo Codometro e 33 accordion inizialmente chiusi. Verificata online l’assenza di Ambiti in Servizi e Prodotti. Pubblicazione finale `dpl_6yFytxN1yPuzfSdVQ9zbCXQS2VnF`, Vercel READY.

## 39. Ordine dei grafici della Dashboard

Il grafico dei riferimenti normativi precede quello degli esiti dei criteri, anche nell’ordine del documento e sui dispositivi mobili. Su desktop mantiene la colonna più compatta a sinistra; il grafico dei criteri mantiene lo spazio maggiore a destra. Nessun cambiamento ai conteggi.


## 40. Ingresso per Legal Entity e navigazione per ambiti EAA

- La pagina iniziale consente la selezione della Legal Entity. Intesa Sanpaolo è l’unica società attiva; l’anteprima delle altre non contiene dati né permette accesso.
- Dashboard dedicata a `/legal-entities/intesa-sanpaolo`; `/dashboard` mantiene compatibilità mediante redirect. Nome e logo SVG allegato sono mostrati nella dashboard. Il logo originale non è modificato.
- Gli oggetti esistenti e quelli creati nella sessione hanno `legalEntityId`; il riepilogo Intesa include solo analisi degli oggetti di questa società e i relativi interventi. Resta assente un database remoto.
- Conferme utente: Fideuram e isybank in anteprima non cliccabile; quattro ambiti Conti di pagamento, Credito ai consumatori, Servizi di investimento, Moneta elettronica; Gap diventa Interventi, Responsabile diventa Owner attività. Esiti fittizi su mutui e investimenti autorizzati e segnalati esplicitamente.
- Navigazione: Legal Entity → dashboard della società → Ambiti EAA → Servizi/Prodotti. `/eaa` presenta i quattro ambiti; liste filtrate mediante `?area=...`, con ambito distinto dalla colonna Nome servizio/offerta. Le pagine di dettaglio aprono direttamente la valutazione. Componenti e assessment digitali restano trasversali, senza copie delle analisi.
- Organizzazione dimostrativa confermata: Conto di pagamento → Conti di pagamento; Mutuo → Credito ai consumatori; Global Multimanager → Servizi di investimento. Codometro è associato ai primi tre ambiti perché esplicitamente collegato ai tre servizi nelle richieste precedenti. Moneta elettronica è inizialmente vuota: nessun nuovo criterio, riferimento normativo o esito inventato.
- Modello relazionale previsto: `legal_entities` 1:N `assets`; `eaa_areas` N:M `assets` tramite `asset_eaa_areas`. Il nome commerciale resta sull’asset; l’ambito è una classificazione separata. Le nuove creazioni richiedono un ambito valido e appartengono a Intesa Sanpaolo. Per la demo il contesto Legal Entity è quello dell’unica società attiva; non è un meccanismo di autenticazione o segregazione server.
- Dashboard: selettore Ambito EAA, poi tipologia e servizio/prodotto; riepiloghi e interventi derivati dallo stesso insieme di analisi. Assessment condivisi selezionati per appartenenza senza moltiplicarli per il numero dei servizi: tutti i servizi = 6 analisi (3 proprie + 3 condivise), non 12. L’ambito senza asset mostra zero e stato vuoto.
- Rimossa la dicitura Perimetro dalla presentazione della dashboard; “Criteri in perimetro” diventa “Criteri della valutazione”. Le regole interne di inclusione/esclusione e la documentazione storica restano valide.
- Terminologia Interventi e Owner attività applicata a navigazione, valutazione, registro, messaggi ed export Excel. URL e identificativi tecnici `/gaps` / `GAP-*` conservati per compatibilità.
- Mutuo e Global Multimanager: quattro esiti fittizi ciascuno (2 conformi, 1 non conforme, 1 non applicabile), un intervento fittizio collegato alla non conformità, owner di esempio. I criteri rimanenti restano da valutare; nessun esito è copiato da Conto o dai file. Segnalazione visibile sul dettaglio e nei riepiloghi che includono gli scenari.
- Ambiguità mantenute: classificazione contrattuale/commerciale delle offerte e riferimenti effettivamente applicabili da validare prima dell’uso reale. La scelta di un ambito non decide automaticamente l’applicabilità normativa e non altera le checklist originali. Le altre Legal Entity non hanno dati o dashboard operative finché non configurate.
- Verifica: test di filtro per società/ambito, assenza dati per Moneta elettronica, deduplicazione canali condivisi e aggiornamento conteggi dopo cambio esito. Test esistenti aggiornati soltanto per i nuovi esempi autorizzati e la terminologia dell’export.


## 41. Nome commerciale del conto

Il servizio SRV-001 viene rinominato XME Conto Gold su indicazione dell’utente. Il nome dell’analisi generale e la descrizione seguono il servizio; l’ambito EAA resta Conti di pagamento. Identificativi, associazioni, esiti e nomi originali dei fogli Excel restano invariati.


## 42. Funzioni trasversali

Su indicazione dell’utente la categoria visibile Componenti diventa Funzioni trasversali, con singolare Funzione trasversale, in dashboard, navigazione, elenchi e consultazione catalogo. Restano le quattro valutazioni autonome di identificazione, firme elettroniche, sicurezza e pagamenti. URL `/components`, identificativi e classificazioni tecniche delle fonti sono conservati per compatibilità.


## 43. Nome commerciale XME Mutuo

Il servizio SRV-002 viene rinominato XME Mutuo su indicazione dell’utente. Le analisi derivano il nome dal servizio; ambito Credito ai consumatori, identificativi ed esiti dimostrativi restano invariati.


## 44. Loghi Legal Entity in anteprima

Aggiunti i loghi SVG Fideuram e isybank forniti dall’utente nelle schede della pagina iniziale, con proporzioni preservate e testo alternativo. Le schede restano anteprime non cliccabili, senza dati o dashboard attivate. I file originali non sono modificati.


## 45. Titoli delle pagine per ambito

Le liste Servizi/Prodotti filtrate per ambito EAA usano il nome dell’ambito come titolo principale. Il sottotitolo identifica tipologia e Legal Entity; gli elenchi senza filtro conservano il titolo generale.


## 46. Pulizia pagina Ambiti EAA

Rimosso il link di ritorno “Dashboard Intesa Sanpaolo” sopra il titolo Ambiti EAA su richiesta dell’utente.


## 47. Accesso diretto ai prodotti

Aggiunta la voce Prodotti alla navigazione principale dopo Ambiti EAA. Apre l’elenco prodotti esistente con Codometro e l’accesso alla sua analisi, senza duplicare oggetto, esiti o collegamenti ai servizi.


## 48. Macrogruppo Servizi nel menu

Il gruppo espandibile della sidebar precedentemente chiamato Ambiti EAA viene rinominato Servizi. Le quattro voci di ambito e i relativi filtri, percorsi e dati restano invariati.


## 49. Rimozione della pagina Progetti

Rimossa Progetti dalla sidebar, dalla ricerca globale e dalla guida. Gli URL precedenti `/projects` e `/projects/:id` rimandano alla dashboard Intesa Sanpaolo; non mostrano più elenco o dettaglio progetti. Le associazioni tecniche esistenti delle analisi sono conservate, senza alterare esiti, conteggi o storico.


## 50. Dashboard con ricerca e schede selezionabili

Sostituiti i selettori sequenziali Ambito EAA e servizio/prodotto con tre tab (Servizi, Prodotti, Funzioni trasversali), ricerca diretta e schede selezionabili. Il nome dell’ambito è mostrato nella scheda, senza doverlo selezionare. XME Conto Gold rimane la selezione iniziale.

La prima scheda offre il riepilogo complessivo della tipologia. In modalità compatta sono visibili tre oggetti più il riepilogo; Mostra tutti (N) espande gli elenchi più lunghi. La ricerca mostra tutte le corrispondenze per nome o ambito, senza richiedere l’espansione. La ricerca non cambia il riepilogo finché non si sceglie una scheda. La selezione rimane visibile dopo il collasso.

Schede implementate come pulsanti con stato aria-pressed, controllo di espansione con aria-expanded e ricerca con etichetta accessibile. Grafici, conteggi e interventi continuano a derivare dalle analisi della selezione, con deduplicazione degli assessment condivisi. Nessun nuovo oggetto o esito introdotto.


## 51. Prova locale: selettore unico con ricerca

Su richiesta dell’utente, sostituiti schede e tab della dashboard con un unico selettore ricercabile. Elenco raggruppato in Servizi, Prodotti e Funzioni trasversali, ciascuno con riepilogo complessivo e singoli oggetti. Selezionare un oggetto cambia insieme tipologia e oggetto; nome e ambito sono visibili senza filtro aggiuntivo. XME Conto Gold resta preselezionato.

Ricerca globale per nome, ambito e gruppo; elenco scorrevole, navigazione con frecce, Home/End, Invio ed Escape, semantica combobox/listbox e opzione selezionata. La ricerca non cambia grafici o conteggi prima di confermare una scelta. Le regole di aggregazione e deduplicazione restano invariate.

**Vincolo di pubblicazione aggiornato:** nessun deploy su Vercel fino a nuovo via esplicito dell’utente. Questa alternativa viene sviluppata e verificata esclusivamente in locale.


## 52. Due sezioni dopo la Legal Entity: Dashboard e Analisi

Decisioni confermate dall’utente: selezione Legal Entity prima della scelta della sezione; Dashboard con riepiloghi e Interventi interamente in sola lettura; Analisi con tutte le attività operative (creazione servizi/prodotti, applicabilità, criteri, evidenze, Interventi, export Excel); switch Dashboard/Analisi sempre visibile.

Percorsi locali:
- `/`: scelta della Legal Entity. Intesa Sanpaolo rimane l’unica società attiva; Fideuram e isybank restano anteprime.
- `/legal-entities/intesa-sanpaolo`: scelta Dashboard oppure Analisi.
- `/legal-entities/intesa-sanpaolo/dashboard`: recap senza creazione, compilazione, export o link alle schermate operative. Selettore unico di servizio/prodotto/funzione trasversale conservato.
- `/legal-entities/intesa-sanpaolo/dashboard/interventions`: registro consultabile con filtri e osservazioni, senza modifica, assegnazione, eliminazione o creazione.
- `/legal-entities/intesa-sanpaolo/analysis`: ingresso operativo per Servizi, Prodotti, Funzioni trasversali, Assessment e Interventi. Gli URL operativi esistenti restano validi.

La navigazione laterale della Dashboard offre solo riepilogo e Interventi in consultazione; quella di Analisi mantiene l’organizzazione operativa. Il cambio di sezione avviene attraverso uno switch persistente in alto, senza duplicare dati o ricaricare la sessione. Ricerca globale operativa e annullamento delle eliminazioni sono esposti solo in Analisi. I grafici non mostrano più “Apri analisi” nella sezione Dashboard. Le analisi incluse sono elencate senza pulsanti Valuta.

Le due sezioni usano lo stesso store React nel layout radice: gli aggiornamenti effettuati in Analisi alimentano subito Dashboard e registro in consultazione. I conteggi conservano esclusioni, esiti storici e deduplicazione degli assessment condivisi. Non si tratta di ruoli o autorizzazioni: autenticazione e database remoto restano fuori perimetro. Un reload continua ad azzerare le modifiche locali.

Modello dati invariato: la separazione è funzionale e di navigazione, non produce copie di analisi, criteri, evidenze o Interventi. Gli URL legacy `/dashboard` e `/projects[/id]` rimandano alla nuova dashboard di consultazione.

Verifica effettuata: 29 test di dominio superati, percorsi e redirect controllati, assenza di comandi di modifica nella Dashboard e nel registro in consultazione, strumenti operativi ed export presenti in Analisi. Una compilazione temporanea di prova ha aggiornato il recap da 364 a 365 conformi e da 174 a 173 criteri da valutare dopo il cambio sezione senza reload. La scheda di verifica viene poi ricaricata per ripristinare gli esempi iniziali. **Sviluppo e verifiche solo locali; nessun deploy fino al via esplicito dell’utente.**


## 53. Accesso diretto e pulsante switch Dashboard/Analisi

Rimossa la disambiguazione successiva alla Legal Entity su richiesta dell’utente: scegliere Intesa Sanpaolo apre direttamente la Dashboard in consultazione. L’URL della società rimanda alla dashboard; la pagina con le due schede è rimossa.

Il cambio di sezione ora è un vero pulsante switch a due stati con etichette Dashboard e Analisi, cursore mobile, stato aria-checked e nome accessibile stabile “Modalità Analisi”. Stato disattivato = Dashboard; stato attivato = Analisi. Il controllo resta visibile in alto durante lo scorrimento, funziona con mouse, Spazio e Invio, e conserva lo store condiviso usando navigazione client. La separazione fra consultazione e operatività resta invariata.

Questa modifica resta esclusivamente locale: nessuna pubblicazione Vercel senza nuovo via esplicito.

Verifiche della modifica 53: TypeScript, lint e 29 test superati; controllati i percorsi locali e il redirect della Legal Entity. Nel browser, nessuna schermata aggiuntiva all’ingresso e cambio Dashboard/Analisi funzionante con Spazio e Invio; la Dashboard resta priva di comandi di modifica.


## 54. Gerarchia operativa Ambiti EAA → Servizi / Prodotti / Funzioni trasversali

La pagina Analisi ora parte dai quattro ambiti EAA. Scegliendo un ambito, mostra al suo interno tre gruppi: Servizi, Prodotti e Funzioni trasversali, con accesso diretto alle valutazioni esistenti. L’ambito iniziale è Conti di pagamento; la selezione è indirizzabile con `?area=...`. Le voci di ambito della sidebar seguono lo stesso percorso. `/eaa` rimanda alla pagina Analisi, evitando una seconda pagina di disambiguazione.

Servizi e prodotti sono filtrati usando le associazioni esplicite già confermate: XME Conto Gold, XME Mutuo e Global Multimanager nei rispettivi ambiti; Codometro nei primi tre. Moneta elettronica non riceve servizi o prodotti fittizi. Gli assessment digitali sono mostrati solo se collegati ai servizi dell’ambito selezionato.

Le quattro funzioni trasversali restano analisi uniche condivise, disponibili nei gruppi di ambito come rimandi agli stessi record. Nessuna nuova associazione normativa o decisione di applicabilità viene dedotta da questa presentazione, nessuna copia di criteri o risultati, nessuna modifica di `eaaAreaIds` delle funzioni. L’avvertenza “Analisi uniche condivise tra gli ambiti” distingue il riuso dai servizi/prodotti propri dell’ambito. Interventi resta un registro operativo comune.

Mantiene ingresso diretto alla Dashboard e switch Dashboard/Analisi. Lavoro esclusivamente locale, senza deploy Vercel.

Verifiche della modifica 54: TypeScript e lint superati; controllate le route locali dei quattro ambiti e il redirect `/eaa`. Nel browser, confermati servizi distinti per ambito, collegamenti a Codometro e funzioni condivise sugli stessi identificativi, e stato vuoto Servizi/Prodotti per Moneta elettronica.

## 55. Valutazione in primo piano nella sezione operativa

La pagina di compilazione dà priorità alla Valutazione: rimossi i due grafici operativi, conservati nella Dashboard; avanzamento compatto con riferimenti definiti e criteri valutati, senza modificare le regole di conteggio. Valutazione è selezionata all’ingresso e più evidente; Evidenze, Interventi e Storico restano disponibili come sezioni secondarie. I tab supportano frecce, Home e Fine con pannello associato accessibile.

Il filtro “Solo da completare” mostra riferimenti con applicabilità da definire e criteri ancora senza esito, conservando i risultati già compilati. Gli accordion restano chiusi all’ingresso. La compilazione usa il pannello laterale con esito, evidenze e campi Intervento per Non conforme; “Salva e passa al successivo” salva e prosegue nella coda dei criteri selezionati.

Nel servizio sono direttamente disponibili Valutazione Servizio e Assessment condivisi Web/iOS/Android. La selezione cambia l’analisi visualizzata nella stessa pagina: rimangono gli stessi tre record condivisi, senza duplicazioni per servizio. Il collegamento di ritorno conduce ad Analisi nell’ambito pertinente. Storico, export Excel e dati di origine restano conservati.

Verificati TypeScript, lint, 29 test di dominio e salvataggio nel browser: un criterio salvato aggiorna l’avanzamento e apre il successivo; la selezione Web mostra 54/55 verifiche e il filtro di completamento riduce i gruppi mostrati. Nessuna pubblicazione su Vercel.

## 56. Accesso operativo unico da Analisi

Rimosse dalla sidebar le voci autonome Servizi, Prodotti, Funzioni trasversali e Assessment. Restano Analisi e Interventi. Le tre categorie si consultano all’interno di Analisi, organizzate per ambito; i pulsanti Nuovo servizio e Nuovo prodotto sono disponibili direttamente nei gruppi, con ambito preselezionato. Le quattro funzioni restano i record condivisi esistenti.

Le vecchie liste `/services`, `/products` e `/components` rimandano ad Analisi, conservando ambito e apertura del catalogo quando richiesti. Le route di dettaglio restano editor interni: non costituiscono ulteriori pagine di elenco. Il catalogo normativo è accessibile da Analisi. Navigazione e breadcrumb conservano il contesto dell’oggetto.

Per gli assessment, il blocco già presente nel servizio resta disponibile; eventuali ulteriori disposizioni verranno definite con l’utente, preservando sempre i tre record condivisi Web/iOS/Android. Nessun deploy Vercel.

## 57. Controlli più leggeri e compilazione essenziale

Gli assessment sono inseriti nel riquadro Servizi di Analisi, con collegamenti alla stessa analisi condivisa all’interno del servizio dell’ambito corrente. Rimosso il riquadro Interventi ridondante dalla home Analisi; il registro rimane nella sidebar. Tab e navigazione di ambito usano sottolineatura e testo, i pulsanti hanno dimensioni e raggi più contenuti, con focus conservato e area minima di 44 px per puntatori touch.

Nella pagina del servizio la barra di pulsanti è sostituita da un unico selettore “Analisi da compilare”, con Servizio e assessment condivisi Web/iOS/Android. Eliminata la ripetizione di ambito e Legal Entity già presenti nel breadcrumb e il titolo Valutazione duplicato. Avanzamento in una riga senza riquadro; ricerca ed esito rimangono visibili, riferimento e ordinamento sono raccolti in “Altri filtri”, con indicazione quando attivi. Il filtro “Solo da completare” resta disponibile. Nessuna modifica ai criteri, alle associazioni, ai conteggi o alla condivisione degli assessment. Modifiche esclusivamente locali.

## 58. Gerarchia Analisi per categorie

La gerarchia operativa parte da Servizi, Prodotti e Funzionalità trasversali. Gli ambiti EAA sono contenuti esclusivamente nel gruppo Servizi: Servizi → Conti di pagamento → XME Conto Gold; Credito ai consumatori → XME Mutuo; Servizi di investimento → Global Multimanager; Moneta elettronica resta vuoto. Gli ambiti sono accordion e l’eventuale parametro area apre quello corrispondente.

Prodotti elenca direttamente Codometro e gli altri eventuali prodotti della Legal Entity, una sola volta ciascuno. Funzionalità trasversali elenca direttamente i quattro record condivisi. Entrambi gli elenchi restano indipendenti dall’ambito aperto nei Servizi. Le associazioni di dominio precedenti sono conservate; questa modifica riguarda la navigazione e non deduce nuove applicabilità normative.

Gli assessment condivisi restano una sola serie di collegamenti nel gruppo Servizi e aprono gli stessi record nel contesto del servizio dell’ambito aperto, quando disponibile. La creazione di un servizio avviene dentro il relativo ambito, preselezionato nel dialogo; Nuovo prodotto resta nel gruppo Prodotti. Breadcrumb aggiornato nell’ordine categoria → ambito (solo servizi) → nome commerciale. Terminologia UI aggiornata da Funzioni a Funzionalità trasversali.

Verifica browser: apertura Credito ai consumatori mostra XME Mutuo, mentre Codometro e le quattro funzionalità restano visibili; percorso XME Conto Gold coerente con Servizi → Conti di pagamento → XME Conto Gold. TypeScript, lint e test di dominio verificati. Nessuna pubblicazione Vercel.

## 59. Assessment accessibili nel singolo servizio

Rimosso il blocco Assessment condivisi dalla home Analisi. Per accedere a Web, App iOS o App Android si apre il singolo servizio, quindi si usa il selettore Analisi da compilare già presente nella pagina. La gerarchia della home rimane Servizi → ambito → offerta; nessuna nuova analisi o duplicazione degli assessment condivisi. Modifica locale, senza deploy.

## 60. Pulizia dell’interfaccia e priorità ai Servizi

Rimosse dall’interfaccia delle analisi le sezioni Storico/Revisioni e la selezione delle revisioni: compilazione ed export operano sulla valutazione corrente. I dati storici già presenti nel modello sono conservati internamente, senza operazioni distruttive. Eliminati anche i richiami alla revisione dalle righe e dalla guida. Tolto il breadcrumb dalla barra superiore, conservando menu mobile, ricerca e collegamenti di ritorno.

Il riquadro Servizi occupa tutta la larghezza disponibile. Prodotti e Funzionalità trasversali sono nella riga seguente, affiancati su desktop e impilati su mobile.

## 61. Creazione del servizio, catalogo e branding

Il comando + Aggiungi servizio è nell’intestazione Servizi, con il conteggio immediatamente accanto al titolo. Apre un modulo inline con nome commerciale, ambito EAA e Owner attività; dopo la creazione resta su Analisi, aggiorna i conteggi e apre l’ambito scelto. Eliminati i comandi di creazione ripetuti per ambito e il campo Progetto nei moduli di creazione: l’associazione tecnica preesistente è gestita internamente. I nuovi servizi partono senza esiti e riutilizzano gli stessi assessment digitali condivisi.

Catalogo semplificato con ricerca unica di riferimenti e criteri, senza switch preliminare. A ricerca vuota si mostrano i riferimenti; digitando si cercano entrambi i tipi di elemento. Ogni risultato indica tipo e contesto; la consultazione mantiene descrizioni e associazioni e offre Indietro. Nessuna modifica alle associazioni normative.

La selezione Legal Entity ora mostra Vai al progetto; la destinazione resta la Dashboard della società. Nella Dashboard il logo Intesa Sanpaolo è ridotto a 190 px su desktop e allineato in alto a destra accanto al titolo.

Verificati TypeScript e lint; nel browser, creazione di un servizio di prova in Moneta elettronica con conteggio totale 3→4 e conteggio ambito 0→1, ricerca diretta WCAG 1.1.1 e apertura descrizione/riferimenti, assenza di Storico e breadcrumb, logo ridotto a destra e testo Vai al progetto. Dati di prova limitati alla sessione di verifica. Nessun deploy Vercel.

## 62. Filtro del catalogo e ultimi comandi di navigazione

Aggiunto al catalogo il filtro Tutti / Servizi / Prodotti / Funzionalità trasversali. I riferimenti sono filtrati per scope originale; i criteri sono inclusi solo se associati esplicitamente a riferimenti della tipologia scelta. Anche l’elenco dei riferimenti associati a un criterio mantiene il filtro. Cambiare tipologia torna alla ricerca del catalogo, conservandone il testo. Nessuna associazione normativa aggiunta o dedotta.

Uniformati i testi dei collegamenti di ritorno a Torna indietro, mantenendo le destinazioni previste. Il comando Esporta Excel è rimosso dalle valutazioni integrate nelle schede di servizi, prodotti e funzionalità; la funzione tecnica di esportazione non è eliminata. I richiami di guida ai dati correnti restano documentati.

Verificati TypeScript e lint. Nel browser: Prodotti mostra solo riferimenti del prodotto, la ricerca WCAG 1.1.1 restituisce il criterio e la sua consultazione mantiene solo i riferimenti Prodotti; Esporta Excel assente nella valutazione integrata e Torna indietro punta ad Analisi nell’ambito del servizio. Nessuna pubblicazione su Vercel.

## 63. Riepilogo aggregato opzionale e sezioni separate nella sidebar

Confermata la separazione tra Dashboard in consultazione e Analisi operativa. Rimossa la barra superiore con switch e inserite entrambe le voci fisse nella sidebar, con sezione attiva evidenziata. Interventi apre il registro in consultazione dalla Dashboard e quello operativo da Analisi. Non sono introdotti tab Riepilogo/Valutazione dentro gli oggetti.

Nella Dashboard, scegliendo un servizio (o Tutti i servizi), due checkbox permettono di includere prodotti collegati e funzionalità trasversali. Entrambe sono inizialmente disattivate per preservare il riepilogo esistente. I prodotti derivano esclusivamente dai linkedProductIds dei servizi selezionati; le funzionalità sono un’inclusione di visualizzazione esplicita, senza nuove dipendenze normative. Il dettaglio Modifica selezione permette di scegliere le singole funzionalità ed è chiuso per default. Grafici, conteggi, tabella e interventi derivano dallo stesso insieme di analisi, deduplicato per record: assessment condivisi e Codometro non si moltiplicano con più servizi.

La tabella delle analisi mostra Ambito EAA dai dati dell’oggetto; per gli assessment condivisi, gli ambiti dei servizi del contesto selezionato. Le funzionalità senza associazione EAA esplicita mostrano Trasversale. Rimossa la colonna Aggiornamento. Le date e i dati originari sono mantenuti internamente.

Verifiche: TypeScript e lint superati, 30 test inclusa aggregazione/deduplicazione/ambiti dei canali. Nel browser, riepilogo XME Conto Gold da 4 a 9 analisi includendo Codometro e quattro funzionalità, quindi 8 deselezionando Sicurezza; nessun duplicato. Confermate intestazione Ambito EAA, assenza Aggiornamento, assenza dello switch e passaggio ad Analisi dalla sidebar con voce attiva corretta. Modifiche solo locali, nessun deploy Vercel.

## 64. Filtri della valutazione compatti e accesso informativo

Ricerca, selezione dei criteri e Altri filtri sono raccolti in un’unica barra. Da completare sostituisce la checkbox separata e include riferimenti con applicabilità ancora da definire e criteri senza esito. La tendina offre inoltre Tutti i criteri, Conforme, Non conforme e Non applicabile. Riferimento e ordinamento restano disponibili in Altri filtri; Azzera appare quando ricerca, esito, riferimento o ordinamento sono modificati e ripristina la vista completa. Rimangono invariati dati, applicabilità e conteggi.

Il collegamento Consulta il riferimento è sostituito da un pulsante informativo accanto al nome dell’allegato nell’intestazione dell’accordion. È utilizzabile anche ad accordion chiuso, ha nome accessibile specifico del riferimento e apre il catalogo senza espandere o chiudere l’accordion.

Verificati TypeScript e lint. Nel browser: Da completare riduce i gruppi da 33 a 9, Azzera ripristina la vista, l’icona apre la descrizione corretta e lascia l’accordion chiuso. Solo locale, nessun deploy Vercel.

## 65. Dettagli normativi senza controlli superflui

Nel dettaglio di un riferimento o criterio del pannello Catalogo non sono più mostrati il filtro Mostra e la ricerca tra gli elementi associati. Restano nella vista generale del catalogo, come richiesto in precedenza. Nei dettagli rimangono descrizioni e associazioni; il filtro di tipologia scelto nella consultazione generale resta applicato. Rimosso il disclosure Fonte del testo dalla descrizione del criterio: provenienza e dati originali restano nel catalogo tecnico, senza modificarli.

Verificati TypeScript e lint, e nel browser assenza dei due controlli nel dettaglio aperto da ⓘ e assenza di Fonte del testo in Valuta, con descrizione e riferimento normativo conservati. Solo locale.

## 66. Pubblicazione autorizzata del 6 novembre 2026

Su nuovo via esplicito dell’utente, pubblicate su Vercel tutte le modifiche locali descritte fino alla sezione 65. Progetto eaa-evaluation-platform, produzione https://eaa-evaluation-platform.vercel.app, deployment dpl_AvjLbtnK8UVc2G7a9rD8yifLxrQd (stato READY). Nessun database remoto o autenticazione applicativa aggiunti; stato demo ed evidenze rimangono nella sessione.

Validazione: lint e 30 test superati. Build locale di produzione completata con Webpack; Turbopack locale impedito dal vincolo dell’ambiente sull’apertura della porta interna di compilazione CSS. Build e pubblicazione Vercel completate correttamente. Smoke test su produzione con tutti i percorsi previsti in HTTP 200 e Importazioni/upload esclusi in 404. Verificati nel browser sidebar Dashboard/Analisi, inclusioni opzionali nella Dashboard, ambiti EAA corretti, filtri della valutazione, icone informative e assenza Storico.

## 67. Logo della Legal Entity nella sidebar e accesso discreto agli assessment

Dopo il deploy della sezione 66, nuove modifiche locali: logo Intesa Sanpaolo nella sidebar al posto del marchio generico EAA, collegato alla Dashboard della società. Eliminata la ripetizione del logo nell’intestazione della Dashboard. La selezione iniziale delle Legal Entity mantiene i propri loghi.

Rimosso il selettore Analisi da compilare nelle schede. Nei servizi, Assessment digitali condivisi è un disclosure compatto con collegamenti testuali Web, App iOS e App Android, oltre al ritorno alla valutazione del servizio. Chiuso sulla valutazione del servizio, aperto quando si consulta un assessment digitale. Gli stessi identificativi e risultati restano condivisi tra i servizi, senza duplicati. La pagina dell’assessment selezionato mostra il suo nome; eventuali più analisi proprie restano raggiungibili in Altre analisi. Non cambia il dominio normativo.

Verificati TypeScript e lint. Nel browser: selettore assente, logo nella sidebar, apertura dei collegamenti e Web con 54/55 criteri valutati. Queste modifiche non sono state pubblicate su Vercel.

## 68. Catalogo, documenti e collegamenti operativi — aggiornamenti locali

Il Catalogo normativo è una voce dedicata sotto Analisi. La consultazione distingue Servizi, Prodotti e Funzionalità trasversali; ricerca e selezione del contenuto (Riferimenti normativi / Criteri tecnici) sono raccolte in una barra compatta. Le etichette distinguono requisiti normativi e verifiche tecniche. Nel dettaglio del riferimento i criteri sono leggibili per esteso, senza ulteriore apertura o freccia; eliminato il conteggio ridondante Elementi associati. Il riferimento IV d delle quattro funzionalità compare una sola volta nella consultazione; le quattro analisi e i loro esiti restano indipendenti.

I documenti sono raggiungibili dal pulsante Documenti PDF accanto al titolo del Catalogo, fuori dai filtri, senza voce autonoma nella sidebar. I PDF si aprono direttamente in nuova scheda. Inclusi il file EN 301 549 V4.1.1 (2026-09) fornito dall’utente (titolo ed edizione verificati in copertina), la direttiva UE 2019/882 italiana originale (46 pagine, Ufficio delle pubblicazioni UE) e il fascicolo ufficiale GU n. 152 del 1 luglio 2022 (96 pagine; D.Lgs. 82/2022 alle pagine stampate 1–24). Conservati documenti originali; nessun aggiornamento automatico del catalogo o presunzione di equivalenza normativa fra edizioni. I PDF originali non sono testi consolidati. Il precedente percorso /documents rimanda al Catalogo con apertura dei documenti.

Prodotti e funzionalità sono elementi collegati ai servizi, con analisi univoche riutilizzate tramite gli stessi identificativi. Le relazioni demo sono esplicite: Codometro e le quattro funzionalità collegati ai tre servizi. Il pannello Prodotti e funzionalità collegati apre le pagine proprie dell’elemento, senza incorporarne copie nel servizio. Le relazioni non propagano automaticamente gli esiti al servizio. Rimane l’isolamento per Legal Entity. Aggiungi prodotto usa un modulo compatto come Aggiungi servizio; Aggiungi funzionalità è stato rimosso su richiesta successiva.

Il riquadro Dashboard Analisi da completare apre l’elenco delle analisi selezionate con criteri ancora da valutare o riferimenti da definire, relativi conteggi e collegamenti espliciti Apri in Analisi. Rimossi gli hover delle righe di riepilogo non cliccabili.

## 69. Valutazione del servizio e assessment digitali

Assessment digitali è una sezione nella stessa barra di Valutazione, Evidenze e Interventi; rimosso l’accesso sopra la compilazione. La sezione elenca Web, App iOS e App Android con avanzamento, accedendo alle analisi esistenti, uniche fra servizi collegati. Rimosso il collegamento ridondante Valutazione del servizio nell’elenco digitale.

Il riferimento III c è consultabile nelle valutazioni digitali e non è più mostrato nell’elenco operativo del servizio né nel relativo filtro. Questa scelta riguarda la presentazione: i record storici del servizio e i conteggi salvati non sono cancellati o ricalcolati per questo spostamento. Un’eventuale revisione del perimetro di conteggio resta una decisione distinta da validare.

Gli accordion rimangono inizialmente chiusi. All’apertura mostrano descrizione integrale, poi Indica l’applicabilità e Valuta i criteri associati, con spaziatura regolare. L’icona informativa resta disponibile. Il tag Assessment digitali identifica III c nelle viste digitali. Un possibile percorso guidato, un riferimento alla volta, è stato discusso ma non implementato.

Tutte le modifiche successive alla sezione 66 restano locali: nessun nuovo deploy Vercel, nessun database remoto, autenticazione o caricamento persistente. Dati ed evidenze continuano a vivere nella sessione dimostrativa.

## 70. Accesso ai PDF e compilazione digitale nello stesso servizio

Il pulsante del Catalogo si chiama Consulta documenti e apre un pannello laterale con i tre PDF, senza includerli nella tendina Contenuto. Il numero dei criteri associati al riferimento è presentato in un badge accanto al titolo, con separazione visiva dall’elenco.

Nella pagina Analisi gli ambiti dei servizi sono titoli con elenco sempre visibile, senza accordion. Nel tab Assessment digitali del servizio, invece, Web, App iOS e App Android sono accordion distinti: all’apertura contengono direttamente il riferimento III c con descrizione, applicabilità e criteri valutabili. Il salvataggio usa gli stessi identificativi delle analisi digitali condivise, compresi evidenze e interventi; non crea copie. Solo un canale è aperto alla volta, per limitare la densità e mantenere un contesto operativo chiaro.

Validazione delle modifiche locali: TypeScript, lint e 31 test di dominio superati. Conservati separazione fra categorie funzionali e implementazioni, relazioni esplicite fra servizi ed elementi collegati e isolamento Legal Entity. Nessun deploy autorizzato per queste modifiche.

Verifica browser finale: Web apre direttamente III c, descrizione, Indica l’applicabilità, Valuta i criteri associati e i 55 criteri; il pulsante Valuta apre correttamente il form con evidenze e intervento esistente. Annullato senza alterare i risultati. Consulta documenti apre il pannello con i tre PDF e i collegamenti in nuova scheda. Verificati anche il Catalogo distinto per tipologia e i link alle pagine proprie di prodotti e funzionalità. Smoke test locale: tutti i percorsi previsti HTTP 200, PDF con intestazione valida, Importazioni/upload esclusi HTTP 404.

## 71. Revisione visiva e accessibilità — palette Intesa Sanpaolo

Introdotto accessible-ui.css, separato dalle regole storiche, con superfici bianche e grigio neutro #f8f9fb anche nella selezione Legal Entity. Verde accent #006a33 ricavato dal logo SVG fornito; applicato ad azioni, link, selezioni e icone, con fondi verde chiaro limitati alle icone. Gli esiti mantengono colori semantici distinti e descrizioni testuali. Le card e le righe non cliccabili non hanno hover interattivi. Pulsanti con aree di attivazione comode, geometrie meno arrotondate, gerarchie e spaziature regolari. I servizi sono liste semantiche con intestazioni di ambito sempre visibili.

Ridotti gli indicatori di focus a una linea di 2 px senza aloni. Il selettore Dashboard ha un solo contorno esterno, senza bordo interno duplicato. Radio e checkbox non ricevono l’alone al semplice clic; il focus da tastiera rimane visibile. Rimosso Esito originale e provenienza dal form di valutazione senza cancellare i dati tecnici.

Finestre dialog con ID unici tramite useId; indicatori di avanzamento con semantica progressbar e valori accessibili; evitata la doppia gestione degli eventi freccia dei tab tramite controllo defaultPrevented. Nella navigazione mobile aggiunti inert per il menu chiuso, controllo del focus e ritorno al comando di apertura. Supportate preferenze di movimento ridotto e colori forzati.

Su successiva correzione dell’utente, III c è nuovamente visibile nella Valutazione del servizio con tag Assessment digitali; il tag non è ripetuto dentro le valutazioni digitali. Questa decisione sostituisce la sola scelta di visibilità descritta nella sezione 69 e non cambia perimetro, record o conteggi.

Verifiche: contrasto calcolato verde/bianco 6,75:1; testo principale/bianco 15,53:1; testo secondario/sfondo neutro 6,80:1; bordo dei controlli/bianco 3,63:1; icona verde/fondo chiaro 5,91:1. Browser desktop: liste riconosciute nell’albero accessibile, salto al contenuto da tastiera, apertura form con focus sul nome, dialog chiuso con Escape e focus ripristinato al comando iniziale. TypeScript, lint, 31 test di dominio e build Webpack superati. La verifica non è una certificazione WCAG né un audit esaustivo; il tentativo di override viewport nell’ambiente IAB non ha modificato le dimensioni native, quindi la prova mobile visuale resta da completare in un browser con emulazione disponibile. Nessun deploy Vercel.

## 72. Palette coerente nelle modali

Estesa esplicitamente la palette neutra e verde Intesa a tutti i dialog e drawer, incluse le regole più specifiche delle intestazioni, dei footer e degli elenchi collegati che conservavano colori viola. Sfondo bianco, intestazioni e footer grigio chiaro, testo scuro, link e icone verdi, hover verde chiaro solo sugli elementi attivi. Nessuna modifica a record, salvataggi o associazioni. Solo locale.

### 73. Semplificazione della valutazione e raccolta evidenze (locale)

- Rimossa l’etichetta «LOCALE» dalla barra superiore.
- Migliorata la spaziatura fra descrizione del criterio, riferimento, esito ed evidenze nella finestra di valutazione; il selettore nativo dei file ha un pulsante più riconoscibile e mantiene accessibilità da tastiera.
- Il tab Evidenze raccoglie solo file e link effettivamente allegati alle verifiche, con indicazione del criterio e descrizione della prova. Le citazioni testuali importate, prive di allegato disponibile, restano nei dati ma non vengono presentate come file consultabili. Conservazione solo nella sessione.
- Su ultima indicazione, rimosse le icone informative e i tooltip dai riferimenti: la descrizione rimane all’interno dell’accordion aperto.
- TypeScript ed ESLint completati senza errori. Nessuna pubblicazione effettuata.

### 74. Notifiche coerenti con la palette

Notifiche con fondo verde chiaro e testo verde scuro, chiusura automatica dopo 20 secondi e chiusura manuale sempre disponibile. Ogni nuova notifica riavvia il timer, anche se il testo è identico; il timer viene ripulito allo smontaggio. TypeScript ed ESLint superati. Modifica locale.

### 75. Compilazione essenziale e pulizia visiva

- Esito e note/motivazione obbligatori nel salvataggio della valutazione; evidenze e intervento facoltativi. Un nuovo intervento viene creato solo compilando l’azione proposta, senza duplicare interventi esistenti.
- Sezioni Evidenze e Intervento uniformate nelle intestazioni e nei colori neutri; messaggi di salvataggio espliciti «con successo».
- Codici dei criteri nella tabella non cliccabili, con carattere coerente e senza sottolineatura; informazioni ZB conservate nella finestra Valuta.
- Nascosti i codici tecnici delle analisi nel riepilogo e degli interventi nell’elenco del servizio. Dati interni preservati.
- Bordi hover coerenti per le schede statistiche, ricerca con singola cornice e tab selezionate con linea verde di 2 px.
- TypeScript, ESLint e 31 test di dominio superati per le modifiche funzionali. Nessuna pubblicazione.

### 76. Navigazione sequenziale dei riferimenti

In fondo a ogni accordion sono disponibili Precedente e Successivo, con posizione nell’elenco. Il passaggio apre solo il riferimento scelto, porta il titolo in vista e gli assegna il focus per proseguire anche da tastiera. I comandi seguono l’ordine e i filtri correnti; ai limiti dell’elenco sono disabilitati. Nessun obbligo di completare il riferimento prima di passare al successivo; apertura diretta degli accordion conservata. TypeScript ed ESLint superati. Solo locale.

### 77. Rimozione navigazione sequenziale e coerenza catalogo

Su riscontro dell’utente, rimossa la navigazione Precedente/Successivo introdotta nella fase 76, inclusi contatore e gestione automatica del focus. Rimane l’apertura diretta degli accordion. Nel catalogo, «Riferimenti associati» usa ora lo stesso titolo in grassetto e badge numerico di «Criteri associati». TypeScript ed ESLint superati; modifiche locali.

### 78. Azzeramento completo della compilazione

Su richiesta, tutti gli esiti iniziali della piattaforma sono vuoti: riferimenti con applicabilità Da definire, criteri senza esito, note, evidenze o allegati; interventi e storico iniziali vuoti. Conservati catalogo, checklist e collegamenti fra servizi, prodotti e funzionalità. Gli scenari precedenti sono isolati nelle fixture dei test di regressione e non alimentano l’interfaccia. Aggiunto un controllo sullo stato iniziale vuoto di tutte le analisi (32 test superati). Nella dashboard gli interventi sono righe statiche di sola lettura; il collegamento al riepilogo degli interventi rimane consultabile. Corretto il selettore CSS del campo ricerca per eliminare il bordo interno anche rispetto alle regole generali degli input. Nessuna pubblicazione.

### 79. Pagina iniziale più accogliente e campi obbligatori

La scelta della Legal Entity presenta un’intestazione dedicata, accenti verdi, schede bianche e accesso Intesa Sanpaolo evidenziato. Fideuram e isybank rimangono anteprime non interattive. Le etichette dei campi obbligatori della valutazione usano ora l’asterisco, mantenendo gli attributi required e la validazione. TypeScript ed ESLint superati; solo locale.

### 80. Tipografia uniforme dei campi

Label, legende dei gruppi e testi dei campi di compilazione e filtro uniformati a 14 px, anche nelle modali. Conservate le dimensioni di titoli e contenuti, l’altezza dei controlli e gli indicatori di focus da tastiera. Solo locale.


### 81. Guida, archivio e ordine del tour

Disponibili Guida testuale e Tour guidato. Il tour inizia dalla Dashboard, descritta come riepilogo dello stato dell’analisi, e prosegue con Analisi, compilazione del servizio, riferimenti, applicabilità, criteri, assessment digitali, Archivio e Interventi. Non imposta né salva risposte. Corretto il selettore del passaggio sugli assessment digitali. Verificato nel browser l’avvio dalla Dashboard; TypeScript ed ESLint superati.

Archivio nella singola analisi: criteri valutati, esiti e motivazioni, allegati compatti senza anteprime e link ai file in nuova scheda. Etichetta di applicabilità a 16 px: «Il requisito normativo è applicabile?». Funzionalità: 221 valutazioni per funzione, distinte per contesto secondo il file di istruzioni; applicabilità iniziale conservata. Assessment digitali unici collegati ai servizi Intesa Sanpaolo. Gli FPC restano in attesa del documento richiesto: rimosso il form di pertinenza proposto, mantenuto il tab riservato. Uscita dal progetto sotto Guida. Originali Excel intatti, nessuna pubblicazione.


### 83. Associazione delle analisi prodotto dal riferimento III a)

Nel requisito Allegato 1, Sezione III, a), con applicabilità Sì, la CTA “Aggiungi prodotto” apre una selezione multipla dei prodotti della stessa Legal Entity con un’analisi esistente. Salva collegamenti aggiorna l’associazione del servizio; Annulla non applica modifiche. Le associazioni già presenti sono preselezionate e modificabili. Restano consultabili le analisi canoniche dei prodotti associati, senza copiare criteri o esiti. Operazione disponibile solo in compilazione e conservata nella sessione. Nessun deploy.

### 82. Valutazioni distinte per tabella ZB e capitolo tecnico

Confermata la gerarchia: analisi → riferimento normativo/applicabilità → tabella ZB → capitolo tecnico → singola valutazione. Servizi e prodotti distinguono i gruppi 9 Web, 10 Documenti non Web e 11 Software non Web quando presenti nella fonte; conservati anche i criteri diretti e generali già previsti. Le funzionalità distinguono 5 Requisiti generali, 9 Web, 10 Documenti non Web e 11 Software non Web, per complessive 221 valutazioni per funzionalità. Le intestazioni sono sezioni con avanzamento e paginazione propria, senza altri tab.

La generazione dei rimandi non accorpa più le valutazioni sul solo codice: la chiave distingue riferimento, tabella, capitolo e criterio. I rimandi ripetuti allo stesso contesto non generano ulteriori copie. Dove esiste la matrice corrispondente si rispettano le combinazioni incluse; il trattino non diventa un esito Non applicabile. Ogni occorrenza mantiene esiti, note, allegati e interventi indipendenti. Tabella e capitolo sono metadati strutturali conservati anche dopo il reset degli esiti e presenti in Valuta, Archivio ed export.

Allegato 1, Sezione III, a): resta la descrizione e la decisione Sì/No; con Sì si mostra il rimando alle analisi dei prodotti collegati, nella stessa Legal Entity. Nessun criterio del prodotto viene copiato in quel riferimento o sommato ai criteri del servizio. L'analisi del prodotto rimane unica. Adeguato il tour per non cercare righe di criteri nel riferimento di solo rimando.

Analizzato in sola lettura il file EAA_Analisi_XMEContoGold.xlsx: i fogli Tab. ZB4 e Tab. ZB5 distinguono esplicitamente i capitoli nelle colonne e i relativi esiti. Nessun esito del nuovo file caricato. Il file contiene il servizio, non una nuova checklist prodotto o funzionalità: per queste restano le fonti esistenti. FPC da integrare separatamente, senza reintrodurre il precedente form. Verificati in browser il rimando al Codometro e i tre sottogruppi ZB4. Originali intatti; modifiche solo locali, nessun deploy.

Validazione della modifica: 34 test superati, TypeScript, ESLint e build di produzione completati. I test coprono indipendenza fra capitoli, assenza di criteri nel rimando III a), conservazione dei metadati ZB dopo il reset e conteggi delle 221 valutazioni delle funzionalità.

### 84. Tab FPC dal foglio fornito e intestazioni digitali

Integrato il foglio FPC di EAA_Analisi_XMEContoGold.xlsx (C2:D25, F5:F25) nel tab dedicato di servizi e prodotti: condizioni generali della Sezione VII e 11 criteri UNI 4.2.1–4.2.11 associati ai requisiti a)–i), l), m). Ogni requisito conserva la propria applicabilità; solo con Sì si abilita Valuta. Nessuna applicabilità o conformità è obbligatoria a priori. Si riutilizzano salvataggio, note obbligatorie, evidenze opzionali, interventi opzionali e Archivio già presenti, mantenendo analisi indipendenti.

Le spiegazioni sono il testo della colonna D, verificato coincidente con i riferimenti già a catalogo; N e O sono vuote. Non sono inventate descrizioni tecniche UNI aggiuntive. Conservati file, foglio, celle e hash in src/data/fpc.json. Il vecchio modello prodotto ometteva UNI 4.2.4: completato usando l'associazione esplicita C11/F11 della nuova fonte e il riferimento prodotto esistente, il cui testo riguarda prodotti e servizi. Il modello prodotto passa da 10 a 11 osservazioni FPC. Il nuovo foglio resta qualificato come fonte della checklist comune, senza attribuirgli nuovi esiti del Codometro.

Esiti, note ed evidenze restano vuoti. Gli FPC sono consultabili e compilabili nel tab dedicato, non duplicati in Valutazione. Negli assessment digitali rimossi solo i prefissi 9/10/11 dalle intestazioni visibili, conservando i metadati e la distinzione dei capitoli nelle altre analisi. Originali Excel intatti. Nessun deploy.

Validazione: 35 test superati, ESLint e build di produzione completati. Verificati in browser l'elenco completo servizio/prodotto, la spiegazione del requisito, l'abilitazione di Valuta dopo Sì e l'intestazione digitale “Web” senza numero di capitolo. Nessun esito salvato durante la verifica.

### 85. Caricamento degli esiti aggiornati XME Conto Gold

Fonte: `EAA_Analisi_XMEContoGold (1).xlsx`, SHA-256 `4fedcc38ad0f32b8cb8de07a77c5daeec4297bf363211c00c4e5f6ca4f39bcef`. Preparazione tecnica ripetibile con `scripts/prepare_xme_results.py`, snapshot in `src/data/xme-results.json`, applicazione in `src/domain/xme-results.ts`. Originale aperto soltanto in lettura. Nessuna connessione a database e nessuna pubblicazione Vercel per questo caricamento.

Decisioni confermate dall’utente: l’applicabilità dell’intero riferimento viene dalla sua riga iniziale, anche quando le righe dei criteri riportano valori discordanti. Gli esiti Web, iOS e Android aggiornano le analisi digitali uniche di Intesa Sanpaolo, consultabili anche da XME Mutuo e Global Multimanager. Le valutazioni proprie di questi ultimi, del Codometro e delle funzionalità restano vuote.

| Analisi | Criteri in esame | Conformi | Non conformi | Non applicabili |
| --- | ---: | ---: | ---: | ---: |
| Servizio XME Conto Gold, comprese le tabelle ZB applicabili | 700 | 215 | 169 | 316 |
| Web | 55 | 32 | 15 | 8 |
| App iOS | 55 | 28 | 17 | 10 |
| App Android | 55 | 34 | 11 | 10 |
| Totale | 865 | 309 | 212 | 344 |

Nessun criterio attivo resta da valutare. Il servizio ha 31 riferimenti definiti: 15 applicabili e 16 non applicabili. La dashboard, includendo i tre assessment digitali, conta 34 occorrenze di riferimento: 18 applicabili e 16 non applicabili. Le 466 osservazioni escluse del servizio sono conservate separatamente dai conteggi attivi, con i valori originali; fra queste vi sono 376 valutazioni ZB5 sotto riferimenti non applicabili. Gli FPC risultano non applicabili e senza esiti, come nella fonte.

Le occorrenze restano distinte per riferimento, tabella e contesto tecnico. L’associazione delle matrici usa il contenuto delle intestazioni, non la vecchia posizione delle celle: le colonne ZB5 sono cambiate nella nuova versione. I criteri derivati presenti nei vecchi modelli ma assenti nel file aggiornato non vengono aggiunti alla checklist caricata. I modelli per nuove analisi non cambiano. Il riferimento III a) conserva soltanto il rimando ai prodotti. Il generico riferimento III alla riga 12 contiene esplicitamente il testo d): le relative colonne ZB4 sono collegate alla medesima decisione di applicabilità, senza contarla due volte.

Note ed esiti sono caricati dalle singole valutazioni, senza usare i totali memorizzati della dashboard Excel. Il riepilogo Excel presenta infatti una formula incoerente per i non applicabili (J11 punta a G84 invece di F84); il totale ricalcolato dai criteri è 344. Registrate anche le discordanti applicabilità di riga 9/10–11 e riga 12/13–24, risolte secondo la scelta dell’utente. L’intestazione descrittiva alle righe 25–26 non crea un requisito aggiuntivo. C89 contiene una formula incollata come testo al posto del riferimento e non ha un esito: conservata come anomalia, senza inventare un’associazione o una valutazione.

Caricati soltanto i due interventi effettivamente compilati (J296/J297, stato M296/M297): UNI 9.1.4.12 e UNI 9.7, entrambi Da avviare. Owner e scadenza non sono forniti; la priorità Media è il valore predefinito applicativo, non un dato attribuito all’Excel. Non vengono generati automaticamente interventi per tutte le 212 non conformità. I nomi di file e i rimandi indicati come evidenze restano annotazioni della fonte: il workbook non fornisce i relativi allegati binari, quindi non si creano file o link fittizi.

Validazione: 37 test superati, ESLint, TypeScript e build di produzione completati. Verificati nel browser locale il totale 865 con ripartizione 309/212/344, la copertura del servizio 700/700, i tre assessment 55/55, le motivazioni in Archivio e i due interventi. Gli esiti caricati costituiscono la base iniziale locale; successive modifiche nell’interfaccia restano limitate alla sessione.

### Evidenze ricevute il 12 novembre 2026 — associazioni verificate

Aggiunti localmente i file reali FilialeDigitale.jpeg (UNI 12.2 e 12.3, celle esito G14 e G15 del foglio Servizio - XME Conto Gold) e AssessmentWeb.zip (UNI 12.2, G347). Le associazioni sono vincolate all'impronta del workbook aggiornato, foglio, cella, criterio e canale; non si estendono ad altre occorrenze dello stesso codice. I file sono copiati senza modificare gli originali e mostrati nell'Archivio come collegamenti. Gli esiti e i conteggi non cambiano. Lo script tecnico prepare_xme_evidence.py riproduce la preparazione e registra le impronte dei binari. La validazione consente di modificare le valutazioni con questi allegati iniziali, conservando i controlli sui link e sui file di sessione.

Restano da associare, previo chiarimento, foto/video/manuali Codometro, documenti informativi, cartelle funzionalità, immagini conto di base e AssessmentApp.zip: il template XME non indica i singoli file nelle relative verifiche. In particolare, i rimandi EAA_Analisi_Codometro.xlsx ed EAA_Analisi_FunzionalitàTrasversali.xlsx non equivalgono a un'associazione automatica delle foto/PDF ricevuti. Nessuna attribuzione inventata e nessuna pubblicazione su Vercel per questo aggiornamento.

### Evidenze Codometro — workbook ricevuto il 12 novembre 2026

Ricevuto EAA_Analisi_Codometro.xlsx. Collegate 117 evidenze esplicite nell'analisi unica ASM-002: ManualeCodometro_1.pdf in 24 verifiche, Codometro_video.MP4 in 87 e Codometro_1.JPG in 6. L'associazione verifica codice e testo del riferimento, codice del criterio e contesto Prodotto; distingue i sottorequisiti q) i) con la stessa denominazione e non replica gli allegati nelle tabelle ZB. Lo script prepare_codometro_evidence.py registra celle di origine e impronte dei file, copiando soltanto i tre binari citati. Gli originali restano intatti.

Questo aggiornamento riguarda gli allegati: gli esiti, le motivazioni e l'applicabilità dell'analisi prodotto restano invariati. Gli allegati sono disponibili nel modulo Valuta; l'Archivio mostra i criteri dopo la loro valutazione. Le altre foto, il PDF di manutenzione e la scheda tecnica non sono citati come evidenze puntuali in questo workbook e non vengono attribuiti arbitrariamente. Documenti informativi, cartelle delle funzionalità e AssessmentApp.zip sono esclusi dall'attività su indicazione dell'utente. Nessun deploy.

Verifica: 39 test superati, TypeScript ed ESLint senza errori; controllati nel browser il contatore delle evidenze e il manuale aperto dal modulo del criterio UNI 12.1. L'applicabilità selezionata nella sola scheda temporanea di verifica non cambia i dati iniziali.

### Esiti Codometro — caricamento del 12 novembre 2026

Caricati gli esiti di `EAA_Analisi_Codometro.xlsx` nell'analisi unica ASM-002, tramite `scripts/prepare_codometro_results.py`, snapshot `src/data/codometro-results.json` e applicazione `src/domain/codometro-results.ts`. Questo aggiornamento supera la precedente scelta di caricare soltanto gli allegati. Il workbook originale resta intatto; nessuna pubblicazione su Vercel.

Le 315 verifiche nel perimetro attivo risultano tutte valutate: 57 conformi, 103 non conformi e 155 non applicabili. Le 126 osservazioni senza esito sotto riferimenti non applicabili restano conservate ed escluse dai conteggi attivi. I riferimenti raggruppati nell'interfaccia sono 48: 29 applicabili e 19 non applicabili. L'applicabilità segue la riga iniziale del riferimento, secondo la decisione già confermata per il caricamento XME.

Conservate le occorrenze distinte per riferimento, tabella e contesto tecnico, comprese 55 verifiche ZB1 e 91 ZB2. Le 61 righe di controllo complessivo/rimando presenti nella fonte non sono trasformate in ulteriori criteri tecnici. Gli FPC sono non applicabili e senza esiti: completata l'associazione esplicita UNI 4.2.4 mancante dal vecchio modello, senza inventare una valutazione. Un'intestazione di sezione priva di criteri e decisione non viene contata come requisito aggiuntivo. Nessun intervento proposto è compilato nella fonte: non vengono creati interventi automatici per le non conformità.

Conservate le 117 associazioni ai tre allegati già ricevuti, ora consultabili anche nell'Archivio insieme a esiti e motivazioni. Il nome di un file riportato nell'evidenza testuale e presente anche come allegato è contato una sola volta. I collegamenti dai servizi continuano ad aprire questa stessa analisi prodotto; gli esiti degli altri elementi non vengono copiati o modificati.

Validazione: 40 test superati, TypeScript ed ESLint senza errori. Build di produzione completata con Webpack; Turbopack incontra un limite dell'ambiente nell'apertura della porta del processo CSS. Verificati nel browser locale il completamento 315/315, l'Archivio con note e allegati, la dashboard con ripartizione 57/103/155, 48 riferimenti definiti e copertura 100%.

### Semplificazione analisi — 13 novembre 2026

Applicate le sei modifiche concordate, soltanto in locale:

- Due prodotti fittizi aggiuntivi (Totem informativo e Terminale di pagamento), esplicitamente indicati come esempi, con analisi autonome vuote. Il selettore esistente dei prodotti collegati permette di scegliere più analisi della stessa Legal Entity. Nessun risultato del Codometro è copiato nei nuovi prodotti e nessun nuovo prodotto è associato automaticamente ai servizi.
- Scelta tecnica prima dei criteri: Web (capitolo 9), Documenti non Web (10), Software non Web (11). Le selezioni iniziali mantengono tutte le tipologie per non reinterpretare gli esiti importati. Le tipologie escluse non mostrano criteri né contribuiscono ai conteggi attivi. Esiti, motivazioni e allegati sono conservati e ripristinati riattivando una tipologia. Le decisioni normative Sì/No restano separate; se cambiano durante l'esclusione vengono rispettate alla riattivazione. I criteri ripetuti nei contesti e nelle tabelle ZB restano distinti.
- Il riferimento III c) del servizio contiene solo il rimando agli assessment digitali e chiarisce che vanno compilate entrambe le parti. Anche le checklist nuove non derivano criteri digitali aggiuntivi dentro III c): Web, iOS e Android conservano le rispettive analisi uniche. I criteri di altri riferimenti e contesti ZB non vengono eliminati per il solo fatto di avere lo stesso codice.
- Tab “Servizio” per le analisi di servizio con assessment digitali; “Valutazioni salvate” sostituisce “Archivio” anche nella guida e nel tour. Spiegazione ZB come tabelle di corrispondenza tra requisiti e criteri, distinta dai capitoli 9/10/11, nel catalogo, nelle intestazioni dei gruppi e nel modulo Valuta.
- Fino a sei servizi si mantengono titoli degli ambiti ed elenchi visibili. Oltre sei servizi, gli ambiti diventano accordion nativi chiusi, azionabili anche da tastiera; la soglia è una scelta di interfaccia modificabile.
- Ingresso: “Per quale società vuoi consultare o compilare le analisi?”, con spiegazione del termine Legal Entity. Intesa Sanpaolo resta attiva; le altre società restano anteprime.

Verifiche: 42 test superati, inclusi esclusione/ripristino delle tipologie, aggiornamento dei riferimenti durante l'esclusione, checklist digitali senza duplicazione, prodotti dimostrativi vuoti e regressione esiti/evidenze Codometro e XME. Build di produzione Webpack completata. Controlli HTTP delle pagine locali e dei PDF superati; verificata nella risposta della pagina Analisi la presenza dei nuovi prodotti. Nessuna modifica ai workbook originali, nessuna dipendenza aggiunta e nessun deploy Vercel.

### Correzione filtro tecnico — chiarimento del 13 novembre 2026

Su chiarimento dell'utente, Web (9), Documenti non Web (10) e Software non Web (11) sono esclusivamente filtri di visualizzazione nella barra dei criteri, accanto alla ricerca e al filtro esito. Rimossa la precedente selezione che modificava il perimetro tecnico, insieme alla relativa logica e ai campi nel modello dati. Il filtro si combina con ricerca, esito e riferimento, azzera la paginazione ed è annullabile con “Azzera”. I gruppi mostrano soltanto le occorrenze del capitolo selezionato; nessun esito, allegato, applicabilità, conteggio complessivo o dato della dashboard viene modificato. “Tutte le tipologie” ripristina la vista completa, inclusi criteri diretti e capitolo 5. Le decisioni normative restano esclusivamente Sì/No sul riferimento. Verifiche: 42 test superati, TypeScript ed ESLint senza errori.

### Esportazione recap Excel — 16 novembre 2026

Aggiunto il pulsante “Esporta Excel” nell'intestazione delle pagine di analisi di servizi, prodotti e funzionalità. Il recap usa i dati correnti della sessione, indipendentemente dai filtri. Nei servizi include l'analisi selezionata e gli assessment digitali collegati, una sola volta per ID; prodotti e funzionalità mantengono report autonomi. Ogni riga identifica nome e codice dell'analisi.

Cinque fogli: Riepilogo, Riferimenti, Criteri, Evidenze e Interventi. I riferimenti riportano descrizione, applicabilità, esito registrato, note e conteggi per esito; non si deduce un esito normativo dai criteri. I criteri conservano le occorrenze distinte, ZB, capitolo, contesto, note ed esiti, con indicazione separata dell'esclusione dai conteggi. I riferimenti privi di criteri rimangono nel file. Gli allegati pubblicati hanno URL assoluti, gli allegati di sessione sono elencati senza URL blob né incorporamento dei binari. Nessuna modifica ai dati o agli Excel sorgenti e nessuna dipendenza aggiunta.

Verificati il download reale dal browser e l'integrità ZIP/XML del file generato: cinque fogli, 34 riferimenti e 1331 occorrenze dei criteri comprese quelle escluse. 43 test superati, TypeScript, ESLint e build Webpack completati. Aggiornamento locale, non ancora pubblicato su Vercel.

### Selettore dashboard su due livelli — 26 novembre 2026

“Includi anche” è ora un pulsante che apre una modale con due schede selezionabili: prodotti collegati con conteggio e nomi, e quattro funzionalità trasversali con nomi. Applica aggiorna il riepilogo; Annulla, Escape e chiusura scartano le modifiche. Rimossa la precedente selezione inline. Verificate apertura, selezione e applicazione nel browser, TypeScript ed ESLint. Solo preview locale.

Selezione progressiva: Tipologia ora ha forma arrotondata e placeholder iniziale “Seleziona una tipologia”. Il secondo controllo compare soltanto dopo la scelta e segue la categoria (Servizio, Prodotto o Funzionalità). Conservato il riepilogo iniziale finché non viene selezionata una tipologia. Verificati nel browser stato iniziale, forma e comparsa dei servizi filtrati; TypeScript ed ESLint superati. Solo preview locale.

Aggiornamento delle tipologie: sostituita la voce generica Servizi con le cinque categorie richieste (Contratti di credito, Servizi e attività di investimento, Servizi di pagamento, Servizi collegati al conto di pagamento e Servizi di commercio elettronico). Mantenute Prodotti e Funzionalità trasversali e le sole due tendine. La seconda elenca tutti o i singoli servizi della categoria. I tre servizi esistenti sono associati tramite gli ambiti già registrati; pagamento e commercio elettronico restano vuoti senza associazioni arbitrarie. Nessuna modifica agli esiti. Aggiornati guida e tour; 45 test, TypeScript ed ESLint superati. Verificati nel browser le sette opzioni e il filtro Contratti di credito → XME Mutuo. Nessun deploy.

Sostituito il selettore unico ricercabile con due tendine native affiancate (impilate su mobile): Tipologia (Servizi, Prodotti, Funzionalità trasversali) e singolo oggetto. La seconda contiene Tutti i servizi/Tutti i prodotti/Tutte le funzionalità trasversali e soltanto gli oggetti della tipologia scelta, già limitati alla Legal Entity dal contenitore. Il cambio tipologia seleziona all; la selezione iniziale del servizio resta invariata. Se la tipologia non ha oggetti, il secondo controllo è disabilitato. Riutilizzati i conteggi e la selezione già esistenti, senza modificare esiti o perimetri; le inclusioni facoltative restano disponibili per i servizi. Aggiornati guida e tour. Verificati nel browser prodotti, singolo Codometro, funzionalità e ritorno a tutti i servizi. 44 test, TypeScript ed ESLint superati. Nessun deploy.

### Esempio di login — 26 novembre 2026

Su ulteriore indicazione, il profilo è stato spostato nella parte bassa della sidebar, sotto Guida, sostituendo Esci dal progetto. Il comando mostra avatar e utenza dimostrativa DEMO-001; il menu si apre verso l'alto e contiene nome, utenza, Cambia società e Logout. Rimosso l'avatar dalla testata per evitare duplicazioni. Cambia società conserva l'accesso a /legal-entities; Logout torna al login. I collegamenti chiudono la navigazione mobile. Verificata la posizione e l'apertura del menu nel browser, senza fuoriuscite orizzontali dalla sidebar; TypeScript ed ESLint superati. Nessun deploy.

Logout collocato nel profilo della dashboard, su richiesta dell'utente: l'avatar AM apre un menu con Anna Martini, Account demo e Logout. Presente nella testata comune delle pagine del progetto, assente dalla scelta società. Logout torna al login della demo, senza dichiarare autenticazione reale o eliminare gli esiti della sessione. Menu chiuso su navigazione, click esterno ed Escape con ripristino del focus sull'avatar. Verificati apertura, aspetto, Escape e ritorno al login nel browser; TypeScript ed ESLint superati. Non pubblicato su Vercel.

Accesso impostato successivamente come punto iniziale: / mostra il login; /login reindirizza a /; Accedi alla demo apre /legal-entities, che ospita la precedente scelta società. Esci dal progetto torna a /legal-entities e Torna all’accesso riapre /. Le tre pagine di ingresso usano il layout senza sidebar. Restano una simulazione di navigazione, senza autenticazione o blocco delle rotte dirette. Verificato il percorso nel browser e aggiornati i controlli di routing e smoke.

Su successiva annotazione dell'utente, semplificata la pagina: rimossi pannello introduttivo, descrizioni, badge e nota lunga. Rimane un form centrato con Email, Password, Mostra/Nascondi e Accedi alla demo. L'intestazione Accesso demo resta disponibile alle tecnologie assistive; il footer identifica i dati dimostrativi. Credenziali di esempio e navigazione invariati. Verifica visiva della preview completata; TypeScript ed ESLint superati. Non pubblicato.

Aggiunta la pagina /login, senza sidebar, con presentazione della piattaforma, form con credenziali dimostrative non modificabili, comando Mostra/Nascondi password e pulsante Accedi alla demo. Il submit usa solo navigazione client alla scelta della Legal Entity: nessuna credenziale reale richiesta, nessuna richiesta di autenticazione, cookie o persistenza di sessione. La pagina delle Legal Entity include il collegamento Accesso demo. Gli accessi diretti alle analisi restano quelli della demo esistente; la pagina non costituisce una protezione di accesso. Layout a due colonne su desktop e colonna singola su schermi piccoli, label a 14px e controlli da almeno 48px. Verificati nel browser l'aspetto, il toggle password e la navigazione alla selezione società e ritorno. TypeScript ed ESLint superati. Nessun deploy.

### Excel più dettagliato — 19 novembre 2026

**Aggiornamento dopo il riferimento XME Mutuo:** l'esportazione riprende l'impostazione del workbook ricevuto, con recap visuale e lista. Riepilogo comprende intestazione, perimetro, indicatori, grafico di applicabilità dei riferimenti dell'analisi principale, esiti dell'intero perimetro e grafici separati Web/iOS/Android quando inclusi. Grafici Excel nativi modificabili, con cache numeriche e riferimenti a celle del riepilogo. La lista Criteri mette prima le colonne familiari del template: analisi, ambito, riferimento e dettaglio requisito, applicabilità, criterio, conformità, motivazione, evidenze, intervento, owner, scadenza e stato; ZB, capitolo e provenienza restano disponibili. Nessun esito del workbook XME Mutuo viene importato. Originale lasciato intatto.

Verifica dell'output generato dalla funzione di esportazione: cinque grafici, XML e relazioni OOXML validi, 1331 occorrenze (865 attive), riepilogo 309/212/344 e singoli canali 32/15/8, 28/17/10, 34/11/10. Importazione del file con Artifact Tool e verifica visiva di recap, grafici digitali e lista completate. Automazione browser/Excel indisponibile durante la prova del download; nessuna affermazione di apertura nel client Excel. 44 test, lint, TypeScript e build Webpack superati. Esempio generato in outputs/recap-excel. Nessun deploy Vercel.

Ampliata l'esportazione esistente, mantenendo il solo comando Esporta Excel. Il Riepilogo ora confronta le singole analisi e il totale deduplicato; aggiunto il foglio Informazioni analisi per revisione, stato, owner, progetto, versione dell'oggetto, canali, servizi condivisi e data di esportazione. Nel dettaglio criteri aggiunti testo e note del riferimento, esito registrato sul riferimento, nomi e URL degli allegati, interventi e azioni proposte, file/foglio/cella ed esito originale importato quando disponibili. Le descrizioni FPC riprendono il testo specifico già presente nell'app. Il foglio Evidenze identifica riferimento, esito, tabella ZB e contesto della singola occorrenza. Gli URL HTTP/HTTPS singoli hanno hyperlink Excel nativi; nessun hyperlink viene creato per URL blob o schemi diversi. Gli allegati rimangono esterni al workbook.

Download locale verificato: sei fogli XML validi, 1331 occorrenze, 865 attive e valutate, 466 escluse, 309 conformi, 212 non conformi e 344 non applicabili, due interventi. Superati 44 test, TypeScript, ESLint e build Webpack. Non pubblicato su Vercel. Rimossa anche la descrizione sotto Esporta Excel e mantenuta Catalogo normativo su una sola riga nel menu, su richiesta dell'utente.


### Pubblicazione delle ultime modifiche — 30 novembre 2026

Pubblicata in produzione la versione locale aggiornata, inclusi login/profilo, esportazione Excel e filtri dashboard con modale Aggiungi alla vista. URL: https://eaa-evaluation-platform.vercel.app. Deployment dpl_7Fd6aEYQYq5ETxu6pVUUHGXhdqBy, stato READY. Superati 45 test, lint, build Webpack con TypeScript e smoke test sul sito pubblico, compresi i tre PDF normativi. Verificati HTTP 200 sulla dashboard, presenza della CTA Aggiungi alla vista e assenza del vecchio sottotitolo. Esclusi outputs e documenti Word dall’upload Vercel; nessuna modifica a esiti o persistenza.


### Vista user journey — 30 novembre 2026 (preview locale)

Aggiunta sotto il singolo servizio selezionato la checkbox Verifica l’intera user journey. Include nella vista tutti i prodotti collegati e le quattro funzionalità, insieme agli assessment digitali già condivisi. Non modifica esiti o applicabilità. La disattivazione ripristina la precedente selezione manuale. Badge Vista user journey e CTA Personalizza il percorso; applicare una personalizzazione passa alla selezione manuale. Cambio servizio o tipologia disattiva la modalità. Verificati in browser passaggio da 4 a 9 analisi e ritorno, TypeScript ed ESLint. Nessun deploy di questa modifica.


User journey: su richiesta la checkbox è stata spostata nella modale Aggiungi alla vista, sopra i due selector. Seleziona tutti i prodotti collegati e le funzionalità; una modifica individuale aggiorna automaticamente il flag. Tutte le scelte restano provvisorie fino ad Applica, mentre X/Escape le scartano. Rimossi badge e contesto dell’ambito sotto il selettore. CTA esterna sempre Aggiungi alla vista con conteggio. Verificate selezione completa, personalizzazione e applicazione nel browser; TypeScript ed ESLint superati. Solo preview locale.


### Deploy aggiornamento user journey — 30 novembre 2026

Pubblicata su https://eaa-evaluation-platform.vercel.app la modale con checkbox Includi l’intera user journey, selezioni personalizzabili confermate con Applica e rimozione dei testi accessori dai filtri. Deployment dpl_8Ty9P8UjYWr7WnBcW5nNmzaCNMmD, READY. 45 test, lint e build Webpack con TypeScript superati.


### Gerarchia homepage dashboard — prova locale

Esiti dei criteri ora è il riepilogo principale con torta a tre segmenti, conteggi e percentuali sui soli criteri valutati. Conformi e non applicabili raggruppati visivamente ma distinti; non conformi sul lato opposto. Nessuna percentuale aggregata di accessibilità né soglia/semaforo introdotti. Criteri da valutare espliciti e separati dalla torta. Due box operativi più piccoli affiancati al riepilogo su desktop, mantenendo link e apertura delle analisi incomplete. Riferimenti nelle analisi spostati più in basso in un dettaglio compatto richiudibile. Rimossa la colonna Stato soltanto dalla tabella di riepilogo della dashboard. Verificati nel browser resa a 1117px, categoria vuota e valutazione incompleta; TypeScript ed ESLint superati. Nessuna modifica agli esiti o ai filtri, nessun deploy.


Indicatore aggregato: su approvazione dell’utente, il centro della torta mostra (Conformi + Non applicabili) / criteri attivi in perimetro, etichettato conformi o non applicabili, senza dichiarazione di accessibilità generale o soglie. XME Gold: 653/865 = 75,5%. Anche le percentuali dei singoli esiti usano lo stesso totale, includendo i criteri da valutare come segmento grigio chiaro. Fuori perimetro esclusi. Zero criteri mostra trattino; una valutazione incompleta non viene ricalcolata soltanto sui criteri valutati. Verificati browser (Gold, Mutuo 122/1519=8%, categoria vuota), TypeScript e lint. Solo preview locale.


Su richiesta dell’utente, annullato l’indicatore aggregato: ripristinati al centro della torta i criteri valutati e le percentuali separate sui valutati, con i pendenti espliciti a parte. Mantenuta la nuova gerarchia della homepage. Modifica solo locale, non pubblicata.


### Navigazione analisi e dashboard — aggiornamenti locali

Le due tendine dashboard sono ora conservate nel provider condiviso per la navigazione tra pagine; la ricarica completa continua a ripristinare la sessione demo. Verificato Dashboard → Analisi → Dashboard con Contratti di credito / XME Mutuo. Il riferimento del servizio IV d) i) privo di criteri mostra i collegamenti alle quattro funzionalità della stessa società, con chip Funzionalità trasversali, senza duplicare criteri; verificata apertura di Metodi di identificazione. Il riferimento d) ii) resta distinto. Nella pagina Analisi gli ambiti dei servizi usano sempre accordion nativi chiusi inizialmente, con conteggi, senza attendere la soglia dei sei servizi. Verificata la resa e l’espansione nel browser, TypeScript e lint. Nessun deploy.


Ripristinato Esporta Excel nella testata dashboard, disponibile quando la vista contiene analisi. Riusa il recap dettagliato con grafici, riferimenti, criteri/esiti, evidenze e interventi, includendo la selezione corrente e deduplicando le analisi condivise. Nessun export prima della selezione o per categorie vuote. Download browser XME Gold e integrità ZIP verificati; TypeScript e lint superati. Solo preview locale.

### Importa Excel — prima prova locale

Aggiunto Importa Excel nella pagina Analisi per il template XME Conto Gold: lettura locale XLSX, verifica di struttura e associazioni, anteprima delle quattro analisi (servizio, Web, iOS, Android), avvisi e conferma atomica. I canali digitali condivisi aggiornano anche gli altri servizi; lo segnala la preview. Applicabilità dalla prima riga del riferimento, occorrenze ZB distinte, formule nei campi importati bloccate. Allegati esistenti conservati; azioni proposte importabili facoltativamente senza creare interventi per ogni non conformità. Salvataggio solo nella sessione demo, con storico precedente all'importazione; nessun database o deploy introdotto.

Il file originale aggiornato non è più disponibile al percorso fornito: implementazione basata sulla mappatura conservata e prova con XLSX tecnico sintetico, da validare sul file originale quando ricaricato. Nel browser verificati lettura del file tecnico, blocco file danneggiato e conferma con messaggio di aggiornamento. Preview utente aperta sulla modale vuota, senza importare dati sintetici nella sua sessione. Test di dominio estesi a struttura, applicabilità, importazione atomica e aggiornamenti condivisi; build webpack completata.

File originale ricaricato il 1 dicembre: EAA_Analisi_XMEContoGold.xlsx importato e confermato nel browser. Corretto il riconoscimento delle celle unite contenenti celle vuote esplicite; supportata la precedente versione delle matrici che termina a UNI 11.7. I criteri UNI 11.8.1–11.8.5 assenti vengono azzerati a Da valutare (ove in perimetro), con avviso, senza riutilizzare esiti salvati. Righe vuote con esiti e criteri spostati restano bloccanti. Dashboard verificata: 865 criteri in perimetro, 860 valutati, 309 conformi, 212 non conformi, 339 non applicabili e 5 da valutare. Canali digitali 55 criteri ciascuno, confrontati con lettura XML indipendente. 50 test, lint e TypeScript superati. Solo sessione locale, nessun deploy.

Pubblicate il 1 dicembre tutte le modifiche locali precedenti, incluso Importa Excel e rimozione del badge Stato dalla fascia Avanzamento della valutazione. Build Webpack con TypeScript e lint superati. Vercel deployment dpl_2Q9EEG9dp6UccD6CifXeKkVEuFDD READY, alias https://eaa-evaluation-platform.vercel.app. L’importazione resta in memoria nella singola sessione demo: il deploy pubblica la funzionalità, non i dati caricati nel browser locale.

Rimosso su richiesta il box Interventi aperti accanto agli esiti; riepilogo Esiti dei criteri ora a tutta larghezza, senza colonna vuota. Rimossi componente Stat e conteggio scaduti inutilizzati; sezioni interventi sottostanti conservate. Verificata resa nel browser, lint e TypeScript. Pubblicato il 1 dicembre: dpl_2HVqLfWFWDXahtwQ8JuNamDdq1oy READY sul consueto alias di produzione.

Servizi privi di risultati: se tutti i servizi selezionati non hanno criteri valutati nella propria analisi Servizio, la dashboard mostra “Analisi non ancora caricata” invece di grafici e risultati dei soli canali condivisi. I risultati digitali condivisi non fanno risultare valutato un servizio vuoto. Le analisi parzialmente compilate mantengono gli esiti disponibili. Verificati nel browser XME Mutuo e Global Multimanager vuoti, XME Conto Gold con grafici. Su correzione dell’utente, la tendina mantiene solo il nome del servizio, senza suffisso. Modifica in preview locale, non pubblicata.
