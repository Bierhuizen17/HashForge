# HashForge - Build. Mine. Expand.

Een kleine offline idle-game, gebaseerd op het originele Claude Artifact. Geen framework of installatie nodig.

## Starten in VS Code
1. Pak de ZIP uit.
2. Open de map `Hash-Dimensions` in VS Code via **File > Open Folder**.
3. Open `index.html` in je browser. Optioneel: gebruik de VS Code-extensie **Live Server**.

## Bestanden
- `index.html`: structuur en interface
- `css/style.css`: kleuren, layout en GPU-animaties
- `js/game.js`: economie, upgrades, achievements en opslag

## Wat is verbeterd?
- HTML, CSS en JavaScript gescheiden voor gemakkelijker bewerken met Copilot.
- Knop **Nu opslaan** toegevoegd.
- Sneltoetsen en lokale opslag duidelijker uitgelegd.
- De Bits-opbrengst is 1% van de ruwe GPU-productie; handmatige blokken volgen dezelfde lage schaal.
- GPU-prijzen stijgen per tien kaarten met ×100. Halvings vereisen 25 GPU's van de hoogste tier, en na de vierde halving stijgt die eis met 20 per halving.
- Overklokken geeft +2% snelheid en kost per upgrade ×2 meer, zodat het geen goedkope exponentiële versneller wordt.
- GPU-autobuyers kosten 100× zoveel en kopen maximaal één GPU totaal per 30 seconden. Ze pauzeren bij 9/10 GPU’s; koop de 10e handmatig om de ×2-mijlpaal te halen en automatisering te hervatten. Overklokken blijft handmatig.
- Offline productie simuleert de volledige GPU-keten op 50% efficiëntie, tot maximaal 3 uur.
- GPU-belasting en overklokken verhogen de gesimuleerde temperatuur; koeling verlaagt die en voorkomt productieverlies door throttling.
- De achtergrondanimatie bevat subtiel bewegende HashForge-logo’s; het spel respecteert de systeeminstelling voor beperkte beweging.
- Vanaf 1 biljoen Bits gebruikt de teller wetenschappelijke notatie. Halvings resetten ook autobuyers.
- Serverexpansie vereist zowel voldoende Bits in je saldo als dezelfde totale mijnopbrengst; de prijs stijgt per serverkern en elke kern geeft +25% op GPU-multipliers.
- Handmatige mining, tijdelijke boosts en serverexpansies toegevoegd.
- Elke serverexpansie geeft een Expert Mining-punt. In het Upgrades-tabblad kun je die besteden aan een serverrack (+2% Bits-opbrengst), koelinstallatie (-2 °C doeltemperatuur), miningfirmware (+1% Bits-opbrengst), miningpool (+2 procentpunt offline-efficiëntie, tot 100%) of efficiënte voeding (-2% overklokkosten, tot 50% korting).
- Extra tabbladen voor upgrades, statistieken, 39 achievements en save-export/import.
- Donkere interface opgefrist met een subtiele, bewegende Bits-achtergrond.
- Achtergrondanimatie respecteert de systeeminstelling voor beperkte beweging.
- Klikbeloningen, boosts en offline-opbrengsten zijn bijgesteld voor langere progressie.

## Kleine, haalbare vervolgstappen
1. Voeg een instelbaar getalformaat toe.
2. Voeg export/import van savegames toe.
3. Voeg een eenvoudige statistiekenkaart toe.

## Let op
Bits en bitcoins zijn uitsluitend virtuele spelpunten, geen echte mining of cryptocurrency. De voortgang staat in de lokale browseropslag onder `hashdim1`.
