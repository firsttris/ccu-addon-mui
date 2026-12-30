---
description: >-
  MUI im Alltag: Geräte schalten, Kacheln anordnen, Meldungen, Heizen, Diagramme, Programme und Systemvariablen auf Handy und Tablet.
---

# Bedienung

Geräte schalten, Meldungen bestätigen, heizen, Diagramme lesen, Programme ausführen. Anlernen und
Konfigurieren stehen in [Einrichten](einrichten.md).

<img src="screenshot-tablet.png" alt="Alle Geräte auf dem Tablet mit Übersicht, Thermostaten und Lichtern" width="900">

## Aufbau

**Kopfzeile**: Menü, Titel mit Datum und Uhrzeit, rechts:

- **Alarme**: rot, pulsiert, solange ein Alarm unbestätigt ist
- **Meldungen**: Servicemeldungen, z. B. leere Batterie oder nicht erreichbar
- **Verbindungspunkt**: grün heißt verbunden. Reißt die Verbindung ab, erscheint ein roter Balken, und die
  App verbindet sich selbst neu.

**Untere Leiste** (nur Handy): *Räume*, *Favoriten*, *Alle Geräte*, *Menü*. Ein zweiter Tipp auf *Räume*
zeigt alle Räume. Auf Tablet und Computer sitzt das Menü links in der Kopfzeile.

**Menü**:

| Bereich | Inhalt |
|---|---|
| Navigation | Räume, Gewerke |
| Ansichten | Favoriten, Alle Geräte, Systemvariablen, Programme, Virtuelle Taster, Systemprotokoll, Diagramme, Geräte-Gesundheit; für Administratoren System und Einrichten |
| Darstellung | [Design, Effekte, Sprache und mehr](#darstellung) |
| Konto | Benachrichtigungen ([Push](installation.md#push-benachrichtigungen)), Passwort ändern, Abmelden |

**Suche und Befehle**: die Lupe in der Kopfzeile oder `Strg`+`K` (Mac: `Cmd`+`K`).

- Findet Seiten, Räume, Gewerke, Favoritenlisten, Geräte, Programme, Systemvariablen und ein paar Aktionen
  (Dunkles Design, Anordnen, Abmelden).
- Wörter aus Name, Raum, Typ oder Adresse in beliebiger Reihenfolge; „wzlicht“ findet *Wohnzimmer Licht*.
- `↑` `↓` wählen, `Enter` öffnet, `Esc` schließt. Ein Programm wird dabei nie gestartet.
- Was du nicht darfst oder was in den Ansichten unsichtbar ist, fehlt auch hier.

**Startseite**: die zuletzt geöffnete Ansicht oder immer die Favoriten. Ohne Räume siehst du alle Geräte.

## Räume, Gewerke, Favoriten und Alle Geräte

Alle vier Ansichten sind gleich aufgebaut:

1. **Reiter** wechseln den Raum, das Gewerk oder die Liste. Auf Handy und Tablet geht das auch durch Wischen
   quer über die Seite.
2. **Übersicht**: mittlere Innentemperatur, eingeschaltete Lichter („5 von 6“), offene Fenster mit Namen.
3. **Abschnitte** nach Art, etwa Klima, Licht & Schalter, Rollläden oder Sicherheit.
4. **Diagramme**, die als Kachel an diesem Ort hängen.

*Alle Geräte* zeigt jeden Kanal, auch ohne Raum oder Gewerk, mit Suchfeld nach Name, Gerät, Typ, Raum und
Adresse.

**Favoriten** sind die Favoritenlisten deines CCU-Benutzers, dieselben wie in der WebUI. Sie enthalten Kanäle,
Systemvariablen und Programme. Anlegen mit *Neue Liste*, ändern mit *Bearbeiten*.

### Kacheln anordnen

*Anordnen* (Raster-Symbol in der Kopfzeile, auf dem Handy im Menü) startet den Bearbeitungsmodus. Geschaltet
wird dabei nichts.

- **Kachel verschieben**: am Griff über der Kachel ziehen. In Räumen und Gewerken bleibt sie in ihrem
  Bereich, in Favoritenlisten gibt es keine Bereiche.
- **Kachel breiter oder schmaler** (Räume, Gewerke): an ihrer rechten Kante ziehen.
- **Bereich verschieben**: mit den Pfeilen neben der Überschrift.
- **Bereich breiter oder schmaler**: am Griff rechts am gestrichelten Rahmen ziehen, oder ihn fokussieren und
  die Pfeiltasten links und rechts drücken.
- **Eigener Name**: Der Stift neben dem Griff benennt die Kachel nur in der App, etwa „Leselampe“ statt
  „SAD - Jugendzimmer:1“. *Name der CCU* (bei mehreren Kanälen *Namen der CCU*) nimmt ihn zurück.

*Fertig* speichert Layout und Namen auf der CCU, für alle Geräte. *Abbrechen* verwirft die Änderungen.
*Automatisch anordnen* stellt die ursprüngliche Anordnung her, die Namen bleiben.

<details>
<summary>Was ein eigener Name ändert</summary>

- CCU, WebUI, Alarme und Push nennen den Kanal weiter beim Namen der CCU.
- Auch ob eine Kachel als Lampe erscheint, richtet sich nach dem Namen der CCU.
- Unter *Einrichten → Geräte* steht er als *Name in der App*.
- Zeigt eine Kachel ein ganzes Gerät (Taster, Stromzähler …), gibt es ein Feld je Kanal.

</details>

<img src="screenshot-anordnen.png" alt="Favoritenliste im Modus Anordnen mit Thermostat, Lichtern und Rollladen" width="900">

## Die Kacheln

Die App schaltet sofort und nimmt die Änderung mit einem Hinweis zurück, wenn die CCU sie ablehnt. Auch ein
nicht erreichbares Gerät bekommt den Befehl, oft holt gerade der es zurück; die Kachel ist dann grau mit
„Nicht erreichbar“. Auch eine leere Batterie steht an der Kachel.

Welches Gerät welche Kachel bekommt, steht in der [Geräteunterstützung](geraete.md).

### Bedienen

| Kachel | Bedienung |
|---|---|
| **Thermostat** | Solltemperatur am Drehregler oder mit − und +; Auto, Manuell, Boost, Aus, Urlaub; BidCos auch Komfort und Eco; der Kalender öffnet das Wochenprogramm. Zeigt Ist-Temperatur, Feuchte, Ventilöffnung, Fenster offen |
| **Licht, Schalter** | Antippen schaltet |
| **Dimmer** | am Balken ziehen, antippen für ein und aus |
| **Farblicht** | Helligkeit, Farbton, Farbvorgaben |
| **Rollladen, Jalousie** | Auf, Stopp, Ab; ins Fenster tippen setzt die Position; bei Jalousien auch die Lamellen |
| **Fensterantrieb** | Öffnen, Schließen, Stopp; Winmatic auch Verriegeln, dazu ihr Akku |
| **Türschloss** | Entsperren und Sperren durch **Gedrückthalten**, Öffnen durch **Schieben** |
| **Türschloss-Zusatzkanäle** | Türzustand kalibrieren, Auto-Relock, Benutzer freigeben oder sperren |
| **Garagentor** | Öffnen gedrückt halten, Zu, Lüften, Stopp |
| **Rauchmelder** | Rauchtest gedrückt halten |
| **Bewegung und Präsenz** | Erkennung ein und aus; zeigt Bewegung, letzte Bewegung, Helligkeit |
| **Zutritt** | Berechtigungen der Benutzer von Keypad oder Fingerabdruckleser |
| **Taster** | antippen für kurz, halten für lang |
| **Bewässerung, Wasserschutz** | Ventil öffnen und schließen, Bewässerung auch für 10, 30 oder 60 Minuten |
| **Pumpe, Direktausgang** (Fußbodenheizung) | schaltbar; Warnungen für Taupunkt, Feuchte, Notbetrieb; Frostschutz |
| **Displays** | HmIP-WRCD: 5 Zeilen (Text, Ausrichtung, Farben, 31 Symbole), Ton, Zurücksetzen, Vorschau; HM-RC-19: bis 5 Zeichen mit Einheit, Symbolen, Beleuchtung, Ton |
| **Servos** (HmIP-WSC) | Position links–neutral–rechts in 0,5-%-Schritten, Fahrzeit 0–50 s |
| **Status-LEDs, Hintergrundbeleuchtung** | Helligkeit, Farbe, Blinken, Blitzen, Pulsieren |
| **Alle anderen** | Schalter, Auswahlfelder, Zahlen, Aktionen aus der Gerätebeschreibung |

### Anzeigen

Diese Kacheln zeigen vor allem Werte:

- **Heizung und Klima**: Fußbodenheizung (Ventilöffnung, Soll und Ist), Temperatur, Feuchte, Taupunkt, Wind,
  Regen, Helligkeit, Sonnenscheindauer
- **Luft und Boden**: CO₂ (Bewertung nach Umweltbundesamt), Feinstaub (Europäischer Luftqualitätsindex),
  Bodenfeuchte
- **Melder**: Fenster und Fenstergriff (zu, gekippt, offen), Wasser, Sirene, Bewegung, Netzausfall,
  Erschütterung und Neigung (an Tor oder Klappe auf Wunsch *Offen*/*Geschlossen*, siehe
  [Einrichten](einrichten.md))
- **Zähler und Sensoren**: Energie (auch Gas und HM-ES-TX-WM), Wasser, Abstand (ELV-SH-DUSI, mit Höhe =
  Referenzhöhe − Distanz), Durchgang (HmIP-SPDR, Zähler je Richtung), Füllstand (HM-Sen-Wa-Od, in Prozent und
  Litern je nach Tankform)
- **Sonstiges**: Eingänge (je nach Betriebsart), Access Point / DRAP (Busspannung und Strom)

<p align="center">
  <img src="screenshot-handy-licht.png" alt="Licht, Farblicht, Fenster und Taster" width="24%">
  <img src="screenshot-handy-rollladen.png" alt="Rollläden" width="24%">
  <img src="screenshot-handy-tuer.png" alt="Türschloss mit Zieh-Geste" width="24%">
  <img src="screenshot-handy-sicherheit.png" alt="Melder, Sirene und Zutritt" width="24%">
</p>

## Meldungen und Alarme

- **Alarme** (z. B. Wasser erkannt) erscheinen als roter Balken und im Alarm-Knopf. *Bestätigen* quittiert sie
  in der CCU.
- **Servicemeldungen** (Batterie, nicht erreichbar, Konfiguration ausstehend, Sabotage …) stehen unter
  *Meldungen*, dort bestätigst du einzeln.
- **Push**: Beides kommt auf Wunsch aufs Handy, auch bei geschlossener App
  ([einrichten](installation.md#push-benachrichtigungen)).

## Benachrichtigungsregeln

Eine Regel schickt Push, sobald Geräte einen bestimmten Zustand haben, ganz ohne CCU-Programm:

- Fenster länger als 15 Minuten offen und draußen kälter als 10 °C
- Wasser erkannt
- Haustür nachts zwischen 22 und 6 Uhr geöffnet

Administratoren legen Regeln unter *Einrichten → Logik → Benachrichtigungsregeln* an (oder im Menü
*Benachrichtigungen* → *Regeln verwalten*), auch aus einer Vorlage.

| Teil | Bedeutung |
|---|---|
| **Bedingungen** | Kanal, Datenpunkt, Vergleich, Wert, wie im Programm-Editor; alle müssen gleichzeitig gelten |
| **Dauer** | so lange müssen sie mindestens gelten; 0 meldet sofort |
| **Zeitraum** (optional) | nur zwischen zwei Uhrzeiten, auch über Mitternacht |
| **Text** (optional) | sonst beschreibt die Nachricht die Bedingungen |

Eine Regel meldet einmal und erst wieder, nachdem die Bedingungen zwischendurch nicht erfüllt waren. Geprüft
wird bei jeder Änderung und alle 30 Sekunden. Jedes Gerät empfängt nur mit dem Schalter *Regeln* im Menü unter
*Benachrichtigungen*.

<img src="screenshot-regeln.png" alt="Benachrichtigungsregeln mit Bedingungen, Dauer und Zeitraum" width="900">

## Geräte-Gesundheit

*Geräte-Gesundheit* im Menü zeigt Batterie, Empfang und Erreichbarkeit aller Geräte. Oben stehen die Zahlen,
darunter zuerst die Geräte mit Hinweis, die dringendsten oben; *Alle* zeigt jedes Gerät. Administratoren
kommen per Klick zur Geräteseite.

| Spalte | Bedeutung |
|---|---|
| **Batterie** | Spannung; *Bald leer* heißt höchstens 10 % über der Schwelle „Batterie leer“ (HmIP). Ohne Spannungswert nur leer oder OK |
| **Empfang** | der schwächere Wert beider Richtungen: ab −70 dBm gut, ab −85 dBm mittel, darunter schlecht |
| **Zuletzt** | letzte Wartungsmeldung; manche Batteriegeräte melden sich nur alle paar Stunden |
| **Hinweise** | z. B. *War nicht erreichbar*, *Konfiguration ausstehend*, *Sabotage* |

<img src="screenshot-gesundheit.png" alt="Geräte-Gesundheit mit Zusammenfassung und Liste nach Dringlichkeit" width="900">

## Heizen

**Wochenprogramm** (Kalender auf der Thermostat-Kachel oder Geräteseite), je Tag eine Zeitleiste:

- Zeiten ziehen, Abschnitte teilen oder löschen, Temperatur mit − und +.
- Einen Tag auf Werktage, Wochenende oder alle Tage kopieren.
- Mehrere Profile liegen in Reitern; Administratoren wählen das aktive.
- Die App überträgt das Programm aufs Gerät und zeigt, wann es angekommen ist.

<img src="screenshot-wochenprogramm.png" alt="Wochenprogramm eines Thermostats mit Zeitleiste je Tag" width="900">

HmIP-Schalt-, Dimm- und Rollladenaktoren haben auch Wochenprogramme: auf der Geräteseite als Karten mit den
Schaltzeiten, gespeichert nach einer Bestätigung.

**Heizgruppen** fassen Thermostate eines Raums zusammen, siehe [Einrichten](einrichten.md#heizgruppen).

## Diagramme

*Diagramme* im Menü zeigt Verläufe über Tag, Woche, Monat oder Jahr. Du blätterst zurück und zoomst durch
Ziehen. Darunter stehen aktueller Wert, Durchschnitt, Minimum, Maximum und bei Energiezählern die Kosten zum
hinterlegten Strom- oder Gaspreis. *Als CSV exportieren* lädt die Werte herunter.

Steht da „letzter Wert vor 6 Std.“ (ab 15 Minuten ohne Wert), meldet der Datenpunkt nichts mehr, oder das
Diagramm hängt an einem anderen Kanal als die Kachel.

<img src="screenshot-diagramme.png" alt="Diagramm mit Temperatur und Luftfeuchte über eine Woche" width="900">

Das Add-on zeichnet selbst auf, ohne microSD-Karte, und kann deshalb anders als die WebUI **jeden** Datenpunkt
und jede Systemvariable darstellen:

- bis zu 12 Reihen als Linie, Fläche, Balken, Stufe oder Zustandsband (z. B. Fenster offen)
- Durchschnitt, Minimum, Maximum oder Verbrauch je Zeitraum (für Zählerstände)
- zwei Achsen, eigene Farben und Einheiten
- als Kachel in Räumen, Gewerken und Favoriten
- ältere Werte aus dem Systemprotokoll der CCU

Administratoren legen Diagramme an, ansehen dürfen alle. Minutenwerte bleiben 60 Tage, Stundenwerte
unbegrenzt. Den freien Platz zeigt *Einrichten → System → Allgemeine Einstellungen*.

## Systemprotokoll

*Systemprotokoll* im Menü (für alle) listet die Änderungen der in der CCU als *protokolliert* markierten
Kanäle, neueste zuerst, mit Suche. Die Geräteseite zeigt den Verlauf zusätzlich als kleine Diagramme. Lässt
sich das Protokoll nicht lesen, steht dort der Grund.

## Programme

*Programme* listet die Programme der CCU mit *aktiv*, *bedienbar* und *sichtbar*. *Ausführen* startet eines
sofort; ohne Admin-Rechte nur, wenn es *bedienbar* ist. Administratoren öffnen per Klick den
[Editor](einrichten.md#programme).

## Systemvariablen

*Systemvariablen* zeigt alle Variablen, änderbar direkt in der Liste: Logikwerte als Schalter, Werte-Listen
als Auswahl, Zahlen mit Einheit, Alarme mit Zustand. Administratoren legen neue an und bearbeiten
Beschreibung, Einheit, Bereich und Werte.

<img src="screenshot-systemvariablen.png" alt="Systemvariablen mit Schaltern, Zahlen, Auswahl und Alarm" width="900">

## Virtuelle Taster

*Virtuelle Taster* sind die Taster der CCU selbst (BidCos-RF und HmIP), mit denen du Programme auslöst: *Kurz*
und *Lang*. Gezeigt werden die benannten oder in Programmen verwendeten. Administratoren können sie
umbenennen.

## Darstellung

| Einstellung | Wirkung | Gilt |
|---|---|---|
| **Dunkles Design** | folgt dem System, bis du umstellst | je Gerät |
| **Effekte** | Leuchten und Animationen: *Aus*, *Dezent*, *Kräftig*; *Aus* schont schwache Tablets | je Gerät |
| **Übersicht oben** | Temperatur, Lichter und Fenster über den Kacheln | je Gerät |
| **Bildschirm anlassen** | siehe [Wandtablet](installation.md#wandtablet) | je Gerät |
| **Startseite** | zuletzt geöffnet oder Favoriten | je Gerät |
| **Sprache** | *Automatisch* (Browser), Deutsch, Englisch | je CCU-Benutzer, auch in der WebUI; ohne Anmeldung je Gerät |
