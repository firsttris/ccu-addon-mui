---
description: >-
  An ccu-addon-mui mitarbeiten: lokale Umgebung, Befehle, Aufbau des Repositorys, Protokoll, Übersetzungen, Konventionen und Release.
---

# Entwicklung

Du willst am Add-on mitbauen? Mit drei Befehlen läuft die App auf deinem Rechner, ganz ohne CCU
(dafür vorher die [Voraussetzungen](#voraussetzungen) installieren):

```bash
git clone https://github.com/firsttris/ccu-addon-mui.git && cd ccu-addon-mui
bun install
bun run dev:fake
```

## Voraussetzungen

- **Bun** 1.4 oder neuer, für Pakete, Skripte und Playwright (die Version der CI steht in `package.json`
  unter `packageManager`)
- **Go** 1.27 oder neuer, für Server, Fake-CCU und Stack-Tests
- für die E2E-Tests einmal `bun run test:e2e:install` (Chromium für Playwright)

## Drei Arten zu entwickeln

### Ohne CCU: gegen die Fake-CCU

`bun run dev:fake` startet Fake-CCU (mit `fixtures/demo-ccu.json`), Go-Server und Vite. Die App läuft auf
**http://localhost:4200**, Anmeldung mit `Admin` / `secret` oder `Gast` / `gast`. Hier kannst du alles
gefahrlos ausprobieren, sogar die Werkseinstellungen.

So lässt du ein Gerät einen Wert melden:

```bash
curl -X POST http://127.0.0.1:18080/fake/set \
  -d '{"interface":"HmIP-RF","address":"0008DA8A9F1234:1","datapoint":"STATE","value":true}'
```

<details>
<summary>Strg+C, Strg+Z, Farben und die Tastenkürzel von Vite</summary>

- Strg+C beendet alle drei, Strg+Z hält sie an, `fg` setzt sie fort. Endet eines, stoppt Bun die anderen.
- Die Kürzel von Vite (`h`, `o`, `r`, …) gibt es nur, wenn du `bun run start:fe` allein startest.
- Änderst du die Skripte: Jeder Schritt ist ein einziger Befehl mit `exec`, weil Bun SIGINT nur an diesen
  Prozess schickt. Gebaut wird in `prestart:*` mit `go build`; `go run` reicht SIGINT nicht weiter.
- Ebenso: Bun leitet die Ausgabe durch eine Pipe. `dev` und `dev:fake` setzen deshalb im Terminal `FORCE_COLOR=1`,
  damit die Farben bleiben.

</details>

### Gegen die eigene CCU

```bash
cp go-server/.env.example go-server/.env
# in go-server/.env: CCU_HOST, CCU_USER/CCU_PASS (falls die CCU Authentifizierung verlangt)
# und CALLBACK_HOST = IP dieses Rechners
bun run dev
```

> [!NOTE]
> Damit Events ankommen, muss die CCU deinen Rechner auf Port 9098 erreichen. Beendest du den Server mit
> Strg+C, meldet er sich bei der CCU wieder ab.

### Nur die App, gegen das installierte Add-on

Für reine Arbeit an der Oberfläche: `bun run start:fe:ccu3`. Vite leitet `/ws/mui` an die CCU weiter, deren
Adresse in `vite.config.mts` unter `proxyTargets.ccu3` steht.

## Befehle

| Befehl | Wirkung |
|---|---|
| `bun run dev:fake` | Fake-CCU + Server + App |
| `bun run dev` | Server + App gegen die CCU aus `go-server/.env` |
| `bun run start:fe:ccu3` | nur App, Proxy auf die CCU |
| `bun run build` | App bauen, Typen prüfen, Server bauen und die [Archive](#release) packen |
| `bun run generate:protocol` | `src/types/protocol.ts` aus `protocol/schema.json` erzeugen |
| `bun run export:ccu` | eine echte CCU [als Fixture speichern](#eine-kachel-für-ein-neues-gerät) (nur lesend) |
| `bun run typecheck` | TypeScript prüfen, auch in einem frischen Clone (erzeugt vorher Routen und Texte) |
| `bun run lint` | Formatierung und Lint-Regeln prüfen |
| `bun run lint:fix` | formatieren und behebbare Befunde beheben |
| `bun run docs:screenshots` | die Bilder in `docs/` neu aufnehmen |
| `bun run docs:tiles` | die bewegten Bilder der Kacheln (`docs/kacheln/`) neu aufnehmen, braucht `ffmpeg` |

Die Testbefehle stehen unter [Tests](tests.md#selbst-laufen-lassen).

## Aufbau des Repositorys

```
src/                 App (React, TypeScript); Aufbau in architektur.md
messages/            Texte der App, de.json und en.json
protocol/schema.json Vertrag zwischen App und Server
go-server/           Server, Fake-CCU, CCU-Export
fixtures/            Daten für Fake-CCU und Tests
e2e/, e2e-stack/     Playwright-Tests
addon_installer/     Dateien, die ins Add-on-Archiv kommen (Startskript, lighttpd, update_script)
scripts/             import-link-profiles.mjs (Verknüpfungsvorlagen aus OpenCCU-Base),
                     import-parameter-labels.mjs (Namen der Parameter aus OpenCCU-Base),
                     import-service-texts.mjs (Texte der Servicemeldungen aus OpenCCU-Base)
docs/                diese Dokumentation
website/             Website aus docs/ (Astro Starlight); lokal: bun install && bun run dev
```

## Konventionen

- **Nach den OpenCCU-Quellen bauen.** Bevor du etwas baust, das die CCU betrifft, schau nach, wie die WebUI
  es macht (Datenpunkte, Wertelisten, ReGa-Skripte, XML-RPC-Aufrufe):
  - [OpenCCU](https://github.com/OpenCCU/OpenCCU): die gepatchten Dateien der WebUI unter
    `buildroot-external/package/openccu-base/rootfs-patches/*/rootfs/www/`
  - [OpenCCU-Base](https://github.com/OpenCCU/OpenCCU-Base): die ganze WebUI (`www/webui/webui.js`,
    `www/config/easymodes/**`, `www/rega/esp/controls/*.fn`), flach geklont mit
    `git clone --depth 1 https://github.com/OpenCCU/OpenCCU-Base`
- **Die Quelle nennen**, wenn sie ein Detail entscheidet, im Kommentar oder in der Commit-Nachricht, etwa
  „wie in der WebUI `door_opener.fn`“.
- **[Biome](https://biomejs.dev)** setzt Formatierung und Lint-Regeln durch (`biome.jsonc`), die CI prüft
  auch Warnungen. Lass vor dem Commit `bun run lint:fix` laufen (die VS-Code-Erweiterung `biomejs.biome`
  formatiert beim Speichern). Irrt eine Regel, nimm die Stelle mit `// biome-ignore <regel>: <Grund>` aus,
  statt die Regel abzuschalten.
- **SVG-Präsentationsattribute** wie `textAnchor`, `stopColor` oder `vectorEffect` gehören in den `style`
  (`style={{ stopColor: color }}`): TanStack Redact setzt in camelCase nur `clip…`, `fill…` und `stroke…`
  richtig ([Architektur](architektur.md#entscheidungen)). Echte SVG-Attribute wie `viewBox` oder
  `stdDeviation` bleiben.
- **Texte** gibt es auf Deutsch (mit „du“) und Englisch, kurz und möglichst ohne Fachjargon.
- **Ein Feature, ein Pull Request.**
- **Keine Geheimnisse ins Repository**, also keine privaten Schlüssel und Passwörter. Testzertifikate
  erzeugen die Tests selbst.

## Eine neue Nachricht

1. **Schema** (`protocol/schema.json`):
   - unter `properties`: `"meinTyp": {"$ref": "#/definitions/MeinTypCall"}`
   - unter `definitions`: `MeinTypCall` mit `request` und `response`, dazu `MeinTypRequest` und
     `MeinTypResponse`
   - die Antwort auch in `ServerMessage`; alle Objekte mit `"additionalProperties": false`
2. **Typen erzeugen**: `bun run generate:protocol`.
3. **Server** (`go-server/pkg/websocket`): den Typ in `dispatch.go` im Dispatcher `dispatch` eintragen (nur
   CCU: `dispatch_ccu.go`), reine Lesezugriffe auch in `parallelReads`. Der Handler kommt in die Datei seiner
   Domäne, etwa `devices.go`, `links.go`, `pairing.go`, `logic.go` oder `favorites.go`.
4. **Fake-CCU** (`go-server/pkg/fakeccu`): Braucht die Aktion etwas Neues von der CCU (Skript,
   XML-RPC-Methode, CGI-Seite), bildest du es dort nach. ReGa-Vorlagen erkennt sie selbst, du ergänzt nur die
   Antwort in `scriptHandlers` (`scripthandlers.go`); XML-RPC-Methoden stehen in `rpcMethods`
   (`rpcmethods.go`).
5. **App**: in `src/queries/` eine Query oder Mutation mit `request('meinTyp', …)`; die Typen kommen aus dem
   Schema.
6. **Tests**: ein Go-Integrationstest in der passenden `go-server/stack_*_test.go`, mit
   `call(t, conn, message{…})` aus `stack_helpers_test.go` (prüft die Antwort gegen das Schema). Für eine
   sichtbare Funktion zusätzlich ein Stack-Test in `e2e-stack/stack.spec.ts`.

**Regeln für den Handler:**

- **Rechte**: `configure(...)` (`configure.go`, für Einstellungen) und `operate(...)` (fürs Bedienen, Gäste
  dürfen nicht) prüfen die Rechte, führen aus, schreiben ins Audit-Log und antworten. Prüfst du zwischen
  Recht und Aktion selbst (Datenpunkte, Favoriten, Layouts), nimm `canOperate`.
- **Hausmodell** (Räume, Gewerke, Kanäle, Namen, Favoriten, Servicemeldungen): immer über `s.home`
  (`home.Source` in `go-server/pkg/home`), nie direkt über die ReGa.
- **Nur CCU** (Programme, Systemvariablen …): `s.regaClient` nur in Dateien mit `//go:build !lite`. Gemeinsame
  Dateien rufen eine Funktion aus `rega_ccu.go`, deren Gegenstück in `rega_lite.go` steht.

## Eine Kachel für ein neues Gerät

1. Kanaltyp und Datenpunkte nachschlagen: in der Gerätebeschreibung in OpenCCU-Base
   (`opt/HMServer/HMIPServer.jar` → `de/eq3/cbcs/devicedescription/…` für HmIP, `firmware/rftypes/*.xml` für
   BidCos) und in der Bedienung der WebUI (`www/rega/esp/controls/*.fn`).
2. Die Kachel unter `src/controls/` bauen. Werte setzt `useSetDataPoint`, Bausteine liegen in
   `src/components/Tile.tsx` und `Gestures.tsx`.
3. Den Kanaltyp in `src/controls/registry.ts` eintragen, mit Abschnitt und `per: 'channel'` oder `'device'`.
4. Einen Kanal mit echten Datenpunkten in den Mock (`e2e/helpers/websocketMock.ts`) aufnehmen und in
   `e2e/frontend-mocked-websocket.spec.ts` testen. Sieht etwas neu aus, erneuere die
   [Screenshots](tests.md#screenshot-vergleich).

Echte Daten liefert ein Export deiner CCU:

```bash
bun run export:ccu -- -o ../fixtures/meine-ccu.json -anonymize
```

- Er liest nur: Räume, Gewerke, Kanäle mit Werten, Gerätebeschreibungen, Paramsets.
- `-anonymize` ersetzt die Namen von Räumen, Gewerken und Geräten, damit du die Datei teilen kannst.
- Passwörter lassen sich nicht exportieren, die Fixture bekommt `Admin` / `secret`.
- `go run ./cmd/fakeccu -fixture …` (in `go-server/`) startet deine CCU als Fake.

## Texte und Übersetzungen

Die Texte stehen in `messages/de.json` und `messages/en.json` mit denselben Schlüsseln
(`src/i18n/messages.test.ts` prüft das). Paraglide JS macht daraus typisierte Funktionen:

```tsx
import { m } from '../paraglide/messages';
<span>{m.WINDOWS_OPEN()}</span>
<span>{m.MOTION_MINUTES_AGO({ minutes: 3 })}</span>
```

- Geschweifte Klammern sind Platzhalter, also `{name}` nur für Variablen.
- Die Sprache richtet sich nach dem Browser, sonst ist es Englisch.

Vite übersetzt beim Start und bei jeder Änderung selbst. Von Hand:

```bash
bunx paraglide-js compile --project ./project.inlang --outdir ./src/paraglide \
  --emit-ts-declarations --strategy preferredLanguage baseLocale
```

## Verknüpfungsvorlagen aktualisieren

Die Profile der Direktverknüpfungen stammen aus den Easymodes der WebUI:

```bash
bun scripts/import-link-profiles.mjs /pfad/zu/OpenCCU-Base
```

Das Skript liest `www/config/easymodes/<Empfänger>/<Sender>.tcl` samt Übersetzungen und schreibt
`src/controls/links/linkProfiles.json`.

> [!WARNING]
> Die importierten Daten (Verknüpfungsprofile, Parameternamen, Texte der Servicemeldungen) stehen wie ihre
> Quelle unter der Apache-Lizenz 2.0, nicht unter der AGPL.
> [THIRD_PARTY_LICENSES.md](https://github.com/firsttris/ccu-addon-mui/blob/main/THIRD_PARTY_LICENSES.md)
> nennt sie und liegt dem Add-on bei; ein neues Import-Skript gehört in diese Liste.

## Umgebungsvariablen

Der Server liest sie auf der CCU aus `/usr/local/etc/config/mui.conf`, lokal aus `go-server/.env`
(`go-server/pkg/config/config.go`).

| Variable | Standard | Bedeutung |
|---|---|---|
| `CCU_HOST` | `localhost` | Adresse der CCU |
| `CCU_USER`, `CCU_PASS` | – | Basic Auth für ReGa und XML-RPC, falls die CCU sie verlangt (nur aus dem LAN; auf der CCU nicht nötig) |
| `CALLBACK_HOST` | `127.0.0.1` | Adresse, unter der die CCU den Event-Server erreicht |
| `RPC_SERVER_PORT` | `9098` | Port des Event-Servers |
| `WS_PORT`, `WS_BIND_HOST` | `8089`, `127.0.0.1` | WebSocket-Server; auf der CCU übernimmt `update_script` einen `WS_PORT` aus `mui.conf` in die Weiterleitung von lighttpd |
| `REGA_PORT` | `8183` bei `localhost`, sonst `8181` | ReGa |
| `SYSVAR_INTERVAL` | `5` | Sekunden zwischen zwei Abfragen der Systemvariablen, solange eine App sie zeigt |
| `RPC_PORT`, `HMIP_PORT`, `VIRTUAL_DEVICES_PORT` | bei `localhost` aus `/etc/config/InterfacesList.xml` (sonst `32001`, `32010`, `39292`), aus dem LAN `2001`, `2010`, `9292` | Funkdienste |
| `WIRED_PORT` | bei `localhost` aus `InterfacesList.xml` (nur mit Wired-Gateway), sonst `0` (aus) | BidCos-Wired (hs485d); aus dem LAN von Hand setzen, meist `2000` |
| `CCU_WEBUI_URL` | `http://<CCU_HOST>` | WebUI für JSON-RPC und CGI-Seiten |
| `AUTH_MODE` | `ccu` | `none` schaltet die Anmeldung ab |
| `AUTH_KEY_FILE`, `SESSIONS_FILE`, `AUDIT_LOG_FILE`, `PUSH_FILE`, `DIAGRAMS_FILE`, `RULES_FILE`, `TILES_FILE` | unter `/usr/local/etc/config` | Dateien des Add-ons |
| `DIAGRAMS_DIR` | `/usr/local/mui-diagrams` | Diagrammwerte |
| `DATA_DIR` | – | ein Verzeichnis für alle Dateien des Add-ons und die Diagrammwerte; auf openccu-lite `/usr/local/etc/config/addons/mui`, weil das Add-on dort nur in eigene Verzeichnisse schreiben darf. Einzeln gesetzte Pfade gehen vor |
| `BACKUP_DIR` | `/usr/local/tmp/mui-backups` auf der CCU, sonst `$TMPDIR/mui-backups` | Backups bis zum Download, Uploads |
| `CCU_CONFIG_DIR`, `CCU_STATUS_DIR` | `/etc/config`, `/var/status` | Konfiguration der CCU |
| `ADDONS_DIR`, `SYSLOG_CONFIG`, `LOG_DIR`, `TIME_CONF_FILE`, `NTP_CLIENT_FILE`, `TZ_FILE`, `GROUPS_FILE` | Pfade der CCU | Zusatzsoftware, Logs, Uhr, Heizgruppen |
| `DEVICE_FIRMWARE_SERVER` | `https://ccu3-update.homematic.com` | eQ-3-Updateserver für Geräte-Firmware |
| `CCU_WWW_DIR` | `/www` | Dateien der WebUI (Gerätebilder, Texte der Servicemeldungen) |
| `APP_DIR` | `/usr/local/addons/mui` | die installierte App; `assets/` liefert der Server gzip-gepackt aus |
| `USERFS_DIR`, `FIRMWARE_DOWNLOAD_FILE` | `/usr/local`, `/usr/local/tmp/firmwareUpdateFile` | Freier Speicher und Ziel des CCU-Firmware-Downloads |
| `FIRMWARE_UPLOAD_DIR`, `FIRMWARE_STAGED_LINK` | `/usr/local/tmp`, `/usr/local/.firmwareUpdate` | Hochgeladene CCU-Updates und der Link, über den die WebUI das geprüfte Update bereitstellt |
| `CCU_FIRMWARE_RELEASES` | `https://github.com/openccu/openccu/releases/download` | Releases mit SHA256-Dateien |
| `ADDON_RELEASE_URL`, `ADDON_UPDATE_DIR` | GitHub-API der neuesten Release, `/usr/local/tmp` | Update des Add-ons ohne Neustart der CCU: woher die neue Version kommt und wo sie ausgepackt wird |
| `OCCULITE_URL`, `OCCULITE_TOKEN_FILE` | `http://127.0.0.1`, `/run/occulite/addon-tokens/mui.api` | nur openccu-lite: occulited und das API-Token des Add-ons |
| `LITE_FORCE` | – | nur openccu-lite: startet das Lite-Binary auch ohne openccu-lite, etwa gegen die Fake-CCU mit `-lite` |
| `PUSH_SUBJECT` | GitHub-URL | Kontakt in Push-Anfragen |
| `LOG_FILE`, `LOG_MAX_BYTES` | –, 1 MiB | eigenes Log des Servers, das er bei dieser Größe umbricht |
| `DEBUG` | `false` | ausführliches Log |

Wie man alle Pfade für eine Testumgebung umbiegt, siehst du an den Stack-Tests in
`playwright.stack.config.ts`.

## openccu-lite

`go build` baut den Server für CCU3 und OpenCCU, `go build -tags lite` den für
[openccu-lite](https://git.openccu-lite.de/openccu-lite/openccu-lite), das keine ReGa und keine WebUI hat.
Der Aufbau steht unter [Architektur](architektur.md#zwei-plattformen), die Anmeldung unter
[Sicherheit](sicherheit.md#auf-openccu-lite). Die App ist für beide gleich und blendet nach `platform` und
`capabilities` aus, was es nicht gibt.

**Beim Entwickeln:**

- **Build-Tags:** `main_ccu.go` und `main_lite.go` verbinden die Plattform, `pkg/websocket/dispatch_ccu.go`
  verteilt, was nur eine CCU hat. Diese Handler tragen `//go:build !lite`, ihre Felder stehen in `ccuState`
  (`pkg/websocket/state_ccu.go`), auch `regaClient`: Ein Aufruf aus gemeinsamem Code bricht den Lite-Build.
- Fehlt einer CCU-Datei das Tag, meldet `staticcheck` in der CI ihren Code im Lite-Build als ungenutzt.
- **Paket:** `make build-lite` (in `go-server/`) baut aarch64 und x86_64, `bun run build` packt die Archive
  mit `openccu-lite.json`. Das Add-on läuft als eigener Benutzer und schreibt nur nach
  `/usr/local/etc/config/addons/mui` (`DATA_DIR`); dafür sind `addon_installer/rc.d/mui-lite` und
  `addon_installer/lite/` da.
- **Testen:** `go test -tags lite ./...` läuft gegen die [Fake-CCU im Lite-Modus](tests.md#go-tests). Von Hand:
  `go run ./cmd/fakeccu -lite`, das die Umgebung für den Server ausgibt.

<details>
<summary>Was auf openccu-lite anders funktioniert</summary>

- **Werte und Events:** kein `init`-Callback, sondern Zustandsspeicher (`/api/rpc/v1/state`) und Event-Stream
  (`/api/rpc/v1/events`), bei `resync` wird neu gelesen. Funkdienste über `lite-rpc` (`ccurpc.NewProxy`,
  `/api/rpc/v1/xmlrpc/<Interface>`). Was ein Nutzer auslöst, geht mit dessen Sitzung (`Client.WithToken`,
  `Home.ForSession`), alles andere mit dem Token des Add-ons.
- **Daten:** Kachel-Layouts, -wahl und -namen liegen in `mui-tiles.json`, der Modus von Eingangskanälen und
  die Favoritenlisten in `mui-lite.json`. Räume, Gewerke und Namen liegen in occulites Metadaten-Speicher:
  Räume als Pfade (`room/eg/wohnzimmer`), Kanäle als `HmIP-RF.<Adresse>`, für die App als feste Zahlen-IDs
  (`occulite.ID`).
- **Geräte:** Neu sind Geräte ohne Eintrag im Metadaten-Speicher; *Übernehmen* legt ihn als `<Typ> <Adresse>`
  an. Heizgruppen gehen über `/api/system/v1/groups` (`occulite.Groups`), Gerätefirmware verwaltet occulite.
- **Meldungen:** Servicemeldungen kommen aus `/api/system/v1/service-messages`; Sticky-Meldungen bestätigt der
  Server, indem er sie am Gerät zurücksetzt. Geräteprobleme und -Gesundheit stammen aus den
  Wartungskanälen. Alarme gibt es nicht, Push und Regeln laufen unverändert.
- **Oberfläche:** Statt Programmen und *System*-Einstellungen verweist die App auf openccu-lite
  (`src/views/setup/LiteHints.tsx`). In dessen Rahmen übernimmt sie Hell/Dunkel und Sprache (`?theme=`,
  `?lang=`, `postMessage` `openccu-lite:theme`).
- **WebSocket:** Installiert verbindet sich die App mit `/addons/mui/ws`; nur dort reicht occulites Sitzungs-Gate die
  Anmeldung weiter.

</details>

## Release

Ein Release beginnt mit einem Tag `vX.Y.Z`, nach dem Schema von
[firsttris/workflows](https://github.com/firsttris/workflows). Zwei Wege:

- **ohne Checkout**: Actions → *Bump version* → patch, minor oder major (`bump.yml`). Das erhöht die Version
  in `package.json`, committet `Release vX.Y.Z` auf `main`, setzt den Tag und startet `release.yml`.
- **lokal**: `bun run release:patch` (oder `:minor`, `:major`); Commit und Tag pusht `postversion`.

`release.yml` baut, testet ([Tests → CI](tests.md#ci)) und legt die Release an, mit Notizen aus den Pull
Requests seit der letzten Version und diesen Archiven:

- `mui-<version>-arm-ccu3-raspi.tar.gz`, `mui-<version>-x86_64-pc.tar.gz`
- `mui-<version>-aarch64-lite.tar.gz`, `mui-<version>-x86_64-lite.tar.gz`

`bun run build` baut dieselben lokal, und jeder CI-Build hängt sie als Artefakt `addon` an.
