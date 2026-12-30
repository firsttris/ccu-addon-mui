---
description: >-
  Wie ccu-addon-mui getestet wird: Vitest, Go-Tests, Fake-CCU, Playwright mit Mock und gegen den Stack, Screenshot-Vergleich und CI.
---

# Tests

Das Add-on steuert ein Haus, deshalb ist fast jede Funktion automatisch getestet, bis hin zum Durchlauf im
echten Browser. Alles davon kannst du [selbst laufen lassen](#selbst-laufen-lassen), ohne CCU.

## Überblick

| Ebene | Was echt ist | Was nachgebaut ist |
|---|---|---|
| **[Unit (Vitest)](#unit-tests-vitest)** | Funktionen und einzelne Komponenten der App | – |
| **[Go](#go-tests)** | Server-Pakete; in der Integration der ganze Server | die CCU ([Fake-CCU](#die-fake-ccu)), openccu-lite |
| **[E2E mit Mock](#e2e-mit-gemocktem-websocket)** | App im Browser | der WebSocket |
| **[E2E gegen den Stack](#e2e-gegen-den-stack)** | Browser, App, Go-Server, WebSocket, XML-RPC, ReGa-Aufrufe | nur die CCU |
| **[openccu-lite-VM](#auf-einer-openccu-lite-vm)** | openccu-lite aus seinem Release-Image in QEMU, mit Installation des Pakets | nichts, aber ohne Funkmodul und Geräte |
| **[Screenshot-Vergleich](#screenshot-vergleich)** | Darstellung in 3 Größen, hell und dunkel | der WebSocket |

Alle laufen in der [CI](#ci). Jede Nachricht des Servers (Go) und des Mocks (E2E) wird gegen
`protocol/schema.json` geprüft.

```mermaid
flowchart LR
  subgraph Stack["E2E gegen den Stack"]
    B["Chromium"] --> V["Vite :4201"] --> G["Go-Server :28088"] --> F["Fake-CCU<br/>ReGa, XML-RPC, WebUI, HMServer"]
    F -- "Events" --> G
  end
```

## Die Fake-CCU

`go-server/pkg/fakeccu` ist eine CCU zum Mitnehmen. Sie lädt eine **Fixture** (`fixtures/demo-ccu.json`:
Räume, Kanäle, Geräte, Programme, die Benutzer `Admin`/`secret` und `Gast`/`gast`) und antwortet als:

- **ReGa**: erkennt jedes Skript des Servers an seiner Vorlage, ganz ohne HM-Script-Interpreter.
- **XML-RPC** für BidCos-RF, HmIP-RF, VirtualDevices und BidCos-Wired; Änderungen kommen wie bei der echten
  CCU als Events zurück. Nach einem `putParamset` steht `CONFIG_PENDING` drei Sekunden auf `true`.
- **WebUI**: `Session.login`, Admin-Aufrufe per JSON-RPC, die CGI-Seiten (Backup, Restore, Firmware, Add-ons,
  Werkseinstellungen), `fileupload.ccc`.
- **HMServer** für Heizgruppen.

Tests steuern sie mit `POST /fake/set` (ein Gerät meldet einen Wert,
[Beispiel](entwicklung.md#ohne-ccu-gegen-die-fake-ccu)) und `POST /fake/reset` (zurück zur Fixture).
Konfigurationsdateien wie `rfd.conf`, `netconfig`, `firewall.conf` und `groups.gson` werden je Lauf frisch
kopiert.

Eine eigene Fixture erzeugt der [Export deiner CCU](entwicklung.md#eine-kachel-für-ein-neues-gerät).
`fixtures/my-ccu.json` ist so ein anonymisierter Export einer echten Zentrale, als Prüfstein aus der Praxis.

## Unit-Tests (Vitest)

Konfiguration: `vitest.config.mts` (jsdom, Testing Library, TanStack Redact wie in der App). Getestet werden
vor allem Logik und kritische Komponenten:

- die **generische Kachel gegen alle Fixtures** (`ParamsetView.test.tsx`): jede Paramset-Beschreibung aus
  `fixtures/*.json` muss sich rendern lassen
- welches Bedienelement ein Parameter bekommt (`settingKinds.test.ts`), Zuordnung Kanaltyp → Kachel
  (`registry.test.ts`)
- Wochenprogramme, Programmmodell, Verknüpfungsvorlagen
- Events im Cache, Sortieren und Ausblenden (`channels.test.ts`)
- Diagramme (`chart.test.ts`), Kachel-Layout
- Validierungen unter *Einrichten*
- Übersetzungen: beide Sprachen haben dieselben Schlüssel, keiner ist leer

## Go-Tests

Coverage: `bun run test:go:coverage`.

- **Pakete**: ReGa, XML-RPC, Anmeldung und Tokens, Einstellungen, Diagramme, Push, Audit, Add-ons, Logs …
- **Integration**: `go-server/integration_test.go` baut den Stack, die Tests stehen in `stack_*_test.go`.
  Jeder startet die Fake-CCU auf freien Ports und den **echten** Server und spricht per WebSocket mit ihm.
- **openccu-lite** (`-tags lite`): Die Fake-CCU im Lite-Modus (`fakeccu.CCU.Lite`) beantwortet occulites
  APIs aus derselben Fixture. Die Tests stehen in `go-server/lite_integration_test.go`.
- **Protokoll-Vertrag**: **Jede** Nachricht des Servers wird gegen `protocol/schema.json` geprüft; ein Test
  stellt sicher, dass das Schema unbekannte Felder ablehnt.
- **Drumherum auf der CCU**:
  - `status_cgi_test.go`: welche Log-Zeile `status.cgi` herausgibt und wann es „läuft“ meldet
  - `lighttpd_conf_test.go`: die Weiterleitung zeigt auf den Port des Servers (auch mit `WS_PORT` aus
    `mui.conf`), nie auf einen des Mediola NEO Servers (8088, 9099)

## E2E mit gemocktem WebSocket

Konfiguration: `playwright.config.ts`. Die App läuft in echtem Chromium, nur `window.WebSocket` ersetzt
`e2e/helpers/websocketMock.ts`. Über `window.__wsMock` löst ein Test Events aus, lässt das Schalten
scheitern, setzt Alarme und prüft gesendete Nachrichten.

Damit der Mock nicht vom Server abweicht, prüft `e2e/helpers/protocol.ts` nach jedem Test seine Nachrichten
gegen `ServerMessage` im Schema.

| Datei | prüft |
|---|---|
| `frontend-mocked-websocket.spec.ts` | Kacheln, Events, Rücknahme bei Fehlern, Meldungen, Alarme, Favoriten, Anordnen |
| `auth.spec.ts` | Anmeldung, Token über einen Neustart, Abmelden |
| `lite.spec.ts` | die App als openccu-lite (`installWebSocketMock(page, { lite: true })`) |
| `lite-session.spec.ts` | eine abgelaufene Sitzung führt zur Anmeldung von openccu-lite |
| `boot-error.spec.ts` | ein Hinweis statt weißer Seite, wenn der Server nicht läuft (503) |

Coverage: `bun run test:e2e:coverage` (nyc, Bericht unter `coverage/playwright`).

## E2E gegen den Stack

Konfiguration: `playwright.stack.config.ts`, braucht Go. Playwright startet Fake-CCU, Go-Server (Dateien in
einem temporären Verzeichnis) und Vite. Auch die Update-Prüfung fragt die Fake-CCU statt GitHub
(`ADDON_RELEASE_URL`). Jeder Test setzt die Fake-CCU zurück, meldet sich an und bedient die App wie ein
Mensch: schalten, anlernen, Programme, Verknüpfungen, Backup, Firmware und praktisch alles unter
*Einrichten*.

## Auf einer openccu-lite-VM

Nur dieser Test zeigt, ob das Paket auf einem echten openccu-lite installiert und läuft:

```bash
scripts/lite-vm-test.sh <openccu-lite-x86_64-ova-*.zip> <mui-*-x86_64-lite.tar.gz>
```

Er braucht `qemu-system-x86_64` (mit KVM wenige Minuten, ohne deutlich länger). Das Skript bootet das Image,
legt einen Administrator an, installiert das Paket wie die Seite *Zusatzsoftware* und lässt
`go-server/litevm` (Build-Tag `litevm`) über lighttpd und das Sitzungs-Gate laufen.

> [!WARNING]
> Das Skript nimmt die Homematic Software License (HMSL) 2.0 von eQ-3 an; der Eigentümer des Repositorys hat
> dem zugestimmt. Bei einer neuen Fassung wird der Test rot, bis er sie gelesen und den Hash im Skript
> erneuert hat.

Die VM hat kein Funkmodul: Funkgeräte, Anlernen und Werte über Funk bleiben ein Test auf echter Hardware.

<details>
<summary>Was geprüft wird</summary>

| Phase | prüft |
|---|---|
| `prepare` | Anmeldung, alles, was die App beim Start liest, Raum, Layout und Sprache anlegen |
| `verify` | die Daten sind nach Neustart des Dienstes `addon-mui`, Update und Systemneustart noch da |
| `levels` | Rechte der Stufen *configure* und *operate*, Heizgruppe, Wert setzen und lesen, Einstellung ändern |
| `showcase` | Räume mit Heizgruppen für die Screenshots |
| `fresh` | nach Deinstallieren sind Layout und Sprache weg, der Raum in openccu-lite bleibt |
| `logout` | Abmelden in openccu-lite schließt die Verbindung |

Die Schritte im Einzelnen stehen in `go-server/litevm/litevm_test.go`. Außerdem:

- `scripts/lite-vm-browser.mjs` öffnet die App in Chrome wie openccu-lites Rahmen, ohne Konsolenfehler und
  fehlgeschlagene Anfragen, und macht Screenshots.
- `/addons/mui/` leitet ohne Sitzung zur Anmeldung um.
- openccu-lites Backup enthält `mui-lite.json`, `mui-tiles.json` und die Sprachprofile.
- Das Journal des Add-ons hat keine Schreibfehler (`EACCES`, `EROFS`, *permission denied*) und keinen Panic.

</details>

**Wenn er scheitert:** Das Skript schreibt eine Diagnose ins Log des Jobs. Serial-Log, Journal, Antworten,
Screenshots und die Dateiliste des Backups liegen im Artefakt `lite-vm-logs` (lokal in `lite-vm-out`), die
Dauer je Schritt in der Zusammenfassung.

## Screenshot-Vergleich

Er vergleicht die wichtigsten Ansichten auf Handy und Tablet (hoch, quer), hell und dunkel, mit den Bildern
unter `e2e/visual.spec.ts-snapshots`. Weil Schriften je Rechner anders aussehen, läuft er nur mit `VISUAL=1`,
in der CI (Check *Screenshots*) im Image `mcr.microsoft.com/playwright`.

**Nach einer gewollten Änderung:** Actions → *Update screenshots* auf dem Branch des Pull Requests starten
(er committet die neuen Bilder; danach selbst noch einmal pushen, damit die Checks laufen). Lokal mit Docker:

```bash
docker run --rm --ipc=host -v "$PWD":/work -w /work -e VISUAL=1 \
  mcr.microsoft.com/playwright:v$(grep -oE '@playwright/test@[0-9.]+' bun.lock | head -1 | cut -d@ -f3)-noble \
  sh -c 'npm install --global "bun@$(grep -oE "\"bun@[0-9.]+" package.json | cut -d@ -f2)" && bun --bun playwright test visual -u'
```

Das Image bringt kein Bun mit, daher das `npm install`.

**Bilder der Dokumentation** (derselbe Workflow kann sie erneuern):

- `docs/screenshot-*.png`: `bun run docs:screenshots` (`e2e/docs-screenshots.spec.ts` mit Mock,
  `e2e-stack/docs-screenshots.spec.ts` mit Fake-CCU)
- `docs/kacheln/*.webp`, die bewegten Kacheln in [Geräteunterstützung](geraete.md#eigene-kacheln):
  `bun run docs:tiles` (`e2e/docs-tiles.spec.ts`, braucht `ffmpeg` mit libwebp). Sie ändern sich bei jedem
  Lauf, daher hat der Workflow dafür die eigene Auswahl `tiles`.

## CI

| Workflow | läuft bei | macht |
|---|---|---|
| `build.yml` | Push und PR auf `main` | Biome, Protokolltypen aktuell, Typprüfung, Unit-Tests, Build; Archive mit `.sha256` als Artefakt `addon` |
| `go-unit-tests.yml` | Push und PR auf `main` | `go vet`, `gofmt`, `staticcheck` und Tests, jeweils auch mit `-tags lite`; Coverage als Artefakt |
| `playwright-e2e.yml` | Push und PR auf `main` | E2E mit Mock (mit Coverage), Stack auf drei Runnern, Screenshot-Vergleich, Update aus der App |
| `lite-vm.yml` | PR am Lite-Teil, montags (neuestes openccu-lite), von Hand | die [openccu-lite-VM](#auf-einer-openccu-lite-vm) |
| `release.yml` | Tag `vX.Y.Z` | die vier oben, dann die [Release](entwicklung.md#release) |
| `bump.yml` | von Hand | Version erhöhen, taggen, `release.yml` starten |

- Ein Pull Request wird erst gemergt, wenn alles grün ist.
- Bei einer Release entfallen Go- und Playwright-Tests, wenn `main` sie für diesen Code schon bestanden hat.
- `release.yml` testet gegen ein festgelegtes openccu-lite, damit ein neues keine Release aufhält; Renovate
  schlägt Updates vor (`.github/renovate.json5`).

## Selbst laufen lassen

```bash
bun run test              # Vitest
bun run test:go           # Go
cd go-server && go test -tags lite ./...   # Go für openccu-lite
bun run test:e2e          # Playwright mit Mock (startet Vite selbst)
bun run test:stack        # Playwright gegen Go-Server + Fake-CCU
bun run test:update       # Update des Add-ons aus der App
bun run test:visual       # Screenshot-Vergleich
bun run test:visual:update # seine Bilder erneuern
```

Playwright braucht einmal [Chromium](entwicklung.md#voraussetzungen), die VM
[ihr eigenes Skript](#auf-einer-openccu-lite-vm).

<details>
<summary>Warum Playwright unter Bun läuft und die Testordner ES-Module sind</summary>

Alle Läufe starten mit `bun --bun playwright test`, Node.js ist nicht nötig. Dabei liest Bun Testdateien
eines CommonJS-Pakets als JavaScript, und Typ-Syntax (`import type`, `as`) bricht das Laden ab. Deshalb
erklären `e2e/package.json`, `e2e-stack/package.json` und `e2e-update/package.json` die Tests zu ES-Modulen.
Nicht fürs ganze Repository: Mit `"type": "module"` wäre `useWebSocket` aus `react-use-websocket` unter
Vite 8 keine Funktion mehr.

</details>
