# Mariën Website-intake — GitHub Pages

Deze branch bevat de volledig lokale variant zonder automatische mailing. De branch main blijft bestemd voor de bestaande beveiligde Cloudflare-versie.

## Functionaliteit

- Alle 2.009 originele vragen, 36 hoofdstukken en 66 conditionele fiches.
- Eén vraag per scherm, inhoudsopgave, zoekfunctie, basisroute, status en voortgang.
- Lokale browseropslag (IndexedDB en localStorage) met een eigen opslagnaam voor deze variant en URL-pad.
- Per hoofdstuk: controle, TXT-download, delen via het systeemdeelmenu, download-/deelstatus. Gedeeltelijk ingevulde hoofdstukken kunnen ook worden geëxporteerd.
- Eén gecombineerd TXT-bestand voor de volledige intake, JSON-reservekopie, import en lokaal wissen.
- Geen externe formulierdiensten, e-mailtoestemming, automatische verzending, verzendwachtrij, serverdatabase of externe scripts.
- Offline gebruik na een succesvolle eerste online installatie van de service worker.

## Gebruik op de smartphone

1. Open de uiteindelijke HTTPS-site in Safari of Chrome.
2. Start de intake en vul vragen in. Antwoorden worden lokaal bewaard.
3. Na het laatste vraagstuk van een hoofdstuk verschijnt het controlescherm. U kunt ook rechtstreeks via het hoofdstuk op Controle drukken.
4. Tik op Download antwoorden (.txt). Controleer Downloads/Bestanden op het toestel. De app kan alleen registreren dat de download is gestart, niet dat de browser het bestand werkelijk heeft opgeslagen.
5. Tik desgewenst op Delen via toestel om een TXT-bestand via het systeemdeelmenu te delen. De beschikbare apps (bijvoorbeeld WhatsApp) zijn afhankelijk van uw toestel. Indien het delen van bestanden niet wordt ondersteund, download eerst en deel vervolgens het bestand vanuit Bestanden.
6. Ga verder naar het volgende hoofdstuk. Bij gewijzigde antwoorden wordt de eerdere exportstatus als verouderd gemarkeerd; download of deel dan opnieuw.
7. Maak regelmatig een JSON-reservekopie via Antwoorden & reservekopie.

De deelbare TXT-bestanden bevatten vraagnummer, originele vraag, status en niet-interne antwoordtekst. Interne tekst en automatisch uitgesloten antwoorden worden niet mee opgenomen als antwoord. De JSON-reservekopie behoudt ook interne antwoorden. Bewaar deze veilig. De app verstuurt niets automatisch; bij handmatig delen beslist de gebruiker zelf welke andere app de gegevens ontvangt. Een voltooide deelactie is geen bevestiging van ontvangst door de ontvanger.

De antwoorden zijn gekoppeld aan de browser en het webadres. Cloudflare en GitHub Pages zijn verschillende locaties: exporteer een JSON-reservekopie vanuit de oude app en importeer die in de nieuwe app om bestaande antwoorden over te nemen. Browsergegevens wissen kan antwoorden verwijderen. Een nieuw toestel vereist import van een reservekopie.

## Publiceren via GitHub Pages

De broncode is voorbereid, maar er is nog geen Pages-deployment geactiveerd. De originele repository is privé gebleven.

GitHub Free biedt Pages voor openbare repositories. GitHub Pro/Team en bepaalde Enterprise-abonnementen ondersteunen ook Pages vanuit een privé-repository, maar een privé-repository garandeert geen privéwebsite. Maak de originele repository niet openbaar als de Cloudflare-versie privé moet blijven: repository-zichtbaarheid geldt voor alle branches en de geschiedenis.

**Gratis variant:** maak zelf een afzonderlijke openbare publicatierepository. Download uitsluitend de github-pages-branch als ZIP via het private GitHub-project, pak uit en upload de volgende bestanden/mappen naar de nieuwe repository, zonder .git-geschiedenis:

- index.html
- assets/
- data/Marien_Mastervragenlijst.html
- manifest.webmanifest
- service-worker.js
- robots.txt
- .nojekyll

Voeg nooit antwoordexports toe. Kies in de nieuwe repository Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save. Schakel Enforce HTTPS in indien beschikbaar. De URL verschijnt na een succesvolle deployment.

**Betaalde variant met geschikte GitHub-licentie:** gebruik de bestaande private repository, Settings → Pages → Deploy from a branch → github-pages → / (root) → Save. Dit maakt de gepubliceerde site op zichzelf niet privé.

De applicatie gebruikt relatieve assetpaden en ondersteunt zowel een project-subpad als een root-site. Er is geen buildproces nodig. Deel de uiteindelijke URL alleen rechtstreeks met bevoegde personen. Een publieke site heeft geen echte toegangscontrole; iedereen die de URL of openbare repository vindt, kan de lege vragenlijst en broncode lezen. Lokaal opgeslagen antwoorden staan niet in GitHub.

## Beperkte vindbaarheid

Beide HTML-bestanden bevatten noindex,nofollow. Er is geen sitemap toegevoegd en geen publieke link naar een live website geplaatst. robots.txt laat crawlen toe: anders zouden zoekmachines de noindex-instructie niet kunnen lezen. Een robots.txt werkt volgens de standaard alleen aan de root van een host, dus bij een projectsite onder een repository-subpad is het meegeleverde bestand niet automatisch de geldige host-brede robots.txt. Noindex blijft van toepassing wanneer zoekmachines de HTML ophalen. Dit is geen privacy- of toegangsbeveiliging.

De HTML-app heeft een Content Security Policy met uitsluitend same-origin netwerkverbindingen. Een handmatig gekozen externe deelapp valt niet onder die browserpolicy. Offline bestanden en browseropslag blijven lokaal aanwezig. Gebruik vertrouwde toestellen.

## Testen

Start lokaal vanuit de uitgepakte projectmap: python -m http.server 8080. Open http://localhost:8080. Voor Node.js 20+ zonder dependencies: node tests/check.mjs.

23 gesimuleerde controles zijn uitgevoerd op de GitHub-bestanden, inclusief controle dat de vragen exact overeenkomen met de oorspronkelijke main-branch, lokale opslag, conditionele logica, interne antwoorden, downloads, deelstatus en geen externe verzendlogica. Het testscript accepteert optioneel het pad naar een origineel bronbestand voor de exacte vergelijking. Echte mobiele downloads, het native deelmenu, offline installatie en live Pages-publicatie moeten nog handmatig worden getest.

De bestaande huisstijl en het tijdelijke M-logo zijn behouden. Acumin Pro-webfonts zijn nog niet meegeleverd; de systeemfont-fallback blijft beschikbaar.
