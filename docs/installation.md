---
description: >-
  ccu-addon-mui auf CCU3, OpenCCU oder openccu-lite installieren und aktualisieren: Anmeldung, HTTPS, App, Push, Optionen und Hilfe.
---

# Installation

ccu-addon-mui ist ein Add-on („Zusatzsoftware“) für die Homematic-Zentrale. Es läuft auf der Zentrale
selbst: kein zusätzlicher Rechner, kein Docker, keine Cloud.

## Voraussetzungen

- **Zentrale**: CCU3 oder OpenCCU (früher RaspberryMatic). Für [openccu-lite](#openccu-lite) gibt es eigene Pakete.
- **Räume oder Gewerke**: Das Dashboard zeigt Kanäle danach. Zuordnen kannst du direkt im Add-on, siehe
  [Einrichten](einrichten.md).
- **Browser**: aktuelles Chrome, Edge, Firefox oder Safari, auf Desktop, Tablet oder Handy.

## Installieren

1. Von der [Releases-Seite](https://github.com/firsttris/ccu-addon-mui/releases/latest) das passende Archiv
   laden und **nicht entpacken**. Das falsche bricht mit „Error (2)“ ab.

   | Zentrale | Archiv |
   |---|---|
   | CCU3 und jeder Raspberry Pi (auch mit 64-bit-OpenCCU) | `mui-<version>-arm-ccu3-raspi.tar.gz` |
   | OpenCCU auf x86 (PC, OVA, Docker, LXC) | `mui-<version>-x86_64-pc.tar.gz` |

2. In der WebUI unter *Einstellungen → Systemsteuerung → Zusatzsoftware* die Datei auswählen und
   *Installieren* klicken. OpenCCU startet das Add-on sofort; die CCU3 mit eQ-3-Firmware startet neu, das
   dauert ein paar Minuten.

   <img src="ccu3-install.png" alt="Zusatzsoftware in der WebUI: Datei auswählen und installieren" width="700">

3. **http://&lt;IP-der-CCU&gt;/addons/mui** öffnen.

In der Liste der Zusatzsoftware steht das Add-on mit *Einstellen* (öffnet die App), *Neustart* und
*Deinstallieren*. Weitere Add-ons installierst du auch in MUI, unter *Einrichten → System → Zusatzsoftware*.

## openccu-lite

[openccu-lite](https://git.openccu-lite.de/openccu-lite/openccu-lite) ist ein Fork von OpenCCU ohne ReGaHSS
und ohne die alte WebUI. MUI ist dort die Oberfläche für die Geräte: bedienen, anlernen, einstellen, direkt
verknüpfen, Heizgruppen, Räume und Gewerke. openccu-lite ist noch in Entwicklung (Vorabversionen),
Rückmeldungen sind sehr willkommen.

- **Paket**: `mui-<version>-aarch64-lite.tar.gz` für den Raspberry Pi 3/4/5,
  `mui-<version>-x86_64-lite.tar.gz` für die VM (OVA). Installieren unter *Zusatzsoftware*, später auch aus
  dem Katalog. Die CCU-Pakete starten auf openccu-lite nicht und umgekehrt.
- **Öffnen**: im Menü von openccu-lite (mit dessen Hell/Dunkel und Sprache) oder direkt unter
  **http://&lt;IP&gt;/addons/mui/**.
- **Anmeldung**: die von openccu-lite. *configure* und *administer* sind in MUI Administratoren (ohne erneute
  Passworteingabe), *operate* Benutzer, *read* Gäste.
- **Fehlt dort**: Programme, Systemvariablen und Alarme, denn sie brauchen die ReGa. Automationen laufen in
  einem eigenen System (etwa Node-RED/RedMatic, Home Assistant, ioBroker), einfache Abläufe als
  Direktverknüpfung.
- **Verwaltet openccu-lite selbst**: Netzwerk, Firewall, Benutzer, Sicherung, Updates (auch die von MUI,
  über Zusatzsoftware bzw. Katalog) und Gerätefirmware. MUI verlinkt dorthin.
- **Daten**: Kachel-Layouts, Favoriten, Regeln, Diagramme und Push-Abos liegen in
  `/usr/local/etc/config/addons/mui/`, Namen, Räume und Gewerke in openccu-lite. Das Add-on schreibt nur in
  seine Verzeichnisse. Log: `journalctl -u addon-mui`.

## Aktualisieren

- **In der App** (Administratoren): *Einrichten → System → Auf Update prüfen*, dann *Update installieren*.
  Die CCU startet nicht neu, auch die CCU3 nicht. Der Download wird gegen seine SHA256-Prüfsumme geprüft. Erscheint eine
  neue Version, bietet die App das Update beim Öffnen auch selbst an.
- **In der WebUI**: Unter *Zusatzsoftware* zeigt die CCU, ob es eine neue Version gibt. Die neue `tar.gz`
  wie bei der Installation hochladen; die CCU3 mit eQ-3-Firmware startet dabei neu.

Einstellungen, Geräte, Diagramme und Push-Abos bleiben erhalten.

## Anmelden

Melde dich mit einem **Benutzer der CCU-WebUI** an, mit demselben Passwort. Das Add-on speichert das
Passwort nicht.

- **Einmal pro Gerät**: Die Anmeldung übersteht Neustarts und gilt ein Jahr ab der letzten Verbindung.
- **Rechte wie in der CCU**: Gäste sehen nur, Benutzer bedienen, Administratoren richten auch ein. Kanäle,
  die in der CCU nicht *bedienbar* sind, schalten nur Administratoren.
- **[Admin-Modus](einrichten.md#admin-modus)**: Administratoren haben nach der Anmeldung 8 Stunden lang
  Zugriff auf die Einstellungen, danach fragt die App beim Speichern erneut nach dem Passwort.
- **Abmelden**: im Menü. Ein verlorenes Tablet meldest du unter *Einrichten → Angemeldete Geräte* ab.

Mehr in [Sicherheit](sicherheit.md).

<img src="screenshot-login.png" alt="Anmeldung mit einem Benutzer der CCU" width="700">

## HTTPS

Ohne HTTPS (oder `localhost`) sperrt der Browser drei Funktionen:

| Funktion | ohne HTTPS |
|---|---|
| Als App installieren | nicht möglich, die App läuft nur im Browser-Tab |
| Push-Benachrichtigungen | nicht möglich |
| Bildschirm anlassen | nicht möglich |

Die CCU kann HTTPS selbst: **https://&lt;IP-der-CCU&gt;/addons/mui**. Beim Zertifikat ab Werk warnt der Browser
einmalig. Besser ist ein eigenes, das deine Geräte kennen.

- Zertifikat hochladen: *Einrichten → System → HTTPS-Zertifikat*
- HTTP auf HTTPS umleiten: *Einrichten → System → Sicherheit*

<details>
<summary>Nur zum Ausprobieren: Chrome ohne Zertifikat</summary>

1. `chrome://flags` öffnen.
2. *Insecure origins treated as secure* suchen.
3. Die Adresse der CCU eintragen, z. B. `http://192.168.178.111`.
4. Chrome neu starten.

</details>

## Als App installieren

Mit HTTPS legst du MUI wie eine App auf den Startbildschirm: ohne Browserleiste, mit eigenem Icon und
schnellem Start.

- **Android (Chrome)**: Menü (drei Punkte) → *App installieren* bzw. *Zum Startbildschirm hinzufügen*.
- **iOS / iPadOS (Safari)**: Teilen → *Zum Home-Bildschirm*.
- **Desktop (Chrome, Edge)**: Installieren-Symbol rechts in der Adressleiste.

Nach einem Update des Add-ons erscheint in offenen Apps unten *Neu laden*. Erst ein Tipp darauf übernimmt die
neue Version.

### Wandtablet

Für ein Tablet an der Wand, alles im Menü:

- **Startseite** auf *Favoriten* stellen und dort eine Liste nur für das Tablet anlegen.
- **Bildschirm anlassen** (unter *Darstellung*) hält den Bildschirm an, solange die App im Vordergrund ist. Als
  installierte App ist der Schalter anfangs an, im Browser-Tab aus. Er erscheint nur, wenn der Browser das
  kann (HTTPS oder localhost).
- **Effekte** auf *Dezent* oder *Aus*, wenn das Tablet schwach ist.
- **Übersicht oben** ausschalten, wenn der Platz den Kacheln gehören soll.
- Ein eigener CCU-Benutzer mit Stufe *Benutzer* verhindert, dass dort jemand etwas einrichtet.

## Push-Benachrichtigungen

Im Menü unter *Benachrichtigungen* schaltest du Push für *Alarme*, *Servicemeldungen* und *Regeln*
([Benachrichtigungsregeln](bedienung.md#benachrichtigungsregeln)) ein, getrennt pro Gerät. *Test senden*
prüft, ob alles klappt. Ein Konto bei einem Drittanbieter brauchst du nicht.

Voraussetzungen:

- [HTTPS](#https)
- Die CCU erreicht das Internet, denn die Nachricht läuft über den Push-Dienst des Browsers (Google, Apple,
  Mozilla).
- Unter iOS muss die App auf dem Home-Bildschirm installiert sein.

Kommt eine Nachricht nicht durch, versucht die CCU es bis zu 24 Stunden lang erneut. Ein Neustart des
Add-ons vergisst, was noch wartet.

## Optionen (`mui.conf`)

Nur für Sonderfälle. Der Server liest beim Start `/usr/local/etc/config/mui.conf` (openccu-lite:
`/usr/local/etc/config/addons/mui/mui.conf`), eine Zeile `NAME=Wert` pro Option. Die Datei überlebt Updates.

> [!WARNING]
> `AUTH_MODE=none` schaltet die Anmeldung ab. Dann ist **jeder im Netz Administrator**: bedienen, einrichten,
> Backups ziehen. Nur für Netze, in denen das gewollt ist.

| Option | Standard | Wirkung |
|---|---|---|
| `AUTH_MODE` | `ccu` | `none`: ohne Anmeldung (nicht auf openccu-lite). Was eine WebUI-Session braucht (Backup, Firewall …), fragt trotzdem das Passwort von `Admin` ab |
| `DEBUG` | `false` | `true` schreibt ausführliche Meldungen ins Log |
| `PUSH_SUBJECT` | GitHub-URL des Projekts | Kontaktadresse für den Push-Dienst, z. B. `mailto:du@example.com` |
| `DIAGRAMS_DIR` | `/usr/local/mui-diagrams` (openccu-lite: im Datenverzeichnis) | Wo die Diagrammwerte liegen, z. B. auf einem USB-Stick |
| `WS_PORT` | `8089` | Port für die App |
| `RPC_SERVER_PORT` | `9098` | Port für die Events der Funkdienste |

Die Ports änderst du nur, wenn ein anderes Programm sie belegt. Einen neuen `WS_PORT` übernimmt die
Weiterleitung von lighttpd erst bei der nächsten Installation oder dem nächsten Update. Bis dahin denselben
Port in `/usr/local/etc/config/lighttpd/mui.conf` eintragen und `/etc/init.d/S50lighttpd reload` ausführen.

Nach einer Änderung das Add-on neu starten: *Zusatzsoftware → Neustart* oder per SSH
`/usr/local/etc/config/rc.d/mui restart`. Variablen nur für die Entwicklung:
[Entwicklung](entwicklung.md#umgebungsvariablen).

## Dateien auf der CCU

Alles unter `/usr/local/etc/config` ist Teil jedes CCU-Backups.

| Pfad | Inhalt |
|---|---|
| `/usr/local/addons/mui/` | App, Server (`go-server/ccu-addon-mui-server`), `update-check.cgi` (Update-Prüfung), `status.cgi` (läuft der Server?) |
| `/usr/local/etc/config/addons/www/mui` | Link, über den die CCU `/addons/mui` ausliefert |
| `/usr/local/etc/config/rc.d/mui` | Startskript |
| `/usr/local/etc/config/lighttpd/mui.conf` | Weiterleitung von `/ws/mui`, `/addons/mui/ws` und `/addons/mui/assets/` an den Server (bei jeder Installation neu geschrieben) |
| `/usr/local/etc/config/mui.conf` | deine Optionen (optional) |
| `/usr/local/etc/config/mui-auth.key` | Schlüssel der Anmeldungen. Löschen meldet alle Geräte ab |
| `/usr/local/etc/config/mui-sessions.json` | angemeldete Geräte |
| `/usr/local/etc/config/mui-audit.log` | Protokoll aller Änderungen über das Add-on |
| `/usr/local/etc/config/mui-push.json` | Push-Schlüssel und Abos |
| `/usr/local/etc/config/mui-diagrams.json` | Diagramme |
| `/usr/local/etc/config/mui-rules.json` | Benachrichtigungsregeln |
| `/usr/local/etc/config/mui-tiles.json` | Kachel-Layouts, Kachelart und Kachelname je Kanal |
| `/usr/local/mui-diagrams/` | aufgezeichnete [Diagrammwerte](bedienung.md#diagramme); die Minutenwerte fehlen im Backup, damit es klein bleibt |
| `/var/log/mui-websocket-server.log` | Log des Servers (im RAM; ab 1 MB wandert es nach `.old`) |

## Deinstallieren

In der WebUI unter *Zusatzsoftware → Deinstallieren*. Für ein Update ist das nicht nötig.

> [!WARNING]
> Deinstallieren löscht alles aus [Dateien auf der CCU](#dateien-auf-der-ccu), auch `mui.conf`, Layouts,
> Regeln, Diagramme samt Werten, den Push-Schlüssel und noch nicht abgeholte Backups. Ein CCU-Backup von
> vorher enthält die Dateien noch (ohne die Minutenwerte).

## Häufige Probleme

### „MUI lässt sich nicht laden“

Der Server antwortet nicht. Auf der CCU zeigt die Seite darunter, was los ist:

- **Er läuft nicht:** mit der Zeile aus dem Log, mit der er abgebrochen ist.
- **Er startet gerade:** lade die Seite in einer Minute neu.

1. Add-on unter *Zusatzsoftware* neu starten und die Seite neu laden.
2. Startet er nicht, steht der Grund im Log: `/var/log/mui-websocket-server.log`, auf openccu-lite
   `journalctl -u addon-mui`.

Eine Neuinstallation hilft meist nicht, und Deinstallieren löscht deine Daten.

### `address already in use` im Log

Ein anderes Programm belegt den Port, und der Server beendet sich gleich wieder.

- Wer die Ports belegt, zeigt `netstat -tlnp | grep -E ':(8089|9098) '`. Ausweichen kannst du mit `WS_PORT`
  und `RPC_SERVER_PORT`, siehe [Optionen](#optionen-muiconf).
- Bis einschließlich Version 1.0.30 nutzte MUI 8088 und 9099, wie der Mediola NEO Server von OpenCCU. Ein
  Update behebt das.

### Roter Balken „Keine Verbindung zur CCU, verbinde neu …“

Die App verbindet sich alle 3 Sekunden neu. Bleibt der Balken, läuft der Server nicht: Add-on unter
*Zusatzsoftware* neu starten und das Log ansehen.

### Werte ändern sich nicht live

Nach einem Neustart der Funkdienste meldet sich der Server nach gut einer Minute von selbst wieder an.

### „Zu viele Fehlversuche“ bei der Anmeldung

Nach 5 falschen Passwörtern in einer Minute ist die Anmeldung für diesen Benutzer auf diesem Gerät eine Minute
gesperrt. Andere Geräte und Benutzer betrifft das nicht.

### Push lässt sich nicht einschalten

Die Seite ist nicht über [HTTPS](#https) geöffnet, oder der Browser blockiert Benachrichtigungen für sie.

### Ein Gerät fehlt auf dem Dashboard

Es hat weder Raum noch Gewerk, oder es ist in der CCU *unsichtbar*. Unter *Alle Geräte* steht es trotzdem.
