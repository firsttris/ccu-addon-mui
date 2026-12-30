---
description: >-
  Jede Funktion der CCU3-WebUI und was MUI daraus macht: vorhanden, fehlt oder besser gelöst, dazu Geschwindigkeit und Neues.
---

# Vergleich mit der CCU3-WebUI

Jede Funktion aus Hauptmenü und Systemsteuerung der WebUI
([OpenCCU-Base](https://github.com/OpenCCU/OpenCCU-Base)) ist eine Zeile in den Tabellen unten.

## Ergebnis

| | |
|---|---|
| Funktionen der WebUI | **64 von 66 vorhanden (97 %)** |
| Fehlen | 2: die Kopplungen (Hue, Lightify) und der Schalter für die vereinfachte Verknüpfungskonfiguration |
| Gerätetypen | alle 472 an HmIP, HmIP Wired, BidCos-RF und BidCos-Wired bedienbar, 96 % mit eigener Kachel für die Hauptfunktion ([Geräteunterstützung](geraete.md)) |

Legende: ✅ vorhanden · ➕ vorhanden und deutlich mehr als in der WebUI · ❌ fehlt

## Status und Bedienung

| Funktion der WebUI | | Im Add-on |
|---|:---:|---|
| Geräte | ✅ | *Alle Geräte* |
| Räume | ➕ | Dashboard mit Kacheln, per Drag & Drop angeordnet |
| Gewerke | ➕ | wie Räume |
| Favoriten | ➕ | gleiche Listen, mit Kacheln, in der App bearbeiten |
| Programme (ausführen) | ✅ | Liste mit *Ausführen* |
| Systemvariablen (setzen) | ✅ | Liste, direkt änderbar |
| Systemprotokoll | ✅ | mit Suche, auch auf der Geräteseite |
| Diagramme | ➕ | jeder Datenpunkt und jede Systemvariable, ohne microSD-Karte, Kosten, CSV, als Kachel |
| Servicemeldungen | ➕ | live, bestätigen, Push aufs Handy |
| Alarmmeldungen | ➕ | live als Balken, bestätigen, Push aufs Handy |

## Programme und Verknüpfungen

| Funktion der WebUI | | Im Add-on |
|---|:---:|---|
| Programm-Editor | ✅ | Wenn / Sonst wenn / Sonst, alle Bedingungen und Aktivitäten |
| Zeitmodul | ✅ | alle Muster, Astro-Zeiten, Gültigkeit |
| Skript testen | ✅ | Syntaxprüfung und Ausgabe |
| Systemvariablen verwalten | ✅ | anlegen, bearbeiten, Kanalzuordnung, sichtbar und bedienbar |
| Direktverknüpfungen mit Vorlagen | ✅ | Vorlagen der WebUI, sonst Expertenmodus |
| Virtuelle Taster | ✅ | auslösen, umbenennen |

## Geräte

| Funktion der WebUI | | Im Add-on |
|---|:---:|---|
| Neue Geräte anlernen | ✅ | HmIP auch mit KEY/SGTIN, BidCos per Seriennummer und mit fremdem Schlüssel |
| Posteingang | ✅ | übernehmen, Zähler im Menü |
| Geräteliste | ✅ | Suche, Sortierung, Filter für Probleme und Updates |
| Geräteeinstellungen | ➕ | passende Bedienelemente, Vorschau, Übertragungsstatus |
| Umbenennen, Räume und Gewerke | ✅ | auf der Geräteseite und unter *Räume & Gewerke* |
| Kanaloptionen (sichtbar, bedienbar, protokolliert, AES) | ✅ | |
| Gerät löschen | ✅ | mit und ohne Zurücksetzen |
| Gerät ersetzen | ✅ | BidCos |
| Funktionstest | ✅ | |
| Geräte-Firmware | ➕ | Update starten (HmIP, BidCos, Access Points), neue Firmware direkt von eQ-3 auf die CCU laden, Dateien verwalten |
| Wochenprogramme und Heizprofile | ➕ | Zeitleiste mit Kopieren, statt Tabelle mit Uhrzeitfeldern |
| Gruppen (Heizgruppen) | ✅ | anlegen, ändern, löschen |
| Wired-Gerätesuche (BidCos-Wired) | ✅ | Funde landen im Posteingang |

## Benutzer

| Funktion der WebUI | | Im Add-on |
|---|:---:|---|
| Benutzer anlegen, ändern, löschen | ✅ | |
| Berechtigungsstufen | ✅ | Gast, Benutzer, Administrator, wirksam auch im Add-on |
| Eigenes Passwort ändern | ✅ | im Menü |
| Favoriten je Benutzer | ✅ | |
| Automatisches Anmelden | ✅ | Häkchen beim Benutzer, [nie für Administratoren](einrichten.md#benutzer) |
| Vereinfachte Verknüpfungskonfiguration ein/aus | ❌ | das Add-on zeigt immer Vorlagen und zusätzlich alle Parameter |
| Sprache je Benutzer | ✅ | Automatisch, Deutsch oder Englisch im Menü, gilt auch in der alten WebUI |

## Systemsteuerung

| Funktion der WebUI | | Im Add-on |
|---|:---:|---|
| CCU-Firmware: Update suchen und einspielen | ➕ | OpenCCU lädt das Update selbst, mit Prüfsumme; der freie Speicher wird angezeigt |
| Neustart, Herunterfahren | ✅ | |
| Neustart im abgesicherten Modus | ✅ | Zusatzsoftware startet einmalig nicht, auch das Add-on nicht |
| Protokollierung (Log-Level, Syslog, Logdateien) | ✅ | |
| ReGa-Version wählen | ✅ | Standard oder Kompatibilitätsmodus; nur in der eQ-3-Firmware, OpenCCU hat die Auswahl entfernt |
| Backup erstellen | ✅ | |
| Backup einspielen | ✅ | |
| Sicherheitsschlüssel | ✅ | |
| SSH | ✅ | |
| Authentifizierung der Script-API | ✅ | |
| Umleitung auf HTTPS | ✅ | |
| Sitzungs-Timeout | ✅ | |
| Werkseinstellungen | ✅ | |
| Sicherheitsstufe | ✅ | |
| HTTPS-Zertifikat | ✅ | |
| SNMP | ✅ | SNMPv3-Benutzer mit Passwort (mindestens 8 Zeichen) oder aus; die Firewall zieht mit |
| Zeit und Position | ✅ | |
| Netzwerk | ✅ | inkl. Tailscale auf OpenCCU |
| Firewall | ✅ | |
| LAN-Gateways | ✅ | |
| Funk-Konfiguration (Interface-Zuordnung, Roaming) | ✅ | |
| Zusatzsoftware | ✅ | anzeigen, installieren, neu starten, deinstallieren, Updates |
| Allgemeine Einstellungen | ✅ | Energiepreise, Info-LED, Beta-Firmware, Meldungen ausblenden |
| Kopplungen (Philips Hue, OSRAM Lightify) | ❌ | |
| Hilfe, Lizenzen | ✅ | unter *System*: Versionen, Hardware, Status sowie Links zu Hilfe, OpenCCU-Doku und Lizenzen |

## Schnittstellen

| Schnittstelle | | |
|---|:---:|---|
| HomeMatic IP (Funk) | ✅ | |
| HomeMatic IP Wired | ✅ | über den DRAP |
| BidCos-RF | ✅ | inkl. LAN-Gateways |
| Virtuelle Geräte und Gruppen | ✅ | Heizgruppen |
| BidCos-Wired (RS485) | ✅ | mit Wired-Gateway; [noch nicht an echter Hardware getestet](geraete.md#zahlen) |

## Rechnung

| Bereich | vorhanden | gesamt |
|---|---:|---:|
| Status und Bedienung | 10 | 10 |
| Programme und Verknüpfungen | 6 | 6 |
| Geräte | 13 | 13 |
| Benutzer | 6 | 7 |
| Systemsteuerung | 24 | 25 |
| Schnittstellen | 5 | 5 |
| **Summe** | **64** | **66** |

Nicht mitgezählt: die Display-Einstellungen (nur CCU1/CCU2) und das versteckte Werkzeug *devconfig*.

## Was es nur im Add-on gibt

- **Live-Updates** über WebSocket statt Abfrage alle 3 Sekunden
- **Push-Benachrichtigungen** für Alarme und Servicemeldungen
- **Benachrichtigungsregeln** ohne Programm, z. B. „Fenster seit 15 Minuten offen und kalt“ oder „Wasser
  erkannt“ (in der WebUI: Programm mit Verzögerung und E-Mail-Add-on)
- **Als App installierbar** auf Handy, Tablet und Wand, hell und dunkel, mit WakeLock
- **Add-on-Update ohne Neustart der CCU** (die WebUI startet die CCU3 dafür neu)
- **Kacheln anordnen** per Drag & Drop, für alle Geräte gleich
- **Eigene Diagramme** für jeden Datenpunkt, ohne microSD-Karte
- **Geräte-Gesundheit:** Batterie, Empfang und Erreichbarkeit aller Geräte auf einer Seite, die
  dringendsten oben
- **Angemeldete Geräte** sehen und einzeln abmelden
- **Admin-Token:** Einstellungen nur mit frischem Passwort, auch wenn ein Gerät dauerhaft angemeldet ist
- **Audit-Log** jeder Änderung mit altem und neuem Wert
- **Übertragungsstatus** für Geräteeinstellungen
- **Statt Tabellen:** Wochenprogramm als Zeitleiste, Dauer als ein Feld, Prozent als Schieberegler

## Geschwindigkeit

| | CCU3-WebUI | Add-on |
|---|---|---|
| Gerätewerte | jeder offene Tab fragt alle 3 s ab | die CCU meldet Änderungen, nur an Geräte, die den Kanal zeigen |
| Seitenwechsel | jede Seite vom Server erzeugt | im Browser, nur die Daten werden geladen |
| Beim Öffnen | 40 Skripte und Stylesheets, 3,1 MB | 17 Dateien, 400 KB gepackt (1,3 MB entpackt), danach aus dem Cache |
| Server | Tcl-CGIs, ReGa | ein Go-Binary (rund 10 MB, ARMv7 und x86), rund 15 MB RAM, keine Laufzeit wie Node.js |

Systemvariablen und Alarme meldet die CCU nicht von selbst. Sie kommen deshalb bis zu 5 bzw. 15 Sekunden
verzögert an.
