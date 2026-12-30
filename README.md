<div align="center">

<h1>Hol deine CCU in die Zukunft.</h1>

<img src="docs/screenshot-hero.png" alt="Alle Geräte auf dem Tablet, dazu Wohnzimmer und Heizungsraum auf zwei Handys" width="900">

**MUI: die moderne WebUI für Homematic CCU3, OpenCCU und openccu-lite.**

Bedienen, einrichten, verknüpfen und programmieren, live und auf jedem Gerät: ein Add-on für CCU3 und OpenCCU,
das die alte WebUI im Alltag ersetzt, und auf openccu-lite die Oberfläche für die Geräte.

[![Build](https://github.com/firsttris/ccu-addon-mui/actions/workflows/build.yml/badge.svg)](https://github.com/firsttris/ccu-addon-mui/actions/workflows/build.yml)
[![Release](https://img.shields.io/github/v/release/firsttris/ccu-addon-mui?logo=github&label=Release&color=2563eb)](https://github.com/firsttris/ccu-addon-mui/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/firsttris/ccu-addon-mui/total?label=Downloads&color=2563eb)](https://github.com/firsttris/ccu-addon-mui/releases)
[![Lizenz: AGPL-3.0](https://img.shields.io/badge/Lizenz-AGPL--3.0-blue)](LICENSE)
[![Doku](https://img.shields.io/badge/Doku-firsttris.github.io%2Fccu--addon--mui-4f46e5?logo=astro&logoColor=white)](https://firsttris.github.io/ccu-addon-mui/)
[![CCU3 | OpenCCU | openccu-lite](https://img.shields.io/badge/Zentrale-CCU3%20%7C%20OpenCCU%20%7C%20openccu--lite-1d4ed8)](https://firsttris.github.io/ccu-addon-mui/installation.html)

[Warum?](#warum-mui) •
[Funktionen](#funktionen) •
[Schnellstart](#schnellstart) •
[FAQ](#faq) •
[Dokumentation](https://firsttris.github.io/ccu-addon-mui/) •
[Entwicklung](#entwicklung)

🖼️ **[Rundgang in Bildern](https://firsttris.github.io/ccu-addon-mui/)**: Dashboard, Kacheln, Diagramme und Programme, ohne Installation

🤖 **Ein Agent richtet es ein**: Gib Claude Code oder einem anderen Coding-Agenten dieses Repository und Zugang zu deiner Zentrale, siehe [Schnellstart](#schnellstart)

<sub>English: a modern, mobile-first web interface for the Homematic CCU3, OpenCCU and openccu-lite, replacing the stock WebUI. The app speaks German and English; this README and the [documentation](https://firsttris.github.io/ccu-addon-mui/) are in German.</sub>

</div>

> [!NOTE]
> Die Einrichten-Funktionen sind neu. Alle Abläufe sind End-to-End gegen eine Fake-CCU getestet, die
> die Schnittstellen der echten Zentrale nachbildet. Ein frisches Backup vor größeren Änderungen
> schadet trotzdem nie, und Rückmeldungen von echten Installationen sind sehr willkommen.

## Warum MUI?

**Für den Alltag musst du die alte WebUI nicht mehr öffnen.** 🏠 📱

Neue Oberfläche, gebaut fürs Handy. Neue Funktionen wie Push-Benachrichtigungen und Diagramme. Und alles, was
die CCU schon kann, bleibt. Alles in einer App, vom Lichtschalter bis zum Programm.

**Für wen?** Alle mit einer CCU3 von eQ-3, mit OpenCCU (früher RaspberryMatic) auf Raspberry Pi, x86, Proxmox
oder Docker, mit piVCCU oder mit [openccu-lite](https://git.openccu-lite.de/openccu-lite/openccu-lite); mit Homematic IP
(HmIP), Homematic (BidCos-RF) und Homematic IP Wired.

- **Alles an einem Ort**: Räume, Gewerke und Favoriten bedienen, und genauso Geräte anlernen, Einstellungen
  übertragen, Direktverknüpfungen anlegen, Programme schreiben, Backups ziehen, Firmware einspielen
- **Live statt Abfrage**: Jede Änderung eines Geräts kommt über WebSocket in Millisekunden auf jedem offenen
  Gerät an; die WebUI fragt jeden offenen Tab alle 3 Sekunden ab, siehe [MUI und die CCU3-WebUI](#mui-und-die-ccu3-webui)
- **Für Hand und Wand gemacht**: Kacheln, die zeigen, was los ist (Lampe leuchtet, Rollladen fährt, Fenster
  steht offen), mit Gesten statt Formularen, hell oder dunkel, als App installierbar
- **Nach dem Original gebaut, genauso sicher**: Jede Funktion folgt den Quellen der WebUI aus
  [OpenCCU](https://github.com/OpenCCU/OpenCCU-Base) und spricht nur die Schnittstellen der CCU; Anmeldung mit
  deren Benutzern und Rechten, Protokoll jeder Änderung

## Funktionen

Kurz je Bereich; die Details stehen auf der verlinkten Seite der [Dokumentation](https://firsttris.github.io/ccu-addon-mui/).

| Bereich | Was MUI kann |
|---|---|
| 🏠 [Bedienen](https://firsttris.github.io/ccu-addon-mui/bedienung.html#räume-gewerke-favoriten-und-alle-geräte) | Räume, Gewerke, Favoriten und *Alle Geräte* (mit Suche) mit Kennzahlen; eigene Kacheln für Thermostat, Licht, Rollladen, Schloss, Melder, Energie und mehr, jedes andere Gerät bekommt eine Kachel aus seiner Gerätebeschreibung |
| 🧩 [Kacheln anordnen](https://firsttris.github.io/ccu-addon-mui/bedienung.html#kacheln-anordnen) | Per Drag & Drop je Abschnitt und Favoritenliste, kleine Abschnitte nebeneinander, Abschnitte schmaler ziehen, eigene Namen für Kacheln und Tasten (nur in der App); gespeichert in der CCU, auf allen Geräten gleich |
| 🔔 [Benachrichtigungsregeln](https://firsttris.github.io/ccu-addon-mui/bedienung.html#benachrichtigungsregeln) | „Fenster seit 15 Minuten offen und kalt“, „Wasser erkannt“, „Tür nachts geöffnet“, ohne Programm und ohne E-Mail-Add-on; Alarme und Servicemeldungen als **Push** aufs Handy |
| 📈 [Diagramme](https://firsttris.github.io/ccu-addon-mui/bedienung.html#diagramme) | Jeder Datenpunkt und jede Systemvariable, ohne microSD-Karte; Zoom, Statistik, Kosten für Energiezähler, CSV-Export, als Kachel im Raum |
| 🩺 [Geräte-Gesundheit](https://firsttris.github.io/ccu-addon-mui/bedienung.html#geräte-gesundheit) | Batteriespannung mit Abschaltgrenze, Empfang in beide Richtungen, letzte Meldung und Erreichbarkeit aller Geräte auf einer Seite, die dringendsten oben |
| 🔥 [Heizen](https://firsttris.github.io/ccu-addon-mui/bedienung.html#heizen) | Thermostat mit Drehregler, Boost und Modi, Wochenprogramm als Zeitleiste mit Kopieren auf Werktage, [Heizgruppen](https://firsttris.github.io/ccu-addon-mui/einrichten.html#heizgruppen) anlegen und ändern |
| 🛠️ [Geräte einrichten](https://firsttris.github.io/ccu-addon-mui/einrichten.html#geräte) | Anlernen (HmIP mit KEY/SGTIN, BidCos per Seriennummer), Posteingang, Einstellungen mit passenden Bedienelementen und Übertragung mit Status, Gerätebilder, Funktionstest, Firmware, Gerätetausch |
| 🔗 [Direktverknüpfungen](https://firsttris.github.io/ccu-addon-mui/einrichten.html#direktverknüpfungen) | „Wer steuert wen“ mit Gerätebildern und Räumen, 722 Vorlagen der WebUI (z. B. *Treppenhauslicht*), Expertenmodus mit allen Parametern |
| ⚙️ [Programme](https://firsttris.github.io/ccu-addon-mui/einrichten.html#programme) | *Wenn / Sonst wenn / Sonst* mit allen Zeitsteuerungen und Astro-Zeiten, Systemvariablen, virtuelle Taster, Systemprotokoll, Skript testen mit Syntaxprüfung und Ausgabe |
| 🖥️ [Zentrale verwalten](https://firsttris.github.io/ccu-addon-mui/einrichten.html#system) | Benutzer und Rechte, Backup und Wiederherstellung, CCU-Firmware, Zusatzsoftware, Zeit, Netzwerk, Firewall, HTTPS, SSH, Sicherheitsschlüssel, LAN-Gateways, Protokollierung |
| 🔐 [Sicherheit](https://firsttris.github.io/ccu-addon-mui/sicherheit.html) | Angemeldete Geräte sehen und einzeln abmelden, Admin-Rechte nur mit frischem Passwort und mit einem Klick wieder beenden, Audit-Log jeder Änderung mit altem und neuem Wert |

Außerdem: Befehlspalette (`Strg`+`K`) für Seiten, Räume, Geräte, Programme und Systemvariablen,
auf Handy und Tablet per Wischen zum nächsten Raum, [hell und dunkel](https://firsttris.github.io/ccu-addon-mui/bedienung.html#darstellung),
Bildschirm anlassen per Schalter (WakeLock) fürs [Wandtablet](https://firsttris.github.io/ccu-addon-mui/installation.html#wandtablet),
installierbar als [App](https://firsttris.github.io/ccu-addon-mui/installation.html#als-app-installieren) (PWA),
[Updates](https://firsttris.github.io/ccu-addon-mui/installation.html#aktualisieren) aus der App ohne Neustart der CCU,
Deutsch und Englisch, und eine dokumentierte [WebSocket-API](https://firsttris.github.io/ccu-addon-mui/protokoll.html) mit 153 Nachrichtentypen.

## Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/screenshot-tablet.png" alt="Alle Geräte auf dem Tablet: Kennzahlen, Thermostate, Fußbodenheizung und Lichter als Kacheln"><br><sub><b>Alle Geräte</b>: Kennzahlen oben, darunter Kacheln, die zeigen, was los ist</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshot-geraet.png" alt="Geräteseite eines Wandthermostats mit Schiebereglern, Auswahlfeldern und Speichern-Leiste"><br><sub><b>Geräteeinstellungen</b>: passende Bedienelemente, Übertragung aufs Gerät</sub></td>
    <td width="50%"><img src="docs/screenshot-wochenprogramm.png" alt="Wochenprogramm eines Thermostats als Zeitleiste für jeden Tag"><br><sub><b>Wochenprogramm</b>: Zeitleiste, Kopieren auf Werktage</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshot-programm.png" alt="Programm-Editor mit Wenn-Bedingungen aus Zeit und Systemvariable"><br><sub><b>Programme</b>: Wenn, Sonst wenn, Sonst, wie in der WebUI</sub></td>
    <td width="50%"><img src="docs/screenshot-diagramme.png" alt="Diagramm mit Temperatur und Luftfeuchte über eine Woche"><br><sub><b>Diagramme</b>: jeder Datenpunkt, ohne microSD-Karte</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshot-handy-licht.png" alt="Licht, Farblicht und Fenster auf dem Handy" width="24%">
  <img src="docs/screenshot-handy-rollladen.png" alt="Rollläden auf dem Handy" width="24%">
  <img src="docs/screenshot-handy-tuer.png" alt="Türschloss mit Zieh-Geste auf dem Handy" width="24%">
  <img src="docs/screenshot-handy-sicherheit.png" alt="Melder, Sirene und Zutritt auf dem Handy" width="24%">
</p>

Mehr Bilder in [Bedienung](https://firsttris.github.io/ccu-addon-mui/bedienung.html) und [Einrichten](https://firsttris.github.io/ccu-addon-mui/einrichten.html).

## MUI und die Alternativen

MUI läuft auf der Zentrale selbst, ohne zusätzlichen Server, und kann neben dem Bedienen auch alles, was zum
Einrichten gehört. Die anderen Wege laufen gut daneben: MUI verändert nichts an der Zentrale.

| | Was es ist | Wo MUI anders ist |
|---|---|---|
| [CCU3-WebUI](#mui-und-die-ccu3-webui) | Die Oberfläche der Zentrale, von eQ-3 und in OpenCCU | Live statt Abfrage alle 3 Sekunden, fürs Handy gebaut, Diagramme und Push ohne Zusatzsoftware; 64 der 66 Funktionen, siehe unten |
| [Home Assistant](https://www.home-assistant.io/) mit [Homematic(IP) Local](https://github.com/SukramJ/homematicip_local) | Smart-Home-Plattform auf einem eigenen Server, bindet die CCU als Integration ein | Kein zusätzlicher Server; Anlernen, Direktverknüpfungen und Programme der CCU direkt in der App. Die Kacheln von MUI gibt es für Home Assistant als [Kachelwerk](https://github.com/firsttris/kachelwerk) |
| [ioBroker](https://www.iobroker.net/), [openHAB](https://www.openhab.org/), [FHEM](https://fhem.de/) | Smart-Home-Server mit Homematic-Anbindung und Visualisierung zum Selberbauen | Nichts zu bauen: Kacheln aus den Räumen, Gewerken und Favoriten der CCU, für jedes Gerät |
| Homematic IP App | Die App von eQ-3 für Homematic IP mit Access Point oder Home Control Unit | Für die CCU3, OpenCCU und openccu-lite, lokal ohne Cloud, mit Homematic (BidCos) und Homematic IP |

### MUI und die CCU3-WebUI

MUI kann 64 der 66 Funktionen der WebUI (97 %) und bedient alle 472 Gerätetypen, die die CCU an HmIP, HmIP Wired,
BidCos-RF und BidCos-Wired kennt. Die WebUI bleibt daneben erreichbar, MUI verändert nichts an der Zentrale.

| | CCU3-WebUI | MUI |
|---|---|---|
| Gerätewerte | Jeder offene Tab fragt alle **3 s** ein ReGa-Skript ab (`iseRefresher`) | **Push**: Die CCU meldet Änderungen per XML-RPC, der Server verteilt sie per WebSocket nur an die Geräte, die den Kanal anzeigen |
| Seitenwechsel | ReGa rendert jede Seite als HTML | Die App wechselt im Browser und lädt nur Daten |
| Beim Öffnen | 40 Dateien, 3,1 MB (Prototype, jQuery, Scriptaculous, jqPlot …) | 17 Dateien, 400 KB gzip-gepackt (1,3 MB entpackt), danach aus dem Cache des Service Workers |
| Server | Tcl-CGIs und ReGa | Ein statisches Go-Binary mit 10 MB, ohne Laufzeit und Abhängigkeiten, rund 15 MB RAM |
| Geräte | Bedienfelder je Kanal in der Geräteliste | 427 Gerätetypen (90 %) mit eigener Kachel für jede Funktion, 453 (96 %) für die Hauptfunktion, der Rest mit der [generischen Kachel](https://firsttris.github.io/ccu-addon-mui/geraete.html#generische-kachel) |
| Direktverknüpfungen | Vorlagen und Expertenmodus | Dieselben 722 Vorlagen für die 7 häufigsten Empfänger, alle anderen im Expertenmodus |
| Diagramme | nur mit microSD-Karte | Jeder Datenpunkt und jede Systemvariable, mit Kosten und CSV-Export |
| Was fehlt | | Die Kopplungen (Philips Hue, OSRAM Lightify) und der Schalter für die vereinfachte Verknüpfungskonfiguration ([Vergleich](https://firsttris.github.io/ccu-addon-mui/vergleich-ccu3.html)) |

Viele Add-ons bringen eine Node.js-Laufzeit mit, die allein 118 MB groß ist und als leerer HTTP-Server 46 MB RAM
braucht. MUI kommt mit allen CCU-Verbindungen auf 14 MB, mit 10 offenen Apps auf 16 MB (auf derselben Maschine
gemessen, gegen die Fake-CCU mit `fixtures/demo-ccu.json`). Gezählt wird gegen die Quellen der WebUI
(`rega/pages/index.htm`, `webui.js`) und ihren Gerätekatalog (`DEVDB.tcl`, 535 Typen); das klassische
BidCos-Wired (HMW-Geräte am RS485-Bus) ist angebunden, aber noch nicht an echter Wired-Hardware getestet.
Hintergründe in der [Architektur](https://firsttris.github.io/ccu-addon-mui/architektur.html#warum-es-schnell-ist)
und der [Geräteunterstützung](https://firsttris.github.io/ccu-addon-mui/geraete.html).

## Schnellstart

MUI ist ein Add-on: ein Archiv, das du in der WebUI hochlädst. Es läuft auf der Zentrale selbst, ohne
zusätzlichen Server.

1. Das passende Archiv von der [Releases-Seite](https://github.com/firsttris/ccu-addon-mui/releases/latest) laden (nicht entpacken):
   - **CCU3** und OpenCCU auf dem **Raspberry Pi** (oder einem anderen ARM-Board): `mui-<version>-arm-ccu3-raspi.tar.gz`
   - OpenCCU auf **x86** (VM/OVA für Proxmox, VMware, VirtualBox, Synology; Docker, LXC; Mini-PC wie Intel NUC): `mui-<version>-x86_64-pc.tar.gz`
2. In der WebUI unter *Einstellungen → Systemsteuerung → Zusatzsoftware* hochladen und installieren. OpenCCU
   startet das Add-on sofort, die CCU3 mit eQ-3-Firmware startet dafür neu.
3. **http://&lt;IP-der-CCU&gt;/addons/mui** öffnen und mit einem Benutzer der CCU anmelden.

**Von einem Agenten:** Gib Claude Code oder einem anderen Coding-Agenten dieses Repository und Zugang zu deiner
Zentrale (die WebUI im Browser, etwa mit Claude in Chrome, oder SSH) und sag: „Installiere MUI auf meiner CCU, nach
der [Installationsanleitung](https://firsttris.github.io/ccu-addon-mui/installation.html).“

Auf **[openccu-lite](https://git.openccu-lite.de/openccu-lite/openccu-lite)** gibt es ein eigenes Paket
(`mui-<version>-aarch64-lite.tar.gz` für den Raspberry Pi, `mui-<version>-x86_64-lite.tar.gz` als VM). Dort
erscheint MUI im Menü von openccu-lite, siehe [Installation auf openccu-lite](https://firsttris.github.io/ccu-addon-mui/installation.html#openccu-lite).

Danach legst du MUI als App auf den Startbildschirm. Updates installiert die App selbst, ohne Neustart der CCU
(*Einrichten → System → Auf Update prüfen*); auf openccu-lite kommen sie über dessen Zusatzsoftware. HTTPS steht in
[HTTPS](https://firsttris.github.io/ccu-addon-mui/installation.html#https), Push aufs Handy in
[Push-Benachrichtigungen](https://firsttris.github.io/ccu-addon-mui/installation.html#push-benachrichtigungen),
Optionen wie `AUTH_MODE` in [Optionen](https://firsttris.github.io/ccu-addon-mui/installation.html#optionen-muiconf),
die Deinstallation in [Deinstallieren](https://firsttris.github.io/ccu-addon-mui/installation.html#deinstallieren).

> [!IMPORTANT]
> Zieh vor größeren Änderungen (Geräte anlernen oder tauschen, Firmware, Wiederherstellen) ein Backup der
> Zentrale: in MUI unter *Einrichten → System* oder in der WebUI.

## FAQ

<details>
<summary><b>Was kostet MUI?</b></summary>

Nichts: MUI ist Open Source unter der AGPL-3.0. Wer eine veränderte Version weitergibt oder für andere betreibt,
muss ihren Quellcode anbieten; eine kommerzielle Lizenz ohne diese Pflicht gibt es über [teufel-it.de](https://teufel-it.de).
</details>

<details>
<summary><b>Verändert MUI etwas an meiner Zentrale?</b></summary>

Nein. MUI spricht nur die Schnittstellen, die auch die WebUI nutzt (XML-RPC, ReGa, JSON-RPC der WebUI), und
schreibt nur in seine eigenen Dateien. Die WebUI bleibt erreichbar und zeigt dieselben
Geräte, Räume, Programme und Verknüpfungen. Eigene Namen für Kacheln und Tasten gelten nur in der App, die CCU
behält ihre. Wer MUI deinstalliert, hat die Zentrale wie vorher.
</details>

<details>
<summary><b>Ersetzt MUI die WebUI ganz?</b></summary>

Fast: 64 der 66 Funktionen sind da. Es fehlen die Kopplungen (Philips Hue, OSRAM Lightify) und der Schalter für
die vereinfachte Verknüpfungskonfiguration; MUI zeigt immer die Vorlagen und zusätzlich alle Parameter. Funktion
für Funktion im [Vergleich mit der CCU3-WebUI](https://firsttris.github.io/ccu-addon-mui/vergleich-ccu3.html).
</details>

<details>
<summary><b>Wird mein Gerät unterstützt?</b></summary>

Bedienen lässt sich jedes Gerät, das die CCU kennt: alle 472 Typen an HmIP, HmIP Wired, BidCos-RF und
BidCos-Wired. 453 davon haben eine eigene Kachel für die Hauptfunktion, der Rest bekommt eine aus seiner
Gerätebeschreibung. Welches Gerät welche Kachel bekommt, steht in der
[Geräteunterstützung](https://firsttris.github.io/ccu-addon-mui/geraete.html). Fehlt deinem Gerät eine eigene
Kachel, hilft ein Export der Gerätedaten, siehe [Mitwirken](#mitwirken).
</details>

<details>
<summary><b>Was geht auf openccu-lite?</b></summary>

Geräte anlernen, einstellen, verknüpfen und bedienen. Programme und Systemvariablen gibt es dort nicht, weil
openccu-lite keine ReGa hat. Die Anmeldung ist die von openccu-lite, und MUI erlaubt einem Konto nicht mehr als
das System selbst. Mehr in [Installation auf openccu-lite](https://firsttris.github.io/ccu-addon-mui/installation.html#openccu-lite).
</details>

<details>
<summary><b>Ist das sicher?</b></summary>

MUI kann alles, was die WebUI kann, bis hin zu Firewall und Werkseinstellungen. Deshalb:

- **Benutzer der CCU:** Anmeldung mit den CCU-Benutzern und deren Stufe (Administrator, Benutzer, Gast); das
  Passwort prüft die WebUI, gespeichert wird es nirgends, auch nicht im Browser.
- **Sperre:** Nach 5 falschen Passwörtern in einer Minute ist die Anmeldung für diesen Benutzer von diesem Gerät
  aus eine Minute gesperrt.
- **Admin-Rechte auf Zeit:** Einstellungen brauchen ein frisches Passwort und ein kurzlebiges Admin-Token, das
  sich mit einem Klick beenden lässt.
- **Nachvollziehbar:** Audit-Log jeder Änderung mit altem und neuem Wert, angemeldete Geräte einzeln abmelden.
- **Offen:** Jeder kann den Code lesen und Lücken melden.

Alles im Detail unter [Sicherheit](https://firsttris.github.io/ccu-addon-mui/sicherheit.html).
</details>

<details>
<summary><b>Hat MUI etwas mit Material UI zu tun?</b></summary>

Nein. MUI steht für *Moderne WebUI*; mit der React-Bibliothek Material UI hat das Projekt nichts zu tun.
</details>

## Dokumentation

Alles im Detail, mit Suche: **https://firsttris.github.io/ccu-addon-mui/**, mit einem
[Rundgang in Bildern](https://firsttris.github.io/ccu-addon-mui/) auf der Startseite. Zum Einstieg
[Installation](https://firsttris.github.io/ccu-addon-mui/installation.html), dann [Bedienung](https://firsttris.github.io/ccu-addon-mui/bedienung.html)
und [Einrichten](https://firsttris.github.io/ccu-addon-mui/einrichten.html); zum Stand die
[Geräteunterstützung](https://firsttris.github.io/ccu-addon-mui/geraete.html) und der
[Vergleich mit der CCU3-WebUI](https://firsttris.github.io/ccu-addon-mui/vergleich-ccu3.html); zum Hintergrund
[Architektur](https://firsttris.github.io/ccu-addon-mui/architektur.html), [Sicherheit](https://firsttris.github.io/ccu-addon-mui/sicherheit.html)
und die [WebSocket-API](https://firsttris.github.io/ccu-addon-mui/protokoll.html) mit allen 153 Nachrichtentypen.

## Entwicklung

[![Go](https://img.shields.io/badge/Go-statisches%20Binary-00add8?logo=go&logoColor=white)](https://go.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)](https://bun.sh)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev)
[![TanStack](https://img.shields.io/badge/TanStack-Router%20%7C%20Query-ff4154?logo=reactquery&logoColor=white)](https://tanstack.com)
[![Tailwind](https://img.shields.io/badge/Tailwind-shadcn%2Fui-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Go Tests](https://github.com/firsttris/ccu-addon-mui/actions/workflows/go-unit-tests.yml/badge.svg)](https://github.com/firsttris/ccu-addon-mui/actions/workflows/go-unit-tests.yml)
[![E2E](https://github.com/firsttris/ccu-addon-mui/actions/workflows/playwright-e2e.yml/badge.svg)](https://github.com/firsttris/ccu-addon-mui/actions/workflows/playwright-e2e.yml)

Voraussetzungen: Bun 1.4+ und Go 1.27+.

```bash
git clone https://github.com/firsttris/ccu-addon-mui.git && cd ccu-addon-mui
bun install
bun run dev:fake   # Fake-CCU + Go-Server + App auf http://localhost:4200, Anmeldung Admin / secret
```

Ohne echte Zentrale läuft alles gegen eine Fake-CCU mit Demo-Daten. Gegen die eigene CCU geht es mit
`bun run dev`; `bun run build` baut das installierbare Archiv.

Aufbau und Abläufe beschreibt die [Architektur](https://firsttris.github.io/ccu-addon-mui/architektur.html), alles
Weitere [Entwicklung](https://firsttris.github.io/ccu-addon-mui/entwicklung.html) und [Tests](https://firsttris.github.io/ccu-addon-mui/tests.html).

| Ordner | Inhalt |
|---|---|
| `src` | Die App: React 19, zur Laufzeit TanStack Redact, mit TanStack Router und Query, Tailwind und shadcn/ui |
| `go-server` | Der Server: WebSocket, XML-RPC, ReGa, JSON-RPC der WebUI; ein statisches Binary für die CCU und eins für openccu-lite |
| `go-server/pkg/fakeccu` · `fixtures` | Die Fake-CCU mit Demo-Daten, gegen die Entwicklung und Tests laufen |
| `protocol` | JSON-Schema als Vertrag zwischen App und Server, aus dem die TypeScript-Typen entstehen |
| `messages` | Texte der App auf Deutsch und Englisch (Paraglide) |
| `e2e` · `e2e-stack` · `e2e-update` | Playwright: App gegen einen Mock, App mit Go-Server gegen die Fake-CCU, Update aus der App |
| `addon_installer` | Was das Archiv auf der Zentrale einrichtet: Startskript, lighttpd, Update |
| `docs` | Die Dokumentation, auch als [Website](https://firsttris.github.io/ccu-addon-mui/) |
| `website` | Baut aus `docs` die Website (Astro Starlight) |

## Mitwirken

Fehler, Ideen und vor allem Rückmeldungen von echten Zentralen gern als
[Issue](https://github.com/firsttris/ccu-addon-mui/issues). Fehlt einem Gerät eine eigene Kachel, hilft ein
Export der Gerätedaten (`bun run export:ccu -- -anonymize`, siehe [Entwicklung](https://firsttris.github.io/ccu-addon-mui/entwicklung.html)).
Vor einem Pull Request bitte `bun run test`, `bun run typecheck` und `bun run test:go` laufen lassen.

---

<div align="center">

⭐ **Gefällt dir MUI?** Ein [Stern auf GitHub](https://github.com/firsttris/ccu-addon-mui) hilft anderen, es zu finden.

[Fehler melden](https://github.com/firsttris/ccu-addon-mui/issues/new) &nbsp;·&nbsp; [Idee vorschlagen](https://github.com/firsttris/ccu-addon-mui/issues/new)

<sub>Lizenz: <a href="LICENSE">AGPL-3.0</a>, aus der WebUI übernommene Profile und Texte: <a href="THIRD_PARTY_LICENSES.md">Apache-2.0</a> · © Tristan Teufel und Mitwirkende<br>
Wer eine veränderte Version weitergibt oder für andere betreibt, muss ihren Quellcode unter der AGPL anbieten; eine kommerzielle Lizenz ohne diese Pflichten gibt es über <a href="https://teufel-it.de">teufel-it.de</a>.<br>
Homematic und Homematic IP sind Marken der eQ-3 AG. Dieses Projekt steht in keiner Verbindung zu eQ-3 oder OpenCCU.</sub>

</div>
