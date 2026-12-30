---
description: >-
  Wie MUI aufgebaut ist: React-App und Go-Server auf der CCU, eine WebSocket-Verbindung dazwischen und die Schnittstellen der Zentrale.
---

# Architektur

Das Add-on besteht aus zwei Teilen, die beide auf der CCU laufen: einer **App** im Browser (React) und
einem **Server** in Go, der für die App mit der CCU spricht. Zwischen beiden liegt eine einzige
WebSocket-Verbindung mit einem typisierten Protokoll.

## Überblick

```mermaid
flowchart LR
  subgraph Geräte["Handy, Tablet, PC"]
    App["App (React, PWA)"]
  end
  subgraph CCU["CCU3 / OpenCCU"]
    L["lighttpd<br/>:80 / :443"]
    S["ccu-addon-mui-server<br/>Go, 127.0.0.1:8089"]
    R["ReGa<br/>rega.exe"]
    RF["rfd<br/>BidCos-RF :32001"]
    IP["crRFD / HMIPServer<br/>HmIP-RF :32010"]
    V["VirtualDevices<br/>:39292"]
    W["WebUI<br/>JSON-RPC, CGIs"]
  end
  App -- "HTTPS: App-Dateien<br/>/addons/mui" --> L
  App <-- "WebSocket /addons/mui/ws" --> L
  L <-- Proxy --> S
  S -- "HM-Script" --> R
  S -- "XML-RPC" --> RF
  S -- "XML-RPC" --> IP
  S -- "XML-RPC" --> V
  S -- "Session.login,<br/>Backup, Firewall …" --> W
  RF -- "Events an :9098" --> S
  IP -- "Events an :9098" --> S
```

- **lighttpd**, der Webserver der CCU, liefert die App aus (`/addons/mui/…`) und leitet den WebSocket
  (`/addons/mui/ws`, als Rückfall `/ws/mui`) an den Go-Server weiter: dieselbe Adresse, dasselbe Zertifikat und dieselbe Firewall wie bei der WebUI.
- Die Skripte und Styles (`/addons/mui/assets/`) liegen nur gzip-gepackt auf der CCU (5,1 MB → 0,6 MB). Weil
  lighttpd kein Kompressionsmodul hat, liefert sie der Go-Server aus.
- Der **Go-Server** ist nur über `127.0.0.1` erreichbar. Er spricht mit den Diensten der CCU und meldet sich
  bei den Funkdiensten für Events an.

## Auf der CCU

Die Archive `mui-<version>-arm-ccu3-raspi.tar.gz` und `mui-<version>-x86_64-pc.tar.gz` enthalten die gebaute
App, das Server-Binary für ihre Architektur und sechs Dateien, die die CCU für Add-ons erwartet:

| Datei | Aufgabe |
|---|---|
| `update_script` | Installation durch die WebUI: kopiert nach `/usr/local/addons/mui`, legt den Link `/usr/local/etc/config/addons/www/mui` an, installiert Startskript und lighttpd-Konfiguration |
| `rc.d/mui` | Startskript (start, stop, restart, info, uninstall); liest `mui.conf`, schreibt das Log, rotiert es ab 1 MB |
| `lighttpd.conf` | leitet `/ws/mui`, `/addons/mui/ws` und `/addons/mui/assets/` an den Server, unbekannte URLs unter `/addons/mui/` an `index.html`. Läuft der Server nicht, zeigt `index.html` „MUI lässt sich nicht laden“ |
| `lighttpd-conf.sh` | setzt beim Installieren den Port in `lighttpd.conf` ein: 8089 oder `WS_PORT` aus `mui.conf` |
| `update-check.cgi` | meldet der WebUI die neueste Version auf GitHub |
| `status.cgi` | sagt `index.html`, ob der Server läuft, sonst die Zeile, mit der er abbrach (ohne Anmeldung, siehe [Sicherheit](sicherheit.md#netzwerk)) |

Der Server ist ein **statisches Go-Binary** (`CGO_ENABLED=0`, `-ldflags="-s -w"`, rund 10 MB) für ARMv7 (CCU3
und Raspberry Pi) und amd64 (OpenCCU auf x86). Er braucht weder Laufzeit noch Bibliotheken der CCU und läuft
daher unabhängig von der Firmware-Version (auf ARM). Seine Dateien: [Installation](installation.md#dateien-auf-der-ccu).

## Der Go-Server

```
go-server/
  main*.go             Start: Konfiguration, Dienste verdrahten, Shutdown
  pkg/websocket        WebSocket-Server, Dispatcher, Rechte, Audit-Aufrufe, HTTP-Endpunkte
  pkg/rega             ReGa: HM-Script-Vorlagen (embed), Ausführen, Parsen, Validieren
  pkg/occulite, home   openccu-lite statt ReGa; gemeinsames Hausmodell
  pkg/ccurpc           XML-RPC-Client zu den Funkdiensten; Cache für Beschreibungen
  pkg/xmlrpc           XML-RPC-Server für die Events der CCU, Anmeldung und Überwachung
  pkg/subscriptions    welche Verbindung welche Kanäle sieht
  pkg/auth             Anmeldung über die WebUI, HMAC-Tokens, Sitzungen, Sperre
  pkg/audit            Protokoll jeder Änderung (JSON Lines)
  pkg/backup           alles über die WebUI: Backup, Restore, Firmware, Add-ons, Werkseinstellungen,
                       Admin-Aufrufe per JSON-RPC, Heizgruppen über den HMServer
  pkg/settings         Dateien in /etc/config: Netzwerk, Firewall, Zertifikat, LAN-Gateways, rega.conf …
  pkg/diagrams         eigene Diagramme: Definitionen, Aufzeichnung, Abfrage
  pkg/push             Web Push (RFC 8291/8292) nur mit der Standardbibliothek
  pkg/rules            Benachrichtigungsregeln ohne Programm (Push)
  pkg/devimages        Gerätebilder der WebUI (DEVDB.tcl) mit markiertem Kanal
  pkg/sysinfo          Systeminformationen wie help.cgi
  pkg/tiles            Kachel-Layouts, Kachelart und Kachelname je Kanal (mui-tiles.json)
  pkg/addons, selfupdate, logs, heatinggroups, config, logger, types, atomicfile, latin1
  pkg/fakeccu          eine nachgebaute CCU für Tests und Entwicklung
  cmd/fakeccu          startet die Fake-CCU mit einer Fixture
  cmd/ccu-export       liest eine echte CCU aus und schreibt eine Fixture
```

Abhängigkeiten: nur `gorilla/websocket`, `kolo/xmlrpc` und für ISO-8859-1 `go-charset` bzw. `x/text`.

**Startablauf** (`main.go`): Konfiguration aus Umgebungsvariablen, WebSocket-Server, Anmeldung
(`AUTH_MODE=ccu`, ohne Schlüssel startet er nicht), Dienste einhängen, Event-Server starten und bei den
Funkdiensten anmelden. Beim Beenden meldet er sich wieder ab.

## Zwei Plattformen

Aus demselben Code entstehen zwei Server: `go build` für CCU3 und OpenCCU, `go build -tags lite` für
[openccu-lite](https://git.openccu-lite.de/openccu-lite/openccu-lite), das keine ReGa und keine WebUI hat. Die
App ist dieselbe; der Server sagt ihr bei der Anmeldung, was es gibt.

| | CCU | openccu-lite |
|---|---|---|
| Hausmodell (Räume, Gewerke, Kanäle, Namen, Favoriten, Servicemeldungen), Interface `home.Source` | ReGa (`pkg/rega`) | occulites APIs (`pkg/occulite`) |
| Heizgruppen (`GroupService`) | HMServer | occulite |
| Anmeldung | CCU-Benutzer | Gate von openccu-lite |
| Events | Callback-Server | Event-Stream, holt Verpasstes nach; Startwerte aus dem Zustandsspeicher |
| Funkdienste | direkt | `lite-rpc`, mit der Sitzung des Nutzers, der etwas ändert |

Was nur eine CCU hat, verteilt `dispatch_ccu.go`. Dieser Code steht in Dateien mit `//go:build !lite` und baut nur ins
CCU-Paket.

## Schnittstellen der CCU

Das Add-on verwendet nur die Schnittstellen, die auch die WebUI benutzt, nach deren Quellen in OpenCCU.

### ReGa (HM-Script)

Die Logikschicht der CCU kennt Räume, Gewerke, Kanäle mit Namen, Systemvariablen, Programme, Favoriten,
Benutzer und das Systemprotokoll. Der Server schickt ihr HM-Script per `POST /rega.exe`:

- **55 Vorlagen** in `pkg/rega/scripts/*.tcl` (die Endung ist historisch), ins Binary eingebettet;
  Platzhalter wie `{{ADDRESS}}` werden ersetzt.
- Die Skripte geben **tabulatorgetrennte Zeilen** aus, das JSON baut Go. So ist nichts zu maskieren.
- **Abbruch erkennen**: Bei einem Laufzeitfehler bricht ReGa ab und antwortet trotzdem mit 200. Skripte, deren Ausgabe
  vollständig sein muss, laufen über `ExecuteComplete`, das ohne Endmarke einen Fehler meldet.
- **Keine Funktionen der WebUI-Seiten** (etwa `web.webGetValueFromList` in `functions.fn::WriteDPText`): Die
  Skripte lesen solche Werte selbst (`ValueList().StrValueByIndex(";", n)`).
- **Ablehnen statt maskieren**: HM-Script hat keine verlässlichen Escapes, siehe
  [Eingaben](sicherheit.md#eingaben).
- **Werte schreiben** läuft über `State()`, wie in der WebUI, auch an ein als nicht erreichbar gemeldetes
  Gerät (bei HmIP-Batteriegeräten ist `UNREACH` oft veraltet).
- **Eigene Daten** (Kachel-Layout, -art, -name) liegen **nicht** in ReGa, sondern in `mui-tiles.json` unter
  `/usr/local/etc/config`: ReGa schreibt nur alle paar Minuten auf den Flash (`rega.conf`:
  `CheckModifiedCycle`, `AutoSaveDOMOnExit=0`), ein Neustart verlor so das Layout. Die Datei landet im Backup.

### XML-RPC zu den Funkdiensten

| Dienst | Port auf der CCU (aus dem LAN) | wofür |
|---|---|---|
| BidCos-RF (rfd) | 32001 (2001) | Gerätebeschreibungen, Paramsets, Anlernen, Verknüpfungen, LAN-Gateways, Gerätetausch, Log-Level; Events |
| HmIP-RF (crRFD) | 32010 (2010) | dasselbe für HmIP und HmIP Wired, dazu Anlernen mit KEY/SGTIN und Firmware-Updates (`installFirmware`; BidCos: `updateFirmware`); Events |
| VirtualDevices | 39292 (9292) | Heizgruppen und virtuelle Geräte |
| BidCos-Wired (hs485d) | 32000 (2000) | wie BidCos-RF für HMW-Geräte am RS485-Bus, dazu die Gerätesuche; nur mit Wired-Gateway, dann trägt `hs485dLoader` es in `InterfacesList.xml` ein |

Die Ports 2001, 2010, 9292 und 8181 sind Weiterleitungen von lighttpd (`webui_remoteapi.conf`), je nach
Einstellung mit Authentifizierung. Der Server spricht die Dienste wie ReGa direkt an (Ports aus
`/etc/config/InterfacesList.xml`, ReGa auf 8183), unabhängig davon.

Beschreibungen von Geräten und Paramsets cacht er je Schnittstelle, Gerätetyp, Kanaltyp, Firmware und
Paramset, bis die CCU `updateDevice` oder `deleteDevices` meldet. Geschriebene Werte prüft er
[dagegen](sicherheit.md#eingaben) und wandelt JSON-Zahlen in den richtigen Typ.

### Events

Der Server ist selbst ein XML-RPC-Server auf Port 9098 (nicht 9099, der WebSocket nicht 8088: dort lauscht
der Mediola NEO Server von OpenCCU, #224) und meldet sich mit `init` bei rfd und crRFD an, mit Wired-Gateway
auch bei hs485d. Die CCU schickt jede Wertänderung als `event` (meist gebündelt in `system.multicall`).

- Nach einer Minute Stille schickt der Server `ping`. Bleibt das `PONG` 15 Sekunden aus (z. B. nach einem
  Neustart des Dienstes), meldet er sich neu an; schlägt das fehl, mit wachsendem Abstand (5 s bis 5 min).
- Was bis dahin passiert ist, kommt nicht als Event. Deshalb liest er danach die Werte der Regeln neu und
  schickt `resync`: einmal für alle Dienste und höchstens alle 5 Minuten (`resync.go`). Auf openccu-lite
  ebenso, wenn der Event-Stream abreißt.
- Jedes Event geht an die Diagramm-Aufzeichnung und an die Verbindungen, die den Kanal abonniert haben, in
  der Reihenfolge des Eintreffens.

### JSON-RPC und Seiten der WebUI

Für Funktionen, die die CCU nur in der WebUI anbietet, hält der Server eine WebUI-Sitzung des Benutzers:

- **Anmeldung prüfen**: `Session.login` und sofort `Session.logout` (die CCU erlaubt nur wenige Sitzungen).
- **Admin-Aufrufe** über `/api/homematic.cgi`: Sicherheitsstufe, SSH, Authentifizierung, HTTPS-Umleitung,
  Firewall, LAN-Gateways, Prüfung des Sicherheitsschlüssels, Neustart von lighttpd.
- **CGI-Seiten**, genau wie die WebUI sie aufruft: Backup (`cp_security.cgi?action=create_backup`),
  Restore, Werkseinstellungen, Sicherheitsschlüssel, CCU-Firmware (`cp_maintenance.cgi`), Add-ons
  (`cp_software.cgi`), Uploads über `fileupload.ccc`.
- **HMServer** für Heizgruppen (`/pages/jpages/group/*`) und Geräte-Firmware
  (`/pages/jpages/system/DeviceFirmware/addFirmware`, `deleteFirmware`), danach
  `refreshDeployedDeviceFirmwareList` bei BidCos-RF und HmIP-RF.
- **CCU-Firmware direkt**: `CCU.downloadFirmware` (OpenCCU lädt das Release von GitHub nach
  `/usr/local/tmp/firmwareUpdateFile`), SHA256 gegen die `.sha256` des Releases wie
  `checkFirmwareUpdate.sh`, dann `cp_maintenance.cgi?action=firmware_upload&directDownload=true`.
- **eQ-3-Updateserver** (`ccu3-update.homematic.com`): Liste der neuesten Geräte-Firmware
  (`/firmware/api/firmware/search/DEVICE`) und Download, wie `webui.js` (`homematic.com`).

### Dateien und Befehle

Was die WebUI über eigene Tcl-Skripte erledigt, macht der Server direkt und auf dieselbe Weise:

- Uhr und Zeitzone: `date`, `hwclock`, `updateTZ.sh`, `time.conf`, `ntpclient`
- Netzwerk (`netconfig`), Syslog (`/etc/config/syslog`, `monit restart syslogd`)
- Zertifikat (`server.pem`), Sitzungs-Timeout (`rega.conf`)
- Neustart, Herunterfahren und abgesicherter Modus, nach `SaveSystem` in ReGa (abgesichert zusätzlich
  `/etc/config/safemode` wie `safemode/enter.tcl`)
- Zusatzsoftware über deren rc.d-Skripte

## Die App

| | |
|---|---|
| Framework | React 19 als API, zur Laufzeit [TanStack Redact](https://github.com/TanStack/redact) statt React; TypeScript strict |
| Routing | TanStack Router, dateibasiert, mit Code-Splitting je Route |
| Daten | TanStack Query: jede Anfrage über den WebSocket ist eine Query oder Mutation |
| Oberfläche | Tailwind CSS 4, shadcn/ui-Komponenten auf Radix, Icons zur Build-Zeit einkompiliert |
| Tabellen, Raster | TanStack Table, react-grid-layout |
| Diagramme | eigene SVG-Zeichnung, ohne Chart-Bibliothek |
| Übersetzungen | Paraglide JS, Deutsch und Englisch, typisierte Funktionen (`m.KEY()`) |
| PWA | vite-plugin-pwa (Workbox), Push über einen eigenen Service-Worker-Teil |
| Build | Vite; das Plugin von Redact lenkt die Importe von `react` und `react-dom` um |

```
src/
  routes/       eine Datei je URL
  views/        Seiten: Dashboard, Räume, Favoriten, Diagramme, Programme, Einrichten
  controls/     Kacheln je Kanaltyp, registry.ts, generische Kachel und Einstellungen,
                Verknüpfungsvorlagen, Wochenprogramme
  components/   Kopfzeile, Meldungen, Dialoge, Gesten; ui/ mit den shadcn-Komponenten
  hooks/        useWebsocket (Verbindung, Anfragen, Events), channels (Events anwenden, sortieren)
  queries/      alle Queries und Mutationen
  contexts/     Theme, Effekte, Seitentitel, Hinweise
  types/        protocol.ts (aus dem Schema generiert), types.ts
```

### Datenfluss

```mermaid
flowchart TB
  WS["useWebsocket<br/>eine Verbindung, request() mit requestId"] --> Q["TanStack Query Cache"]
  E["Event der CCU"] --> WS
  WS -- "applyEvent: nur der betroffene Kanal<br/>bekommt ein neues Objekt" --> Q
  Q --> V["Views und Kacheln<br/>(React.memo)"]
  V -- "useSetDataPoint: optimistisch,<br/>Rücknahme bei Fehler" --> WS
```

- **Eine Verbindung**: `useWebsocket` meldet sich mit dem gespeicherten Token an und
  [verbindet sich selbst neu](protokoll.md#verbindung), beim Zurückkehren in die App sofort (`useHeartbeat`).
  `request()` löst das Promise auf, wenn die Antwort mit derselben `requestId` kommt. Vor der Anmeldung wird
  gepuffert, aber nie ein Schaltbefehl, damit ein Licht nicht Minuten später angeht.
- **Abos**: Jede Ansicht abonniert die Kanäle, die sie zeigt. Nach jedem Neuverbinden lädt die App alles neu.
- **Events** schreibt die App in die gecachten Kanallisten; nur die Kachel des geänderten Kanals rendert neu.
  Ein Wartungswert (`UNREACH`, `LOW_BAT`, `CONFIG_PENDING` …) lädt auch die Geräteprobleme neu (sonst alle 5
  Minuten).
- **Schalten** ist optimistisch. Lehnt die CCU ab, nimmt die App den Zustand zurück, wenn inzwischen kein
  Event einen neueren brachte.
- **Systemvariablen, Alarme, Servicemeldungen** führt ReGa ohne Events (XML-RPC kennt nur Datenpunkte). Der
  Server [liest sie einmal für alle Apps](protokoll.md#abos-und-events), Alarme und Servicemeldungen auch für den
  Push-Dienst: ReGa
  arbeitet Skripte nacheinander ab, und mehrere selbst fragende Tablets bremsten WebUI und Programme.

### Kacheln

`src/controls/registry.ts` ordnet Kanaltypen Kacheln und Abschnitten zu, eine Kachel je Kanal oder je Gerät
(Taster, Energiezähler, Zutritt). Alles andere rendert `GenericControl` aus der Paramset-Beschreibung.

Auch die Einstellungen (`SettingsView`) entstehen aus der Beschreibung: `settingKinds.ts` wählt Schalter,
Auswahl, Schieberegler, Dauer usw. und fasst Paare (`*_VALUE`/`*_UNIT`, `*_FACTOR`/`*_BASE`) zusammen, wie
die Easymodes der WebUI (`uiElements.tcl`, `options.tcl`).

- **Lange Seiten** bauen nur 40 Kacheln sofort, die übrigen erst in Bildschirmnähe oder wenn der Browser Zeit
  hat (`LazyTile`, `idleQueue.ts`). Ein `#tile-12` in der Adresse baut alle.
- **Endlose Effekte** (`fx-*` in `styles.css`) stehen außerhalb des Bildes still (`useOnScreen.ts`), sonst
  zeichnet der Browser 60-mal je Sekunde. Ein neuer braucht `animation-play-state: var(--fx-play, running)`,
  eine Animation per Skript `useOnScreen`.
- **Verknüpfungsvorlagen**: `scripts/import-link-profiles.mjs` erzeugt `linkProfiles.json` aus
  `www/config/easymodes/*` in OpenCCU-Base; die App lädt sie erst beim Öffnen einer Verknüpfung.

## Das Protokoll als Vertrag

`protocol/schema.json` beschreibt jede Anfrage, Antwort und jedes Event. Daraus entstehen die Typen der App,
und die Tests prüfen jede Nachricht des Servers dagegen: Ändert eine Seite das Protokoll ohne das Schema,
schlägt die CI fehl. Details: [WebSocket-Protokoll](protokoll.md#das-schema).

## Abläufe

### Öffnen, anmelden, live sehen

```mermaid
sequenceDiagram
  participant A as App
  participant S as Go-Server
  participant W as WebUI (JSON-RPC)
  participant R as ReGa
  participant F as rfd / crRFD
  A->>S: auth {token}
  S-->>A: auth_response {LOGIN_REQUIRED}
  A->>S: login {username, password}
  S->>W: Session.login, Session.logout
  S->>R: UserLevel()
  S-->>A: auth_response {token 365 d, adminToken 8 h}
  A->>S: getRooms, getChannels {roomId}
  S->>R: get_rooms, get_channels
  S-->>A: Räume, Kanäle mit Werten
  A->>S: subscribe {channels}
  F->>S: event(ADDR:1, STATE, true)
  S-->>A: {event: {channel, datapoint, value}}
```

### Schalten

1. Die Kachel zeigt den neuen Zustand und sendet `setDatapoint`.
2. Der Server prüft [Rechte](sicherheit.md#rechte), Wert und Bezeichner.
3. ReGa setzt den Wert und meldet den alten.
4. Audit-Eintrag und Antwort; bei einem Fehler (`FORBIDDEN`, `NOT_FOUND` …) nimmt die App die Änderung zurück.
5. Das Gerät bestätigt, die CCU schickt das Event, alle offenen Geräte sehen die Änderung.

### Geräteeinstellungen speichern

1. Die Geräteseite lädt Beschreibung und Werte des `MASTER`-Paramsets je Kanal.
2. *Speichern und übertragen* sendet `putParamset`. Der Server verlangt Administrator plus Admin-Token, prüft
   jeden Wert gegen die Beschreibung, liest die alten Werte fürs Audit-Log und schreibt per XML-RPC.
3. Die App beobachtet danach zwei Minuten lang `CONFIG_PENDING` am Wartungskanal: *wird gesendet*, *wartet
   auf das Gerät*, *übertragen*.

### Anlernen

`setInstallMode` startet den Anlernmodus (HmIP optional mit KEY/SGTIN als Whitelist). Die App fragt die
Restzeit jede Sekunde und den Posteingang alle 3 Sekunden ab. *Übernehmen* läuft über ReGa
(`accept_device`). Löschen geht per XML-RPC `deleteDevice`.

### Backup

1. `createBackup` mit Passwort: Der Server meldet sich bei der WebUI an und ruft
   `cp_security.cgi?action=create_backup` auf, wie der Knopf in der WebUI.
2. Die Datei landet im RAM der CCU (`/tmp`), die App bekommt eine einmalige URL `/ws/mui/backup/<id>`.
3. Der Browser lädt sie herunter; danach oder nach 5 Minuten wird sie gelöscht.

Wiederherstellen, CCU-Firmware und Add-ons laufen genauso über einmalige Upload-URLs und die Seiten der
WebUI.

## Entscheidungen

**Warum ein eigener Server und nicht direkt die WebUI-API?** Der Browser kann weder XML-RPC-Events
empfangen noch ReGa sicher ansprechen. Ein kleiner Server auf der CCU kann beides, prüft Rechte und Werte an
einer Stelle und verteilt Events an alle Geräte.

**Warum Go?** Das erste Add-on lief auf Node.js und brachte dafür eine Laufzeit von 71 MB mit, abhängig von
der GLIBC der Firmware. Go erzeugt ein einziges statisches Binary ohne Abhängigkeiten. Für das, was der Server tut (viele kleine Netzwerkaufrufe,
nebenläufige Verbindungen), ist Go wie gemacht.

**Warum WebSocket?** Eine Verbindung für Anfragen und Events, ohne Polling, mit wenig Overhead pro Nachricht.
Anfragen bekommen eine `requestId`, Events kommen ohne.

**Warum nach den OpenCCU-Quellen?** Die WebUI ist die Referenz dafür, wie die CCU richtig bedient wird:
welche Datenpunkte, welche Reihenfolge, welche Skripte. Jede Funktion des Add-ons ist dort nachgeschlagen,
und der Code nennt die Quelldatei (z. B. „wie in der WebUI `door_opener.fn`“). So verhält sich das Add-on wie
die WebUI, und Änderungen der CCU lassen sich nachvollziehen.

**Warum zwei Tokens?** Ein Wandtablet soll dauerhaft angemeldet bleiben, aber wer es in der Hand hat, soll
nicht die Firewall abschalten können, deshalb die [zwei Tokens](sicherheit.md#tokens).

**Warum eine Fake-CCU?** Fast jede Funktion ändert etwas an der Zentrale. Die Fake-CCU bildet ReGa, XML-RPC,
die WebUI und den HMServer nach, sodass alle Abläufe End-to-End getestet werden können, ohne eine echte
Zentrale anzufassen (siehe [Tests](tests.md)).

**Warum eigene Diagramme?** Die Diagramme der WebUI zeichnen nur feste Werttypen auf und brauchen eine
microSD-Karte. Der Server bekommt ohnehin jedes Event; er fasst sie zu Minuten- und Stundenwerten zusammen
und schreibt alle 5 Minuten auf den Speicher der CCU.

**Warum TanStack Redact statt React?** Die App lädt auf Handys und über das WLAN der CCU; jedes KB zählt
beim ersten Öffnen. [Redact](https://github.com/TanStack/redact) ist eine Laufzeit mit der API von
React 19: Der Code importiert weiter aus `react`, das Vite-Plugin (`vite.config.mts`) lenkt die Importe beim
Bauen um, auch in den Unit-Tests (`vitest.config.mts`). Das spart beim Start rund 43 KB gzip (190 → 146 KB
JavaScript, das die Seite sofort lädt). Redact rendert synchron, ohne Time-Slicing; die App nutzt weder
`useTransition` noch `useDeferredValue`. Eine Eigenheit: SVG-Attribute in camelCase setzt Redact nur bei
`clip…`, `fill…` und `stroke…` als `clip-path`, `fill-opacity` usw.; `textAnchor`, `stopColor`, `stopOpacity`,
`vectorEffect`, `paintOrder` und Ähnliche kämen unverändert im DOM an und wirkten nicht. Solche Werte stehen
deshalb im `style` (`style={{ textAnchor: 'end' }}`), was mit React wie mit Redact gilt. Zurück zu React geht
es, indem man `redact()` aus `vite.config.mts` nimmt.

## Warum es schnell ist

- **Push statt Polling**: Die WebUI ruft in jedem offenen Tab alle 3 Sekunden ein ReGa-Skript über alle
  angezeigten Kanäle auf. Hier meldet die CCU Änderungen selbst; ReGa wird für Gerätewerte nur beim Öffnen
  einer Ansicht gefragt.
- **Keine Seiten vom Server**: Die WebUI lässt ReGa jede Seite als HTML erzeugen, die App holt nur Daten.
- **Wenig zu laden, und nur einmal**: 17 Dateien mit 355 KB (gzip-gepackt, 1,1 MB entpackt) bis zum
  Dashboard statt 40 Dateien mit 3,1 MB, die die lighttpd der CCU ungepackt schickt. Danach kommt die App aus
  dem Cache des Service Workers; Verknüpfungsvorlagen und *Einrichten* lädt sie erst bei Bedarf.
- **Ein kleiner Server**: rund 15 MB RAM (14 MB mit allen CCU-Verbindungen, 16 MB mit 10 offenen Apps, gegen
  die Fake-CCU gemessen). Ein leerer HTTP-Server unter Node.js 22 braucht allein 46 MB, die Laufzeit 118 MB
  auf dem Speicher.
- **Caches und gezieltes Rendern**: Gerätebeschreibungen hält der Server, Daten die App (Zurück ist sofort
  da), und ein Event ändert genau ein Objekt im Cache.

## Codeumfang

Zeilenzahlen veralten mit jeder Änderung; `git ls-files '*.go' '*.ts' '*.tsx' | xargs wc -l` zählt sie.
