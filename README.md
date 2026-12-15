# EAA Evaluation Platform — consegna progetto

Copia del progetto locale aggiornata al 15 dicembre 2026.
Include codice, configurazione, catalogo, dati iniziali, risorse, script e test.
Include anche le ultime modifiche della preview locale, che possono essere successive al sito online.

## Avvio su un altro PC
1. Installa Node.js 22.
2. Estrai lo ZIP e apri il terminale nella cartella EAA-Dashboard (contiene package.json).
3. Esegui: npm ci
4. Esegui: npm run dev -- --port 3001
5. Apri http://127.0.0.1:3001
6. Per fermare il server premi Ctrl+C nel terminale.

Non serve ricreare i dati: quelli necessari sono già in src/data.
Python serve solo per gli script facoltativi di preparazione offline.

## Verifiche prima della pubblicazione
npm test
npm run lint
npm run typecheck
npm run build

## Collegamento a Vercel
Il progetto esistente si chiama eaa-evaluation-platform.
Indirizzo: https://eaa-evaluation-platform.vercel.app
Dal terminale della cartella:
  npx vercel login
  npx vercel link
Scegli lo spazio erikas-projects-8cbfe072 e il progetto ESISTENTE eaa-evaluation-platform.
Non crearne uno nuovo. Il tuo account deve avere accesso al progetto.
Per pubblicare, dopo i controlli:
  npx vercel deploy --prod
Il deploy sostituisce la versione online con i file di questa cartella.

## Collaborazione
Questo ZIP non è sincronizzato con altri PC e non configura GitHub.
Per lavorare insieme, caricare il progetto in un repository privato e invitare i collaboratori con i propri account.

## Limiti della demo
Il login è dimostrativo. Non sono presenti autenticazione reale o database.
Le modifiche delle analisi, gli allegati aggiunti e le importazioni Excel rimangono nella sessione del browser e si azzerano ricaricando la pagina.
Lo ZIP non contiene i dati modificati o importati nella sessione aperta.
Importa Excel supporta il template XME Conto Gold; verifica struttura, mostra anteprima e richiede conferma.
I fogli digitali Web/iOS/Android sono condivisi tra i servizi.
Il file Excel caricato durante una sessione non viene incluso automaticamente nello ZIP.
Le risorse già incluse in public/evidence sono invece parte del progetto.

## Contenuto escluso
node_modules, .next, .git, .vercel, credenziali, .env, cache, ZIP di consegne precedenti e documenti Word di lavoro.
Le dipendenze si reinstallano con npm ci. Gli accessi a Vercel/GitHub vanno eseguiti sul nuovo PC.
Per le decisioni e la cronologia di sviluppo consultare PROJECT_PLAN.md.
