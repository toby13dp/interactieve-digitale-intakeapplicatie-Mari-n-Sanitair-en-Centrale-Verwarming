# Beveiligde publicatie met Cloudflare Workers + Access

De repository blijft privé. Cloudflare Workers Free host de app, Access Free beperkt toegang. Deze configuratie levert geen publieke vragenlijst op zolang de vereiste Access-variabelen ontbreken: de Worker weigert dan alle aanvragen met HTTP 403. Ook rechtstreekse bestanden lopen door de tokencontrole.

## Eenmalige setup

1. Maak een gratis account op https://dash.cloudflare.com/sign-up en bevestig het e-mailadres.
2. Open Workers & Pages → Create application → GitHub (import existing repository). Geef Cloudflare uitsluitend toegang tot de bestaande Mariën-repository. Selecteer de repository.
3. Gebruik Worker-naam **marien-intake**, productiebranch **main**, root directory **/**, Build command **node scripts/build.mjs**, Deploy command **npx wrangler@4.135.0 deploy**. Schakel builds voor andere branches/Previews uit. Selecteer Save and Deploy.
4. Open Zero Trust / Cloudflare One en activeer het Free-plan; kies een teamnaam. Controleer dat One-time PIN als aanmeldmethode beschikbaar is (Integrations → Identity providers, of Settings → Authentication afhankelijk van dashboard). Voeg One-time PIN toe als die ontbreekt.
5. Open Workers & Pages → marien-intake → Access → Protect this Worker behind Access → All traffic. Gebruik aanvankelijk een beperkte policy (bijvoorbeeld uitsluitend je eigen Cloudflare-account); kies Apply Access.
6. Open Zero Trust → Access controls → Applications → de Access-app die voor marien-intake is aangemaakt → Edit. Configureer alleen een Allow-policy met selector Emails en de exacte adressen van de beheerder en zaakvoerder. Verwijder bredere Allow- en Bypass-policies. Gebruik One-time PIN als loginmethode. Een korte sessieduur (bijv. 24 uur) is passend.
7. In de Access-app, onder Additional settings, kopieer Application Audience (AUD) Tag. Zoek ook het echte teamdomein (https://<teamnaam>.cloudflareaccess.com).
8. Open Workers & Pages → marien-intake → Settings → Variables and Secrets. Maak twee runtimevariabelen (Text) aan: TEAM_DOMAIN met het volledige HTTPS-teamdomein, POLICY_AUD met de gekopieerde AUD-tag. Deploy de nieuwe instellingen. Deze waarden zijn geen wachtwoorden. keep_vars in Wrangler behoudt dashboardvariabelen bij updates. Zonder beide blijft de Worker gesloten.
9. Open het workers.dev-adres dat Cloudflare toont en controleer de aanmelding via het toegestane e-mailadres.

## Eindcontrole vóór gebruik

- Open een incognitovenster. De startpagina, /assets/app.js en /data/Marien_Mastervragenlijst.html moeten zonder aanmelding geblokkeerd zijn of naar de Access-aanmelding leiden.
- Controleer dat een niet-toegelaten adres geen toegang krijgt en een toegelaten adres na OTP wel toegang krijgt.
- Controleer dat Preview URLs uitgeschakeld zijn. Publiceer geen parallelle GitHub Pages-site of alternatieve onbeveiligde kopie.
- Test de Formspree-inzending met één niet-vertrouwelijke testtekst en controleer de inbox van tobydeprins@gmail.com.
- Test iOS en Android en de offline modus na een eerste geautoriseerde opening. De service worker bewaart alleen succesvolle same-origin assetresponses en gebruikt bij een netwerkfout alleen de offline cache wanneer de browser offline meldt. Offline bestanden en lokale antwoorden kunnen op een eerder geautoriseerd toestel blijven bestaan nadat toegang is ingetrokken. Gebruik vertrouwde toestellen, wis lokale gegevens na beëindiging en exporteer veilig. Access beveiligt online aanvragen; het kan lokale kopieën niet op afstand wissen.

## Onderhoud

Cloudflare Workers Builds publiceert wijzigingen op main automatisch. De build neemt uitsluitend de applicatiebestanden op in dist/; tests, documentatie en ontwikkelconfiguratie worden niet mee gepubliceerd. Bewaar reservekopieën buiten de repository. De Worker controleert een RS256-ondertekend Cloudflare Access JWT met issuer, audience, vervaldatum en toepassingstype; alle assets lopen via de Worker. Geen geldige token betekent geen toegang. Cloudflare Access blijft de primaire toegangscontrole; verwijder de Access-policy niet.

Lokaal testen van de intake blijft mogelijk met python -m http.server 8080. Lokale Access-test: node tests/access.mjs (Node 20+). De test gebruikt lokaal gegenereerde RSA-sleutels en een gesimuleerde Cloudflare-omgeving, geen echte accounts. Test uitgevoerd op identieke GitHub-bestanden: geslaagd. Werkelijke clouddeployment en Access-login moeten nog gecontroleerd worden.

Documentatie:
- https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- https://developers.cloudflare.com/workers/ci-cd/builds/
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/
