SPESA CONSAPEVOLE - prima versione installabile per Android

COSA FA
- Legge i codici EAN con la fotocamera (se il browser Android supporta BarcodeDetector).
- Consente anche l'inserimento manuale del codice.
- Recupera i dati disponibili da Open Food Facts.
- Mostra carboidrati, zuccheri, fibre, grassi saturi, proteine ed energia.
- Fornisce un giudizio orientativo e spiega i fattori considerati.

IMPORTANTE
Questa è una prima versione dimostrativa e non un dispositivo medico.
Le soglie usate sono euristiche generali, non validate clinicamente e non personalizzate.
Non stabiliscono se un alimento sia sicuro o vietato per una persona con diabete tipo 2
o steatosi epatica. Verificare sempre la confezione e concordare i criteri con il
diabetologo/dietista. I dati Open Food Facts possono essere mancanti o inesatti.

COME INSTALLARLA SU ANDROID
La versione PWA deve essere pubblicata su un indirizzo HTTPS. Un modo semplice:
1. Crea un account GitHub (se non ne hai già uno).
2. Crea un nuovo repository pubblico, ad esempio "spesa-consapevole".
3. Carica tutti i file contenuti in questa cartella nella cartella principale.
4. In Settings > Pages, scegli Deploy from a branch, branch main e folder /(root).
5. Attendi la pubblicazione e apri l'indirizzo HTTPS ottenuto con Chrome sul telefono.
6. Dal menu di Chrome scegli "Installa app" oppure "Aggiungi a schermata Home".

Dopo l'installazione l'icona compare sul telefono. La ricerca dei prodotti richiede
una connessione internet. La scansione fotocamera richiede HTTPS e il permesso camera.

Per modifiche future, aggiorna i file nel repository: l'app si aggiornerà alla visita
successiva (può essere necessario chiuderla e riaprirla).

Fonte dati: https://world.openfoodfacts.org/
