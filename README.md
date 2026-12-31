## Accountverplichting: instelbaar

- Standaard is een Medusa-account **niet verplicht**; de webapp blijft zelfstandig bruikbaar.
- De platformconfiguratie ondersteunt `GN_PLATFORM_CONFIG.accountRequired`: `false` = optioneel, `true` = verplicht.
- Dit is een centrale beleidsinstelling, niet een gebruikersvoorkeur. In de huidige statische testversie wordt zij voorbereid als deploymentconfiguratie; er is nog geen beheerknop of echte login/backend.
- Zodra de Medusa-authenticatie en GN-backend zijn aangesloten, moet de backend deze instelling leveren en afdwingen vóór toegang tot accountgebonden data. Alleen een frontend-vinkje mag nooit beveiliging afdwingen.
- De instelling moet later via een beheerdersschakelaar in de GN-beheeromgeving kunnen worden omgezet, zonder nieuwe app-build.

# GN Golf Performance Lab — Medusa account foundation

## Account- en backendarchitectuur

De webapp wordt voorbereid op integratie met de bestaande Golf Nutrition-webshop op Medusa. De huidige testversie blijft local-first en vereist geen Medusa-server of accountconfiguratie.

- Medusa: klantaccounts, authenticatie en webshop-/commercegegevens.
- GN Performance API: server-side autorisatie op basis van de geverifieerde Medusa-klant, trainingsgegevens, golfmetingen, programma's, analyses en synchronisatie.
- GN Golf Performance Lab: gebruikersinterface en trainingsfunctionaliteit.

### Veiligheidsgrenzen
- De browser mag nooit zelf een Medusa customer ID als bewijs van identiteit aanleveren.
- De GN-backend valideert de Medusa-sessie/token server-side en bepaalt daaruit de customer ID.
- Trainingsrecords worden server-side aan die geverifieerde customer ID gekoppeld; elke API-query wordt op die eigenaar afgeschermd.
- Webshop-authenticatie en GN Performance-data blijven logisch gescheiden.
- Medusa secrets en admin credentials komen nooit in de frontend.

### Huidige implementatiestatus
- gn-platform.js introduceert een expliciete platformgrens en een contract voor toekomstige Medusa-identiteit en GN API-routes.
- gn-storage.js migreert bestaande lokale gegevens transparant naar schema v3 en behoudt opslagkey gnGolfLab02.
- Lokale data blijft expliciet gast-/apparaatdata. Een browser-backup of lokaal veld kan geen accountidentiteit creëren.
- Toekomstige contractroutes: /gn/v1/me en /gn/v1/*.
- Nog niet aangesloten: Medusa login/session exchange, GN backend, centrale database, multi-device sync, accountgebonden cloudback-ups en abonnementsrechten. Hiervoor zijn Medusa deployment-/authconfiguratie en een beveiligde backend nodig.

# GN Golf Performance Lab — testversie 0.76


## v0.76
- Herstelt de zichtbaarheid van oefenknoppen en setinvoer door de conflicterende CSS-hide-regel te begrenzen.
- Gebruikt één gedelegeerde knop voor setinvoer per oefening; voorkomt dubbele bediening.
- Opslag naar localStorage meldt nu expliciet wanneer het apparaat opslaan weigert.
- Service-worker-cache verhoogd zodat iPhone/iPad de bijgewerkte appbestanden opnieuw ophaalt.

## v0.77 — architectuur trainingsketen
- Overlappende inline trainingspatches samengebracht in één externe `gn-workout.js`-module.
- Oude guided-player render-wrappers verwijderd; `renderPlan` wordt één keer uitgebreid voor de workout-layout.
- Eén controller beheert setinvoer, draft-opslag, expliciet bewaren en herstel na herladen.
- Warm-up/cool-down en oefeningdetails blijven via de workoutmodule beschikbaar.
- Service-worker-cache verhoogd naar 86 en de nieuwe module staat in de precache.

## v0.78 — centrale opslaglaag
- Lokale opslag en JSON-back-up zijn ondergebracht in `gn-storage.js`.
- Eén normalisatie- en validatielaag voor laden, opslaan, exporteren en importeren.
- Bestaande opslagkey `gnGolfLab02` behouden; bestaande data blijft compatibel en wordt niet gewist.
- Import valideert eerst het volledige back-upbestand voordat de actieve appstatus wordt vervangen.
- Service-worker-cache verhoogd naar 87 en opslagmodule toegevoegd aan de precache.

## v0.80 — betrouwbare sessieopslag
- Starten hervat een onafgeronde sessie alleen als het programma en trainingsdoel overeenkomen.
- Afronden schrijft de volledige sessie in één opslagtransactie; bij opslagfout blijft de actieve sessie behouden en worden de invoervelden niet gewist.
- Herhalingstellingen, setlogs en sessiehistorie worden niet dubbel toegevoegd.

## v0.79 — gescheiden applicatiemodules
- Alle JavaScript is uit `index.html` gehaald en staat in featuregerichte bestanden.
- `gn-core.js` en `gn-storage.js` verzorgen de kern en opslag; `gn-programs.js`, `gn-assessments.js`, `gn-golf-import.js`, `gn-exercise-library-ui.js`, `gn-profile.js`, `gn-profile-optional.js`, `gn-dashboard.js` en `gn-planner.js` zijn gescheiden modules.
- `gn-workout.js` is de enige eigenaar van workout-layout, setinvoer, draft-opslag en sessieherstel.
- De uitvoeringsvolgorde blijft synchroon en expliciet in `index.html`.
- Service-worker-cache verhoogd naar 88 en alle modules staan in de precache.

Zelfstandige mobiele webapp/PWA, gehost als aparte Render Static Site.

## Testen
Open https://gn-golf-performance-lab.onrender.com op iPhone/iPad in Safari. Kies Deel → Zet op beginscherm om de webapp als icoon toe te voegen.

## v0.61
- Registratie per oefening opnieuw opgebouwd naar de voorbeeldindeling: Set / Reps / Weight / afvinken.
- Drie afzonderlijke invoerrijen per oefening; herhalingen staan standaard op de voorgeschreven ondergrens en gewicht wordt per set ingevuld.
- Inspanningskeuze is niet langer verplicht om een training op te slaan.
- Tijd- en houdingoefeningen behouden een passende tijdregistratie.

## v0.60
- Mobiele navigatie, typografie, kaarten, formulieren en tussenruimtes opnieuw op elkaar afgestemd.
- Actieve training heeft een vaste setkop met Set / Reps / Weight / afronden; tijd- en weerstandsvarianten hebben passende kolommen.
- De knop 'Training afronden' staat nu in de trainingsweergave en blijft bereikbaar.
- Ingevoerde setgegevens worden tijdens de training lokaal als concept opgeslagen en bij hervatten hersteld.
- Timer pauzeert wanneer de webapp naar de achtergrond gaat en hervat bij terugkeer.
- Versienummer en service-worker-cache bijgewerkt.

## v0.59
- Actieve training heeft nu een aparte donkere, compacte workoutweergave op mobiel.
- Per oefening zijn setregels met direct invoervelden voor herhalingen en gewicht zichtbaar, plus afvinken per set en inspanningsbeoordeling.
- Oefeningenuitleg en demonstratie blijven bereikbaar via de oefeningstitel; trainingstimer en afronden blijven zichtbaar.

## v0.58
- Programma-naam en trainingsdag worden pas gevraagd nadat je op 'Creëer mijn programma' drukt.
- De oefeningenselectie blijft vrij van naam- en dagvelden; na bevestiging wordt het programma opgeslagen.

## v0.57
- Persoonlijk profiel is volledig optioneel; programma's kunnen direct worden gegenereerd zonder leeftijd, gewicht of lengte.
- Nieuwe knop 'Persoonlijk programma' op de startpagina opent optioneel het profiel.
- Alle bestaande profielvelden blijven beschikbaar voor gebruikers die hun programma willen personaliseren.

## v0.56
- Mogelijkheid toegevoegd om een eerder opgeslagen profiel later aan te passen.
- Optioneel geslacht wordt bij het heropenen van het profiel hersteld.

## v0.55
- CSS-commentfout in de bestaande oefenweergave hersteld.
- Responsieve kaartopmaak toegevoegd aan de nieuwe openbare oefenbibliotheek.

## v0.54
- Vrij toegankelijke oefenbibliotheek: alle oefeningen bekijken, zoeken en filteren zonder profiel of persoonlijke gegevens.
- Oefendetails tonen uitvoering, golfrelevantie, apparatuur, niveau en algemene richtlijnen.
- Persoonlijke gegevens worden pas gevraagd wanneer de gebruiker een persoonlijk programma wil genereren.
- Golfdoelen kunnen worden verkend en gekozen zonder eerst een profiel op te slaan.
- Bestaande trainingsregistratie, oefenvervanging, voortgang, nulmeting en golfdata-import behouden.

## v0.53
- Bestaande workout- en trainingsfunctionaliteit behouden.

## v0.17
- Demonstratievideo’s uitgebreid naar meer oefeningen, direct ingesloten in de oefenkaart.
- Bij een aantal basisoefeningen krijgen beginners een indicatieve startbelasting uit een gepubliceerde beginnerstraining; dit blijft een kalibratie-startpunt, geen persoonlijk voorschrift.

## v0.16
- Trainingsprofiel heeft een aparte opslagknop en duidelijke opgeslagen/niet-opgeslagen status.
- Nieuwe volgorde: profiel opslaan → golfdoel kiezen → niveau/apparatuur/frequentie instellen → programma genereren.
- Geselecteerde oefenkaarten tonen waar een gecontroleerde demonstratievideo beschikbaar is direct in de kaart; overige oefeningen behouden een zoeklink totdat een demonstratie is gecontroleerd.
- Voorbeelden zijn ingesloten via de privacyvriendelijke YouTube-nocookie-player.

## v0.14
- Per oefening een progressieadvies op basis van de laatste opgeslagen sets en de beoordeling van gewicht en herhalingen.
- Bij te zwaar/moeilijk wordt een voorzichtige verlaging voorgesteld; bij te licht/makkelijk een kleine verhoging; bij passende belasting wordt eerst naar de bovenkant van de herhalingsrange opgebouwd.
- Bij het bereiken van de bovenkant van de herhalingsrange met passende inspanning wordt een kleine gewichtsverhoging voorgesteld.
- Het advies gebruikt de daadwerkelijk geregistreerde belasting; leeftijd, lengte en lichaamsgewicht worden niet gebruikt om een onveilig of ongefundeerd startgewicht te schatten.
- Adviesgewicht verschijnt als placeholder; de gebruiker registreert altijd het werkelijk gebruikte gewicht.

## v0.9
- Trainingsregistratie gecontroleerd en aangescherpt: alleen gebruikte sets met minimaal één herhaling worden opgeslagen.
- Ongeldige of half ingevulde sets blokkeren het opslaan met een duidelijke melding.
- Na opslaan worden invoervelden leeggemaakt om onbedoeld dubbel registreren te beperken; de trainingshistorie blijft bewaard.
- De oefenkaart blijft per oefening uitklapbaar voor instructies, setregistratie en progressieadvies.

## v0.8
- Eerste fysieke nulmeting toegevoegd: 30-seconden stoel-opstaan, eenbenige balans links/rechts en side plank links/rechts.
- Metingen worden lokaal met datum opgeslagen; herhaalmetingen tonen eenvoudige verschillen ten opzichte van de vorige registratie.
- Metingen zijn voortgangsregistratie, geen medische screening of diagnose; veiligheidsinstructies en grenzen zijn expliciet vermeld.

## v0.7
- Oefenhistorie gebruikt nu consequent de meest recente sessie; progressieadvies vergelijkt de laatste twee registraties.
- Oefenselectie valt niet meer ongemerkt terug op oefeningen die niet passen bij de gekozen apparatuur of het niveau.
- Bij een lege selectie krijgt de gebruiker een duidelijke melding in plaats van een verkeerd programma.
- Het cardio-/uithoudingsdoel verwijst niet langer naar een niet-bestaande oefening die als goblet squat werd getoond.

## v0.6
- Oefeningen hebben een duidelijke knop om details te openen en de oefening te starten.
- Instructie, toepassingsreden, progressieadvies en invoervelden verschijnen in de uitgeklapte oefenweergave.
- Herhalingen worden niet vooraf ingevuld; de gebruiker registreert de werkelijk behaalde herhalingen.

## v0.5
- GN-monogram zichtbaar toegevoegd aan de app-header; dezelfde asset wordt gebruikt als PWA-appicoon.
- Positionering aangescherpt rond duurzame spieropbouw, corekracht, blessurebewust trainen en zo lang mogelijk blijven golfen.

## v0.4
- Per oefening gewicht en herhalingen per set registreren.
- Trainingshistorie per oefening en voorzichtige progressiesuggesties.

## v0.3
- Uitgebreide gestructureerde oefenbibliotheek met 30 oefeningen.
- Per trainingsdoel een vaste basis van spierversterkende oefeningen en coretraining.
- Oefeningen individueel aan- of uitzetten voor een trainingssessie.
- Per set gewicht (kg) en werkelijk behaalde herhalingen registreren.
- Trainingshistorie per oefening; eerdere prestaties geven een voorzichtige progressiesuggestie voor de volgende sessie.
- Oefenmetadata: bewegingsfocus, apparatuur, instructie, toepassingsreden, sets, herhalingen, rust en niveau.
- Doelgerichte oefenselectie voor zes golfdoelstellingen.
- Korte trainingscheck; antwoorden worden niet opgeslagen.
- Conservatievere selectie wanneer gebruiker pijn of trainingsbeperkingen aangeeft.
- Offline cache uitgebreid met de oefenbibliotheek.
- Lokale trainingshistorie en golfmetingen; JSON export/import.

## Grenzen
Geen accounts, cloudsync, backend, automatische golfdata-import of Garmin R10/TrackMan-koppeling. De oefenbibliotheek en selectieregels zijn een ontwikkelbasis, geen gevalideerd medisch of individueel trainingsprotocol. Laat inhoud, belasting en progressie vóór commercieel gebruik beoordelen door een gekwalificeerde golf-fitnessdeskundige. De app stelt geen diagnose.

## Golfprestaties vóór en na training

- De voortgangspagina vergelijkt het gemiddelde van clubhead speed, ball speed en carry in de 30 dagen vóór de eerste afgeronde training met de 30 dagen na de laatste afgeronde training.
- Per variabele zijn minimaal drie gedateerde metingen per periode nodig voordat een resultaat wordt getoond.
- Als meerdere clubs in de meetgegevens voorkomen, moet eerst één club worden gekozen; verschillende clubs worden niet ongemerkt samengevoegd.
- Alleen herkende datums en de genormaliseerde velden `ch`, `ball` en `carry` worden meegenomen. Onbekende eenheden worden niet omgerekend of geraden.
- De vergelijking is beschrijvend en bewijst geen causaal trainingseffect. Voor een eerlijke vergelijking moeten club, meetopstelling en omstandigheden zoveel mogelijk gelijk blijven.
- Dit is een eerste analysefundering; latere versies kunnen trainingsblokken, clubfilters, spreiding en statistische betrouwbaarheid toevoegen.

## Garmin R10- en TrackMan-CSV-import — betrouwbaarheid

- CSV-inlezer ondersteunt UTF-8-BOM, komma-, puntkomma- en tabgescheiden bestanden, aanhalingstekens en kolomkoppen die niet op de eerste regel beginnen.
- Getallen met Nederlandse decimale komma en internationale decimale punt worden gelezen.
- Datums worden genormaliseerd; rijen zonder herkenbare datum blijven bewaard maar tellen niet mee in tijdsvergelijkingen.
- Snelheid en afstand worden alleen omgerekend als de eenheid expliciet in de kolomkop staat. Onbekende eenheden blijven als ruwe waarde bewaard en worden niet gegokt.
- Identieke regels uit dezelfde bron worden bij herhaalde import overgeslagen. Bij een opslagfout worden de bestaande metingen hersteld.
- Compatibiliteit met alle Garmin Golf- en TrackMan-exportvarianten is nog niet bewezen; daarvoor zijn echte voorbeeldbestanden uit de gebruikte accounts nodig.


## Handmatige golfmetingen en trainingscontext
- Handmatige golfmetingen zijn een volwaardige invoermethode; Garmin- of TrackMan-bestanden zijn niet nodig.
- Per meetmoment kunnen datum, club, clubhead speed, ball speed, carry, backspin, launch angle, club path en face angle worden vastgelegd.
- Handmatige meetmomenten kunnen worden teruggezien, bewerkt en verwijderd. Bestaande meetgegevens blijven onderdeel van de lokale opslag en JSON-back-up.
- Het geselecteerde trainingsdoel toont de relevante golfnulmeting in het gegenereerde programma: swingspeed → clubhead speed, afstand → carry, rotatie → club path en swingconsistentie → face angle.
- Voor doelen zonder directe launch-monitorvariabele wordt geen kunstmatige meetwaarde afgeleid. De gekozen trainingsdoelstelling blijft leidend; golfdata is een uitgangspunt voor vergelijking, geen bewijs van causaliteit.
- Nieuwe module: `gn-manual-metrics.js`; service-worker-cache: `gn-golf-lab-101`.
- GitHub Actions controleert bij push en pull request de JavaScript-syntaxis en of alle lokale scriptverwijzingen bestaan. Dit is een codecontrole, geen vervanging van praktijktests op iPhone/iPad.
