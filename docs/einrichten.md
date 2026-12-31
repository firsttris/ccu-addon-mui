---
description: >-
  Die Homematic-Zentrale in MUI einrichten: Geräte anlernen, Direktverknüpfungen, Räume, Heizgruppen, Benutzer, Backup und Firmware.
---

# Einrichten

Unter *Einrichten* erledigst du alles, wofür du in der WebUI *Einstellungen* und *Systemsteuerung*
gebraucht hast: Geräte anlernen, verknüpfen, Räume, Benutzer, Backup, Firmware und die Zentrale.

<img src="screenshot-geraeteliste.png" alt="Einrichten: Seitenmenü und Geräteliste mit Typ, Adresse, Schnittstelle, Firmware und Status" width="900">

## Admin-Modus

Einrichten dürfen nur **Administratoren** der CCU. Zum Ändern braucht es ein gültiges **Admin-Token**:

- Es gilt nach der Anmeldung 8 Stunden. Danach fragt die App beim nächsten Speichern einmal nach dem Passwort.
- Solange es gilt, zeigt die Kopfzeile *Admin-Modus* mit der Restzeit.
- Ein Klick darauf beendet die Admin-Rechte sofort, auch auf dem Server. Du bleibst angemeldet und kannst weiter bedienen.
- Manches (z. B. Backup, Firewall, Sicherheitsstufe) bietet die CCU nur in der WebUI an: Dann fragt die App
  einmal nach dem Passwort.

Ohne Admin-Rechte siehst du im Seitenmenü nur *Geräte* (ohne Ändern) und die Gruppe *Logik*: Systemvariablen, Programme,
virtuelle Taster, Systemprotokoll, Diagramme, Geräte-Gesundheit und Benachrichtigungsregeln.

Jede Änderung steht im [Audit-Log](sicherheit.md) mit Benutzer, Zeit, altem und neuem Wert.

## Geräte

*Geräte* listet alle Geräte mit Name, Typ, Adresse, Schnittstelle, Firmware und Status. Du kannst suchen,
sortieren und nur Geräte mit Problemen oder mit Firmware-Update zeigen. Die Liste bleibt beim Zurückgehen so,
wie sie war, und lässt sich als Lesezeichen speichern.

### Die Geräteseite

Ein Klick auf ein Gerät öffnet seine Seite mit den Reitern *Kanäle*, *Direktverknüpfungen*, *Programme*,
*Verlauf* und *Wartung*. Zeigst du auf einen Kanal, markiert das Gerätebild, wo er sitzt (z. B. welche Taste).

<img src="screenshot-geraet.png" alt="Geräteseite eines Wandthermostats" width="900">

#### Kanäle

Je eine Karte für das Gerät und jeden Kanal:

- **Karte *Gerät*:** Gerätename und geräteweite Einstellungen.
- **Kanalkarten:** Name, Räume und Gewerke (*+ Raum*, *+ Gewerk*, × entfernt), bei Schaltaktoren und
  Neigungssensoren die Kachel, die Optionen *sichtbar*, *bedienbar (nicht nur Admins)*, *protokolliert*,
  *gesichert (AES)* und die Einstellungen.
- **Selten gebrauchte Kanäle** (z. B. der 2. und 3. virtuelle Kanal eines HmIP-Aktors) stehen unter *Weitere Kanäle*.

Name, Räume, Gewerke, Kachel und Optionen werden sofort gespeichert.

> [!NOTE]
> **Neigungssensor an Garagentor oder Klappe:** Wähle als Kachel *Tor oder Klappe: waagerecht ist offen* oder
> *… waagerecht ist geschlossen*. Dann zeigt sie *Offen* und *Geschlossen*, bei Sensoren mit drei Lagen auch
> *Teilweise offen*. Dafür muss der Sensor auf Lage- oder Neigungsänderung eingestellt sein.

#### Einstellungen ändern

Einstellungen mit dem Hinweis *nach dem Übertragen* sammelt die Leiste unten:

1. Werte ändern. Sie sind nach Gruppen sortiert (*Bedienung & Anzeige*, *Heizen*, *Schalten & Fahren*,
   *Funk & System*, *Weitere Einstellungen*), Selten Gebrauchtes wie *Experten-Einstellungen* ist eingeklappt.
2. *Speichern und übertragen*: Vorher siehst du alt und neu.
3. Die Leiste zeigt den Stand: *wird gesendet*, *wartet auf das Gerät* (Batteriegeräte holen Einstellungen
   erst beim nächsten Aufwachen), *übertragen*.

Abweichungen vom Standard sind markiert und mit einem Klick zurückgesetzt. Bei Thermostaten und
HmIP-Aktoren gibt es auch das [Wochenprogramm](bedienung.md#heizen).

#### Weitere Reiter

- **Direktverknüpfungen**, **Programme** und **Systemvariablen**, die das Gerät verwenden.
- **Verlauf:** die protokollierten Werte als kleine Diagramme.
- **Wartung → Funktionstest:** prüft, ob das Gerät antwortet.
- **Wartung → Firmware:** installierte und verfügbare Version, Update starten. Neuere Firmware von eQ-3 lädt
  ein Klick auf die CCU.
    - HmIP: sobald die Firmware auf dem Gerät liegt. BidCos: in einem Schritt. Access Points (HAP, DRAP): im laufenden Betrieb.
    - Bei zu hohem Duty Cycle ist das Update gesperrt. Ist das Gerät nicht erreichbar, weck es mit der Systemtaste.

Oben auf der Seite: **Gerät löschen** (auf Wunsch mit Zurücksetzen auf Werkseinstellungen) und *In alter
WebUI öffnen*, falls doch einmal etwas fehlt.

## Geräte anlernen

<img src="screenshot-anlernen.png" alt="Geräte anlernen mit Anlernmodus und Posteingang" width="900">

1. Schnittstelle wählen (HmIP-RF oder BidCos-RF), **Anlernen starten**. Die CCU sucht 60 Sekunden.
2. Gerät in den Anlernmodus versetzen (siehe seine Anleitung).
3. Im **Posteingang** *Übernehmen*, dann benennen und Räumen zuordnen.

Mit Wired-Gateway gibt es auch *BidCos-Wired*: Dort suchst du mit *Wired-Geräte suchen*.

**Ersatz für ein defektes BidCos-Gerät?** *Gerät ersetzen* im Posteingang gibt dem neuen Gerät
Verknüpfungen, Programme und Einstellungen des alten.

Sonderfälle:

| Fall | Lösung |
|---|---|
| HmIP ohne Internetzugang | *Anlernen ohne Internetzugang* mit SGTIN und KEY vom Aufkleber |
| BidCos lässt sich nicht in den Anlernmodus versetzen | Anlernen per Seriennummer |
| Gerät hat einen anderen Sicherheitsschlüssel | Die App fragt nach dem Schlüssel des Geräts |

## Direktverknüpfungen

Sie schalten Geräte ohne die CCU, z. B. ein Taster einen Dimmer. *Direktverknüpfungen* zeigt alle als „wer
steuert wen“, mit Gerätebild, Kanal, Raum und dem Verhalten in Worten (die passende Vorlage, sonst *Eigene
Einstellungen*). Du kannst suchen und nach Raum filtern. Auf der Geräteseite steht getrennt, was das Gerät
steuert und wovon es gesteuert wird.

<img src="screenshot-verknuepfung.png" alt="Direktverknüpfung Taster zu Dimmer mit der Vorlage Dimmer ein/aus und heller/dunkler" width="900">

- **Anlegen:** Sender- und Empfängerkanal, Name, Vorlage. **Löschen** entfernt die Verknüpfung aus beiden Geräten.
- **Vorlagen:** die Profile der WebUI (HmIP und BidCos) mit Beschreibung und nur den nötigen Parametern,
  getrennt nach kurzem und langem Tastendruck.
- **Alle Parameter** (Experte): für jede Verknüpfung, auch ohne passende Vorlage.

## Räume und Gewerke

Anlegen, umbenennen, löschen und Kanäle zuordnen. Unter *Kanäle hinzufügen* kannst du mehrere Kanäle oder ganze
Geräte auf einmal anhaken. Die Suche findet Name, Gerät, Typ, Raum und Adresse, auch mit Tippfehlern oder
Abkürzungen („wzlicht“ für „Wohnzimmer Licht“). *Nur Kanäle ohne Raum* zeigt, was noch fehlt. Einzelne
Kanäle ordnest du auch auf der Geräteseite zu.

## Heizgruppen

Eine Heizgruppe (HmIP) fasst die Thermostate und Wandthermostate eines Raums zu einem virtuellen Gerät
zusammen. Du legst Gruppen an, änderst und löschst sie; passende Mitglieder schlägt die CCU vor.

<img src="screenshot-heizgruppen.png" alt="Heizgruppen mit Gruppengerät und Mitgliedern" width="900">

## Programme

<img src="screenshot-programm.png" alt="Programm-Editor mit Zeitsteuerung und Systemvariable als Bedingungen" width="900">

Der Editor folgt dem der WebUI:

- **Wenn …:** Bedingungen aus Geräten, Systemvariablen und Zeit, je mit *bei Änderung auslösen*, *bei
  Aktualisierung auslösen* oder *nur prüfen*. Innerhalb einer Gruppe gilt UND, zwischen Gruppen ODER.
- **Zeitsteuerung:** Zeitpunkt oder Zeitraum, tagsüber und nachts (Sonnenzeiten am Standort der CCU), einmalig,
  periodisch, täglich, werktags, wöchentlich, monatlich, jährlich, mit Gültigkeit von – bis.
- **Dann … / Sonst …:** Gerät schalten, Systemvariable setzen oder Skript ausführen, sofort oder verzögert,
  mit festem Wert oder dem einer Systemvariable. **Sonst, wenn …** ergänzt Zweige.
- **Skript testen:** Syntax prüfen und mit Ausgabe ausführen.
- *Als neues Programm speichern* kopiert ein Programm.

## Systemvariablen

Anlegen, bearbeiten (Typ, Beschreibung, Einheit, Bereich, Werte) und löschen, *sichtbar* und *bedienbar*
einstellen. Einem Kanal zugeordnet, steht die Variable auch auf dessen Geräteseite.

## Benutzer

Benutzer der CCU anlegen und löschen, Passwort und Stufe (Administrator, Benutzer, Gast) setzen.

- Dich selbst löschen oder deine Stufe oder deinen Namen ändern geht nicht.
- Änderst du Passwort, Stufe oder Name eines anderen, wird er auf allen Geräten abgemeldet.
- Das eigene Passwort ändert jeder im Menü.

**Automatisch anmelden** (Häkchen beim Benutzer): Wer die App öffnet, ist ohne Passwort angemeldet, z. B.
als Gast auf dem Wandtablet. Es ist dieselbe Einstellung wie in der WebUI, also nur für einen Benutzer möglich.
Nach dem Abmelden erscheint im selben Browser-Tab die Anmeldung.

> [!NOTE]
> Administratoren meldet das Add-on nie automatisch an, auch wenn in der WebUI einer eingestellt ist.

## Angemeldete Geräte

Alle angemeldeten Geräte mit Benutzer, Gerät (z. B. „iPad · Safari“) und letzter Nutzung. *Abmelden* sperrt
ein Gerät sofort, etwa ein verlorenes Tablet.

## LAN-Gateways

LAN-Gateways für BidCos (HM-CFG-LAN, HmLGW2, RS485-Gateway) anlegen, ändern, entfernen, mit
Verbindungsstatus und Sicherheitsschlüssel. Darunter legt die **Interface-Zuordnung** fest, welches Funkmodul
mit welchem BidCos-Gerät spricht, mit *Roaming*.

## System

*System* ist die Systemsteuerung auf einer Seite. Wo die CCU neu startet oder ihren Webserver neu lädt, fragt
die App vorher nach und verbindet sich danach selbst neu.

<img src="screenshot-system.png" alt="Systemseite: Versionen, Funkmodule mit Duty Cycle, Standort und Uhrzeit" width="900">

| Bereich | Inhalt |
|---|---|
| **Versionen** | Add-on (*Auf Update prüfen*, *Update installieren*, ohne Neustart der CCU), Firmware, ReGaHss, Hardware, Speicher, Temperatur, Netzwerkstatus und mehr; Funkmodule mit **Duty Cycle** |
| **CCU-Firmware** | neue Version suchen und einspielen, [siehe unten](#ccu-firmware-aktualisieren) |
| **Hilfe und Lizenzen** | Dokumentation und Lizenz des Add-ons, OpenCCU-Dokumentation, Hilfe von eQ-3 (Homematic, Homematic IP), Lizenzinformationen der CCU |
| **Standort und Uhrzeit** | Koordinaten für Astro-Zeiten, Zeitzone, Zeitserver, Uhr stellen; **Neustart**, **Herunterfahren**, **Neustart im abgesicherten Modus**; bei eQ-3-Firmware die **Version der Logikschicht** (Standard oder Kompatibilitätsmodus) |
| **Allgemeine Einstellungen** | Strom- und Gaspreise (für Diagramme), Info-LED, Beta-Firmware für Geräte, Meldungen „nicht erreichbar“ ausblenden, Speicherplatz der Diagramme |
| **Netzwerk** | Hostname, DHCP oder feste IP, DNS, Tailscale (OpenCCU); wirkt nach dem nächsten Neustart |
| **Sicherheit** | Sicherheitsschlüssel, SSH (mit Passwort), Authentifizierung der Script-API, Umleitung auf HTTPS, Sitzungs-Timeout der WebUI, **SNMP** (SNMPv3, öffnet den Dienst in der Firewall), **Sicherheitsstufe**, **Werkseinstellungen** (mit Schlüssel und Bestätigungswort) |
| **Firewall** | Richtlinie, Zugriff auf XML-RPC, Script-API und mediola, erlaubte Adressen und Ports |
| **HTTPS-Zertifikat** | eigenes hochladen (wird geprüft) oder zurück zum Standard |
| **Zusatzsoftware** | Add-ons mit Version und Updates: installieren, öffnen, neu starten, deinstallieren |
| **Geräte-Firmware** | Geräte mit bereitem Update (auch ohne Internet); neuere Firmware von eQ-3 direkt auf die CCU laden; Dateien auf der CCU ansehen, hochladen (CCU ohne Internet), entfernen |
| **Protokollierung** | Log-Level von HmIP, BidCos und ReGa, Syslog-Server, Logdateien herunterladen |
| **Backup** | `.sbk` erstellen und herunterladen; einspielen (hochladen, prüfen, ggf. Schlüssel, Neustart) |

> [!WARNING]
> Im abgesicherten Modus startet die Zusatzsoftware einmalig nicht, auch dieses Add-on nicht. Die alte
> WebUI bleibt erreichbar.

### CCU-Firmware aktualisieren

1. Nach neuer Version suchen (OpenCCU oder eQ-3).
2. Laden:
    - OpenCCU: *Herunterladen und installieren*. Die CCU lädt das Release selbst von GitHub, die Prüfsumme wird geprüft.
    - Oder die Datei selbst laden (bei OpenCCU vom neuesten GitHub-Release) und unter *Firmware einspielen* hochladen.
3. Auf Wunsch vorher ein Backup erstellen.
4. Lizenz bestätigen, installieren.

Der freie Speicher steht nur zur Info dabei; ob das Update passt, prüft die CCU beim Einspielen.
