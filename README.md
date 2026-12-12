# Ottica Order Manager — versione iniziale

Applicazione web installabile (PWA) per gestire gli ordini ai fornitori di un'attività di ottica.

## Funzioni presenti
- Calendario mensile e settimanale, con scelta tra data ordine e data arrivo.
- Fornitori iniziali Essilor, Sel Optical e Tokai; possibilità di aggiungerne altri.
- Archivio ordini con ricerca, filtri per fornitore/stato/periodo e schede fornitore.
- Ordini con più righe/coppie, quantità e arrivi parziali per riga.
- Registrazione della sola data di arrivo effettiva.
- Rifacimenti collegati all'ordine, con motivo e riconoscimento del fornitore.
- Modifica e annullamento conservando lo storico; è disponibile anche l'eliminazione definitiva con doppia conferma. L'eliminazione definitiva non è reversibile.
- Backup/ripristino JSON ed esportazione CSV apribile con Excel.
- Nessun campo per cliente, prescrizione o dati identificativi; nessun prezzo o dato economico.

## Avvio rapido su Windows
1. Estrai lo ZIP in una cartella.
2. Per una prova immediata, apri `index.html` con Edge o Chrome.
3. Per installarla come app e abilitare la modalità offline, pubblica la cartella su un hosting statico HTTPS (ad esempio GitHub Pages) e apri il sito con Edge/Chrome. Dal menu del browser scegli **Installa app**.

## Attenzione: sincronizzazione e conservazione dati
Questa prima versione salva i dati nel browser del singolo dispositivo (localStorage). **Non sincronizza ancora PC, iPhone e iPad**. I dati non vengono inviati a un server. Prima di inserire dati importanti, usa regolarmente **Backup JSON** e conserva il file in un luogo sicuro. Il ripristino sostituisce i dati locali del dispositivo.

La sincronizzazione tra dispositivi richiede un servizio cloud e una configurazione successiva. Non sono incluse credenziali, chiavi o servizi a pagamento.

## Protezione dei dati
Non inserire nomi di clienti, prescrizioni o altri dati personali. L'app è progettata per registrare esclusivamente informazioni operative sugli ordini ai fornitori.

## Nota sulla versione
È una prima versione operativa da provare e verificare. Prima dell'uso quotidiano è opportuno testare inserimento, modifica, arrivi parziali, backup e ripristino con dati di prova.

- Dashboard con grafica rifinita, indicatori più leggibili e pannelli ottimizzati per PC e dispositivi mobili.

- Campi facoltativi per prescrizione ottica per riga: sfera OD/OS (−20,00/+20,00), cilindro OD/OS (−6,00/+6,00) a passi di 0,25 e asse da 1° a 180°.

- Menu a tendina per tipo lente (Monofocale, Progressiva, Bifocale, Office) e materiale (Resina, Vetro); eventuali valori già salvati non standard vengono mantenuti selezionabili.

- Menu a tendina per trattamento: Antiriflesso, Luce blu, Non trattata.


## Backup e ripristino

- In **Tutti gli ordini**, premi **Scarica backup** per esportare tutti gli ordini e i fornitori in un file JSON.
- Conserva il file in un posto sicuro, ad esempio una cartella dedicata o una memoria esterna.
- Per recuperare i dati, premi **Ripristina backup** e scegli il file JSON.
- Prima di sostituire i dati, l'app scarica automaticamente una copia di sicurezza dello stato attuale.
- Il ripristino sostituisce i dati presenti su questo dispositivo con quelli del file selezionato.
- I backup possono contenere anche i valori diottrici inseriti: trattali come dati riservati.

**Importante:** il backup è manuale. I dati dell'app restano salvati nel browser/dispositivo e non vengono sincronizzati automaticamente con altri dispositivi.


## Modifica ordini e cronologia

- Da una scheda ordine, usa **Modifica** per correggere data, fornitore, riferimento, stato, righe, quantità, valori delle lenti e note.
- Quando salvi una modifica, l'app conserva una fotografia dei dati precedenti e di quelli aggiornati.
- Premi **Cronologia** per consultare gli eventi registrati e, per le modifiche salvate da questa versione in poi, confrontare i dati prima e dopo.
- Gli eventi già presenti nei dati restano conservati; non è possibile ricostruire retroattivamente i dettagli delle modifiche più vecchie.


## Preparazione iPhone e iPad (PWA)

Questa cartella include il manifest, le icone per la schermata Home, i metadati Apple e la cache offline. Per installarla su iPhone/iPad deve prima essere pubblicata su un indirizzo HTTPS.

### Installazione su iPhone
1. Apri il link HTTPS dell'app in **Safari**.
2. Tocca **Condividi**.
3. Scegli **Aggiungi alla schermata Home**.
4. Conferma con **Aggiungi**. Apri poi l'icona dalla schermata Home.

### Installazione su iPad
1. Apri il link HTTPS dell'app in **Safari**.
2. Tocca **Condividi**.
3. Scegli **Aggiungi alla schermata Home** e conferma.

### Limite importante: dati separati
La versione attuale continua a salvare i dati nel browser/dispositivo tramite `localStorage`. Installare l'app su iPhone o iPad **non** condivide gli ordini con il PC o con l'altro dispositivo. Ogni dispositivo avrà il proprio archivio. Usa backup e ripristino per trasferire manualmente i dati.

### Prima della sincronizzazione cloud
La scheda ordine contiene campi facoltativi per valori diottrici OD/OS. Questi dati possono essere sensibili. Non caricare backup o dati di prescrizione su un servizio cloud finché non è stata scelta e configurata una soluzione con accessi autenticati, regole di accesso e protezione adeguata. La pubblicazione dei soli file statici rende l'app raggiungibile, ma non aggiunge un archivio cloud sicuro né sincronizzazione.


## Prescrizione e indici lente
- Indice selezionabile separatamente per OD e OS: 1.50, 1.56, 1.60, 1.67, 1.74, 1.76.
- Pulsante “Copia OD → OS” disponibile per ogni tipologia di lente; copia sfera, cilindro, asse e indice.
- L’asse è facoltativo per le monofocali. Per progressive, bifocali e Office viene richiesto quando è indicato un cilindro diverso da zero.
