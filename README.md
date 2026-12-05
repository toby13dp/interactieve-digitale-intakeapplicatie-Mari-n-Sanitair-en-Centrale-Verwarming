# Mariën Website-intake

Interne digitale intakeapplicatie voor **Mariën Sanitair en Centrale Verwarming**, ontwikkeld voor De Prins Design.

## Wat is inbegrepen?

- Alle 2.009 originele vragen, 36 hoofdstukken, 163 onderdelen (waaronder 66 technische fiches).
- Eén vraag per scherm, zoekfunctie, uitklapbare inhoudsopgave, basisroute, verwerkingsmatrix en hoofdstukcontrole.
- De 66 eerste fichevragen gebruiken de vijf antwoordmogelijkheden uit het bronbestand. "Niet aangeboden" sluit de overige vragen van die fiche automatisch uit. Eerder ingevoerde antwoorden blijven lokaal bewaard indien de keuze later verandert.
- De overige open, vaak samengestelde vragen behouden vrije tekst, met statussen N.v.t., Nog te bevestigen, Intern en Overgeslagen. Er worden geen fictieve antwoordopties of bedrijfsclaims toegevoegd.
- IndexedDB met een onmiddellijke lokale kopie in localStorage. Antwoorden, laatste vraag, verzendstatus en uitgaande wachtrij worden op dit browserprofiel bewaard.
- Formspree-verzending per afgerond hoofdstuk, met een samenvatting, expliciete afronding, versienummer en unieke inzendings-ID.
- Offline invullen na de eerste succesvolle installatie van de service worker. Klaargezette inzendingen worden bij terugkeer online opnieuw verwerkt wanneer de applicatie open is.
- TXT-export, JSON-reservekopie, herstel van antwoorden en expliciete lokale gegevenswissing.
- Responsive ontwerp op basis van het originele Mariën-stijlblad. De M-markering is een tijdelijke tekst-/vectorweergave, niet het officiële beeldlogo. Acumin Pro is niet meegeleverd; de systeemfont-fallback blijft actief tot gelicentieerde webfonts zijn toegevoegd.

## Starten zonder buildproces

1. Open de private GitHub-repository.
2. Kies **Code → Download ZIP** en pak het ZIP-bestand uit, of clone de repository via GitHub Desktop.
3. Open de projectmap in een terminal met Python 3 geïnstalleerd.
4. Start de lokale testserver:

```sh
python -m http.server 8080
```

Op Windows kan ook `py -m http.server 8080` worden gebruikt.

5. Open **http://localhost:8080** in een browser.

Open index.html niet rechtstreeks via file://: de app laadt de bronvragenlijst via fetch en de service worker vereist een veilige context. Voor gebruik op een mobiel toestel buiten een lokale testomgeving is HTTPS-webhosting aanbevolen.

## Publiceren

**Aanbevolen voor deze private intake: Cloudflare Workers + Access.** Zie [de specifieke Cloudflare-handleiding](CLOUDFLARE.md) voor de gratis hosting en toegangsbeveiliging. De Wrangler-configuratie, build en fail-closed Worker zijn toegevoegd; live activering gebeurt in jouw Cloudflare-account.

Plaats index.html, assets/, data/, manifest.webmanifest, service-worker.js en .nojekyll samen in dezelfde webroot of submap. Er is geen buildstap of server-side applicatieruntime vereist.

**Beveiliging:** de repository blijft privé. Publiceer de intake bij voorkeur op HTTPS-hosting met toegangsbeveiliging als de vragenlijst vertrouwelijk is. Noindex is geen toegangscontrole. Publiceer nooit exports met antwoorden. GitHub Pages vereist voor privé-repositories een geschikt betaald GitHub-plan en een Pages-site kan alsnog publiek toegankelijk zijn. Wijzig de zichtbaarheid van de repository niet zonder toestemming.

Op iOS: open de HTTPS-site in Safari → Deel → Zet op beginscherm. Op Android: open de HTTPS-site in Chrome → menu → Toevoegen aan startscherm / Installeren. De precieze opties hangen af van browser en toestel. Test eerst de offline cache.

## Formspree instellen en controleren

De app gebruikt endpoint **https://formspree.io/f/xaejwgbr**, in assets/app.js. Er is geen geheime API-sleutel of Gmail-wachtwoord in de broncode.

Controleer in het Formspree-dashboard dat het formulier is geactiveerd, dat **tobydeprins@gmail.com** het bevestigde ontvangstadres is en dat e-mailnotificaties actief zijn. Het ontvangstadres wordt door Formspree ingesteld, niet door de HTML-app afgedwongen. De app verstuurt het onderwerp in het veld subject; als het dashboard een vaste onderwerpregel afdwingt, pas die instelling aan. Indien domeinbeperking wordt gebruikt, voeg het gekozen HTTPS-domein toe.

Test met één niet-vertrouwelijk, duidelijk als TEST aangeduid antwoord in hoofdstuk 01. Bevestig het afronden van het gedeeltelijke hoofdstuk, controleer de status in de app, de Formspree-inzending én de inbox. Wis na deze test de lokale testintake en begin opnieuw. Dit verbruikt één gratis inzending. De productietest is nog niet uitgevoerd.

Formspree Free heeft volgens de documentatie op 5 december 2026 een limiet van 50 inzendingen per maand. Eén volledig traject met 36 hoofdstukken kost 36 inzendingen (één per daadwerkelijk afgerond en verzonden hoofdstuk); er blijven 14 inzendingen over voor tests of gewijzigde versies. Afgesloten hoofdstukken zonder toepasselijke antwoorden kunnen worden overgeslagen en worden niet automatisch leeg verstuurd. Bestandsuploads worden niet via Formspree Free meegestuurd: geef in de tekst een referentie naar veilig gedeeld beeldmateriaal.

## Opslag, privacy en verzendgedrag

- Bij afronding bevestigt de invuller het versturen. Open of overgeslagen vragen kunnen bewust in een gedeeltelijke inzending worden opgenomen.
- De status **Verzending geaccepteerd** betekent dat Formspree de aanvraag accepteerde; dit is geen garantie dat Gmail de mail al heeft afgeleverd.
- Bij een onzekere uitkomst (timeout, verbindingsverlies, serverfout, onderbroken verzending) wordt niet blind opnieuw verstuurd. Controleer eerst de inbox of het Formspree-dashboard. Identieke geaccepteerde snapshots worden niet opnieuw verstuurd. Dubbele aflevering kan niet absoluut worden uitgesloten bij client-only verzending; de inzendings-ID helpt bij controle.
- Bij gewijzigde antwoorden vervalt een nog niet verstuurde oudere wachtrijversie. De gebruiker verwijdert die versie en rondt het hoofdstuk opnieuw af.
- Intern gemarkeerde antwoordtekst wordt niet in de verzendpayload opgenomen. Wel wordt het vraagnummer en de status Intern meegestuurd. Reeds verzonden gegevens kunnen niet worden teruggeroepen.
- Het JSON-reservebestand bevat de antwoorden en laatste vraag, niet de verzendgeschiedenis of uitgaande wachtrij. Bij herstel op een nieuw toestel kan dezelfde inhoud opnieuw verzonden worden; controleer eerder ontvangen e-mails.
- Gebruik bij voorkeur één browser/tabblad. De browseropslag is niet versleuteld door de app. Browsergegevens wissen, privémodus, opslagquota, andere browserprofielen of een nieuw domein kunnen de lokale intake ontoegankelijk maken. Maak regelmatig een reservekopie.
- Alle exports bevatten ook lokale interne antwoorden: bewaar ze veilig. Deel geen wachtwoorden of onnodige persoonsgegevens.
- Bij het wissen van de lokale intake blijven eerder ontvangen e-mails en Formspree-inzendingen bestaan.

## Projectstructuur

```text
index.html
manifest.webmanifest
service-worker.js
.nojekyll
assets/
  app.js
  icon.svg
  css/
    main-marien-typografie-1.css
    fonts.css
    intake.css
data/
  Marien_Mastervragenlijst.html
tests/
  check.mjs
README.md
```

Het volledige HTML-bronbestand wordt ingelezen met DOMParser. De oorspronkelijke scripts worden niet uitgevoerd. De app controleert bij het starten het aantal hoofdstukken, vragen, unieke ID's en de 66 conditionele fiches. Wanneer de vragenlijst later wijzigt, moeten deze integriteitsverwachtingen in assets/app.js en tests/check.mjs mee worden aangepast. Behoud bestaande vraag-ID's om oude antwoorden te behouden.

## Tests

Met Node.js 20 of hoger, zonder npm-installatie:

```sh
node tests/check.mjs
```

De 18 controles testen JavaScript-syntaxis, integriteit van de bron, conditionele uitsluiting en herstel, vertrouwelijkheid in het verzendbericht, uitgestelde rendering van de inhoudsopgave, een offline wachtrij, het juiste endpoint, gesimuleerde succesvolle verzending, bescherming tegen duplicaten, versies, verouderde wachtrij, HTTP 429 en een onzekere netwerkuitkomst. De tests simuleren browser- en netwerkomgeving en verzenden geen echte e-mail.

Handmatige eindacceptatie vóór productie:

1. Open op iPhone/Safari en Android/Chrome. Controleer smalle schermen, toetsenbord, rotatie, bereikbaarheid van de knoppen en alle navigatie.
2. Vul een antwoord in, herlaad de pagina en sluit/heropen de browser. Controleer dat antwoord en laatst geopende vraag aanwezig blijven.
3. Open hoofdstuk 31 en kies Niet aangeboden op de eerste fichevraag. Controleer uitsluiting en herstel wanneer de keuze wijzigt.
4. Test vrije navigatie, zoeken, overgeslagen vragen, reservekopie en herstel.
5. Test de offline cache na de eerste succesvolle online opening; sluit en heropen de app offline. Rond een testhoofdstuk offline af en controleer de wachtrij.
6. Ga online; controleer Formspree en de ontvangersinbox. Markeer een niet-vertrouwelijke testtekst als Intern en verifieer dat de waarde niet in de mail verschijnt.
7. Test een gewijzigde hoofdstukversie. Controleer dat een identieke versie niet opnieuw wordt aangeboden en een gewijzigde versie wel.
8. Test PWA-installatie, fontweergave, officieel logo en toegankelijkheid op de beoogde toestellen.

## Onderhoud

Pas de vragen alleen aan in data/Marien_Mastervragenlijst.html, met stabiele vraag-ID's. Pas intakecomponenten in assets/css/intake.css aan en behoud het originele merksysteem. Voeg uitsluitend gelicentieerde webfontbestanden toe. Vervang de tijdelijke markering door het officiële logo wanneer beschikbaar. Bij belangrijke releases wijzig de cacheversie in service-worker.js en test een update van een bestaande installatie.