---
description: >-
  Die API von ccu-addon-mui: JSON-Nachrichten über WebSocket, Anmeldung, Abos und Events, Fehlercodes, Nachrichtentypen und HTTP-Endpunkte.
---

# API: WebSocket-Protokoll

App und Server tauschen JSON-Nachrichten über einen WebSocket aus. Maßgeblich ist
[das Schema](#das-schema), zum [Ausprobieren](#ausprobieren) reicht `websocat`.

## Verbindung

- **Endpunkt**: `ws://<CCU>/addons/mui/ws` bzw. `wss://` über HTTPS, weiterhin auch `/ws/mui`. Auf
  openccu-lite nur unter `/addons/`, weil nur dort occulites Gate die Sitzung weitergibt. lighttpd leitet an
  `127.0.0.1:8089` weiter.
- **Rückfall**: Die installierte App versucht `/addons/mui/ws`, dann `/ws/mui`, bis eine Verbindung zustande
  kam (etwa wenn das lighttpd der CCU die neue `mui.conf` noch nicht geladen hat).
- **Origin**: Schickt der Browser einen `Origin`, muss sein Hostname zum `Host` (oder `X-Forwarded-Host`)
  passen. Ohne `Origin` (z. B. `websocat`) geht es.
- **Größe**: höchstens 128 KiB je Nachricht.
- **Keepalive**: Ping alle 54 s, nach 60 s ohne Pong trennt der Server. Eine Webseite sieht diese Pings
  nicht, deshalb kommt beim Verbinden und dann alle 5 s `{"type": "heartbeat"}`, auch vor der Anmeldung. Nach
  15 s Stille verbindet sich die App neu.
- **Reihenfolge**: je Verbindung nacheinander; nur lesende Anfragen laufen parallel (bis zu 4). Was lange
  dauert (Backup, Firmware-Downloads, Add-on-Update, `checkSelfUpdate`), läuft nebenher. Der Sendepuffer fasst
  1024 Nachrichten; ist er voll, verwirft der Server und schreibt es ins Log.
- **App**: Timeout je Anfrage 20 s (Backup länger), Neuverbinden alle 3 s ohne Begrenzung.

## Nachrichten

**Anfrage**: ein Objekt mit `type` und optional `requestId` (die App vergibt `q1`, `q2`, …), die in Antwort
oder Fehler zurückkommt.

```json
{"type": "setDatapoint", "requestId": "q42", "interfaceName": "HmIP-RF",
 "address": "0001D3C99C3C93:3", "attribute": "STATE", "value": true}
```

**Antwort**: meist `"<type>_response"` mit derselben `requestId`:

```json
{"type": "setDatapoint_response", "requestId": "q42", "success": true}
```

Ausnahmen aus historischen Gründen: `getRooms`, `getTrades` und `getChannels` antworten ohne `type`
(dafür mit `deviceId`), `getDeviceProblems` mit `deviceProblems`, `getParamsetDescription` mit
`paramsetDescription`, `getParamset` mit `paramset`, `listDevices` mit `devices`, `auth` und `login` mit
`auth_response`.

**Fehler**:

```json
{"type": "error", "requestId": "q43", "code": "ELEVATION_REQUIRED", "error": "enter the password again to change settings"}
```

`setDatapoint` meldet Fehler in der eigenen Antwort (`success: false`, `code`), damit die App das Schalten
zurücknehmen kann.

**Event** (vom Server, ohne Anfrage; `interface` ist die Kennung, unter der er bei der CCU angemeldet ist):

```json
{"event": {"interface": "websocket-server-HmIP-RF", "channel": "0001D3C99C3C93:3",
 "datapoint": "STATE", "value": true, "timestamp": "2026-10-04T10:40:12Z"}}
```

## Anmeldung

Vor der Anmeldung sind nur `auth` und `login` erlaubt, alles andere ergibt `AUTH_REQUIRED`. Format und
Prüfung der Tokens: [Sicherheit](sicherheit.md#tokens).

1. Nach jedem Verbinden schickt die App `{"type": "auth", "token": …, "adminToken": …}` aus dem
   `localStorage`.
2. Ist das Token gültig: `auth_response` mit `success`, `user`, `level` (`admin`, `user`, `guest`),
   `elevated` und einem **erneuerten** Token, das die App speichert. Sonst `code: "LOGIN_REQUIRED"`, außer die
   CCU meldet jemanden [automatisch an](sicherheit.md#anmeldung) (`noAutoLogin: true` verhindert das).
3. `{"type": "login", "username", "password"}` liefert `token` (365 Tage), für Administratoren auch
   `adminToken` (8 Stunden). Fehler: `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `CCU_NOT_READY`,
   `CCU_UNREACHABLE`.
4. Ist das Admin-Token abgelaufen, antworten Einrichtungsaktionen mit `ELEVATION_REQUIRED`; die App schickt
   dann `{"type": "elevate", "password"}`.

Eine erfolgreiche `auth_response` nennt auch `platform`, `ccu` (CCU3, OpenCCU) oder `lite` (openccu-lite),
und `capabilities` (`programs`, `sysvars`, `alarms`, `history`, `system`, `users`, `selfUpdate`,
`channelOptions`, `comTest`).

Auf openccu-lite:

- Alle `capabilities` sind aus; Nachrichten für diese Teile ergeben `unknown message type`.
- Occulites Gate meldet die Sitzung am WebSocket-Upgrade. `auth` und `login` antworten ohne Token mit
  Benutzer und Stufe (`authRequired: false`).
- Ohne Sitzung kommt `SESSION_REQUIRED`, und die App zeigt „Sitzung abgelaufen“ mit einem Link zu `/login`.
- Konnte occulited die Sitzung nicht prüfen (Neustart, Zeitüberschreitung), kommt `SYSTEM_UNAVAILABLE`; die
  App schickt `auth` nach drei Sekunden erneut.
- `acknowledgeServiceMessage` ergibt für alles außer `STICKY_*` `NOT_SUPPORTED`: occulites Servicemeldungen
  enden, wenn das Gerät es meldet.

## Abos und Events

`{"type": "subscribe", "deviceId", "channels": ["<Adresse>", …]}` **ersetzt** die Kanäle, für die diese
Verbindung Events bekommt. Jede hat ihr eigenes Abo; die App schickt es nach jedem Neuverbinden erneut.

Was keine Events hat, liest der Server für alle Verbindungen gemeinsam und schickt bei einer Änderung
unaufgefordert die ganze Liste (ohne `requestId`):

| nach | Nachricht | gelesen |
|---|---|---|
| `getSysvars` | `{"type": "sysvars", "sysvars": [ … ]}` | alle 5 Sekunden |
| `getAlarmMessages` | `{"type": "alarmMessages", "alarms": [ … ]}` | alle 15 Sekunden |
| `getServiceMessages` | `{"type": "serviceMessages", "messages": [ … ]}` | kurz nach einem Event eines Wartungswerts (`UNREACH`, `LOW_BAT`, `CONFIG_PENDING` …), sonst alle 5 Minuten |

Nach dem Abmelden endet das. Gingen Events verloren, weil ein Funkdienst neu gestartet ist, schickt der
Server `{"type": "resync"}`, und die App lädt neu, was sie anzeigt.

## Rechte

| Kürzel | Wer darf |
|---|---|
| alle | jeder angemeldete Benutzer, auch Gast |
| Bed. | Benutzer und Administratoren (kein Gast) |
| Admin | Administratoren |
| Admin+T | Administratoren mit gültigem Admin-Token, sonst `FORBIDDEN` bzw. `ELEVATION_REQUIRED` |
| (A) | wird im Audit-Log festgehalten |
| (PW) | braucht zusätzlich eine WebUI-Sitzung (Passwort, danach gehalten) |

## Alle Nachrichtentypen

| Kategorie | Typ | Beschreibung | Recht |
|---|---|---|---|
| Anmeldung | `auth` | Gespeichertes Token prüfen und erneuern, Admin-Token übernehmen | ohne Login |
| | `login` | Mit CCU-Benutzer anmelden, liefert Token und Admin-Token | ohne Login |
| | `elevate` | Passwort erneut prüfen, liefert ein 8-h-Admin-Token | alle (nur Admin erfolgreich) |
| | `endElevation` | Admin-Token dieses Geräts verfällt, die Anmeldung bleibt | alle |
| | `logout` | Eigene Session widerrufen | alle |
| | `listSessions` | Angemeldete Geräte | Admin+T |
| | `revokeSession` | Gerät abmelden, Verbindungen schließen | Admin+T (A) |
| | `getUserLanguage`, `setUserLanguage` | Sprache des Benutzers (0 automatisch, 1 Deutsch, 2 Englisch) in `userprofiles/<Benutzer>.lang`, wie in der WebUI | Bed. (A) |
| | `changePassword` | Eigenes Passwort ändern (`set_user_password.tcl`), andere Sessions widerrufen | Bed. (A), nur `AUTH_MODE=ccu` |
| Bedienen und Anzeigen | `subscribe` | [Abo](#abos-und-events) der Kanaladressen | alle |
| | `getRooms` | Räume | alle |
| | `getTrades` | Gewerke | alle |
| | `getChannels` | Kanäle eines Raums, Gewerks oder einer Favoritenliste oder `all` mit Datenpunkten, Status und Optionen, bei Eingängen mit Betriebsart (`mode`) | alle |
| | `setDatapoint` | Datenpunkt per ReGa setzen. Antwort `setDatapoint_response` mit `FORBIDDEN`, `NOT_FOUND`, `INVALID_REQUEST`, `CCU_ERROR` | Bed. (A). Kanäle mit Option „bedienbar=aus“ dürfen nur Admins bedienen (`operable`, Cache 30 s) |
| | `getDeviceProblems` | Geräte mit LOW_BAT oder UNREACH | alle |
| | `getDeviceHealth` | Wartungswerte aller Geräte mit Zeitstempel (LOW_BAT, OPERATING_VOLTAGE, RSSI_DEVICE/PEER, UNREACH, STICKY_UNREACH, CONFIG_PENDING, UPDATE_PENDING, DUTY_CYCLE, SABOTAGE), bei HmIP zusätzlich `lowBatLimit` aus MASTER `LOW_BAT_LIMIT` (Cache 1 h) | alle |
| | `getLayout` | Kachel-Layout einer Ansicht (`mui-tiles.json`, leer, wenn keins) | alle |
| | `setLayout` | Kachel-Layout eines Raums, Gewerks oder einer Favoritenliste speichern, für alle Geräte | Bed. (A) |
| | `setChannelNames` | Kachelnamen je Kanal statt des CCU-Namens (bis 100 Zeichen, leer: CCU-Name; alle oder keiner, in `mui-tiles.json`, in Kanallisten `displayName`); in der CCU ändert sich nichts | Bed. (A) |
| | `getVirtualKeys` | Virtuelle Taster der CCU | alle |
| | `getDevicePrograms` | Programme, die ein Gerät verwenden | alle |
| Favoriten | `getFavorites` | Favoritenlisten, die der Benutzer sieht | alle |
| | `createFavorite`, `renameFavorite`, `deleteFavorite`, `addFavoriteItem`, `removeFavoriteItem` | Favoritenlisten pflegen (nur sichtbare Listen; `favorite_change.tcl`) | Bed. (A) |
| Systemvariablen und Programme | `getSysvars` | Systemvariablen mit Typ (bool, alarm, number, enum, string) | alle |
| | `setSysvar` | Systemvariable setzen | Bed. (A) |
| | `getPrograms` | Programme (aktiv, sichtbar, bedienbar) | alle |
| | `runProgram` | Programm ausführen; Nicht-Admins nur „bedienbare“ | Bed. (A) |
| | `setProgramActive` | Programm ein- oder ausschalten | Admin+T (A) |
| | `setLogicOption` | Option `visible`/`operate` einer Sysvar oder eines Programms | Admin+T (A) |
| | `getProgram` | Programm mit Regeln lesen (Editor) | alle |
| | `saveProgram` | Programm anlegen oder ändern | Admin+T (A) |
| | `deleteProgram` | Programm löschen | Admin+T (A) |
| | `createSysvar`, `renameSysvar`, `deleteSysvar`, `editSysvar` | Systemvariablen verwalten | Admin+T (A) |
| Räume und Gewerke | `createGroup`, `renameGroup`, `deleteGroup` | Raum oder Gewerk anlegen, umbenennen, löschen (`list`) | Admin+T (A) |
| | `setGroupMember` | Kanal einem Raum oder Gewerk zuordnen bzw. entfernen | Admin+T (A) |
| Meldungen | `getServiceMessages` | Servicemeldungen; bei `hideStickyUnreach` werden STICKY_UNREACH ausgeblendet und bestätigt | alle |
| | `acknowledgeServiceMessage` | Servicemeldung bestätigen | Bed. (A) |
| | `getAlarmMessages` | Alarmmeldungen | alle |
| | `acknowledgeAlarmMessage` | Alarm bestätigen | Bed. (A) |
| | `getHistory` | Systemprotokoll (seitenweise, optional pro Kanal) | alle |
| | `clearHistory` | Systemprotokoll löschen | Admin+T (A) |
| Geräte einrichten | `getParamsetDescription` | Paramset-Beschreibung (`VALUES` oder `MASTER`) per XML-RPC, gecacht | alle |
| | `getParamset` | Paramset-Werte (`VALUES` oder `MASTER`; andere Schlüssel ergeben `INVALID_REQUEST`) | alle |
| | `putParamset` | MASTER-Paramset schreiben (gegen die Beschreibung geprüft und konvertiert) | Admin+T (A) |
| | `listDevices` | Geräte aller Interfaces mit Kanälen, Link-Rollen und Firmware; ein Interface, das nicht antwortet, fehlt (ein zweiter Versuch nach 1 s, wenn es läuft) | alle (Gäste und Benutzer sehen Geräteeinstellungen schreibgeschützt) |
| | `rename` | Gerät oder Kanal umbenennen | Admin+T (A) |
| | `setChannelTile` | Kachel eines Kanals (Schalter: light/switch; Neigungssensor: horizontalOpen/horizontalClosed; leer: die App entscheidet; in `mui-tiles.json`) | Admin+T (A) |
| | `setChannelOption` | Kanaloptionen der WebUI (z. B. `usable`, sichtbar, protokolliert) | Admin+T (A) |
| | `installFirmware` | Geräte-Firmware-Update starten (XML-RPC `installFirmware`, BidCos `updateFirmware`) | Admin+T (A) |
| | `startComTest`, `pollComTest` | Funktionstest eines Geräts | Admin |
| Direkte Verknüpfungen | `getLinks` | Links eines Geräts oder Kanals | Admin |
| | `getAllLinks` | Links aller Interfaces | Admin |
| | `getLinkParamsetDescription`, `getLinkParamset` | Beschreibung und Werte eines Links | Admin |
| | `addLink`, `removeLink` | Link anlegen oder entfernen | Admin+T (A) |
| | `putLinkParamset` | Link-Parameter schreiben (geprüft) | Admin+T (A) |
| Anlernen | `setInstallMode` | Anlernmodus an oder aus. HmIP optional mit SGTIN und KEY (Whitelist) | Admin+T (A) |
| | `getInstallMode` | Restsekunden. Bei BidCos-RF zusätzlich `keyMismatch` | Admin |
| | `getInbox` | Neue, noch nicht übernommene Geräte | Admin |
| | `acceptDevice` | Gerät aus dem Posteingang übernehmen (ReGa) | Admin+T (A) |
| | `deleteDevice` | Gerät ablernen (`reset`, `force`) | Admin+T (A) |
| | `listReplaceableDevices` | Ersetzbare Geräte (nicht für HmIP) | Admin |
| | `replaceDevice` | Gerät ersetzen (nicht für HmIP) | Admin+T (A) |
| | `addDeviceBySerial` | BidCos-RF-Gerät per Seriennummer anlernen (`KEY_MISMATCH`) | Admin+T (A) |
| | `setTempKey` | Temporären BidCos-Schlüssel setzen | Admin+T (A, ohne Schlüssel) |
| | `searchWiredDevices` | RS485-Bus von BidCos-Wired durchsuchen; Funde landen im Posteingang | Admin+T (A) |
| | `getInterfaces` | Angebundene Schnittstellen; BidCos-Wired nur mit Wired-Gateway | Admin |
| Heizungsgruppen | `getHeatingGroups` | Gruppen aus `groups.gson` | Admin |
| | `getHeatingGroupMembers` | Passende Mitglieder (HMServer) | Admin |
| | `saveHeatingGroup`, `deleteHeatingGroup` | Gruppe speichern oder löschen (HMServer und ReGa) | Admin+T (A)(PW) |
| Diagramme | `getDiagrams` | Diagramm-Definitionen und Energiepreis | alle |
| | `getDiagramData` | Messreihen (höchstens 2000 Buckets) und letzter Wert (`last`) | alle |
| | `saveDiagram`, `deleteDiagram` | Diagramm speichern oder löschen | Admin+T (A) |
| Push | `getPush` | VAPID-Public-Key und Abo-Status des Endpoints | alle |
| | `subscribePush`, `unsubscribePush` | Push-Abo anlegen oder entfernen, mit `alarms`, `service` und `rules` (Benachrichtigungsregeln) | alle |
| Geräte | `getDeviceImages` | Gerätebilder je Gerätetyp mit Kanalmarkierungen (`DEVDB.tcl`); die Bilder liegen ohne Anmeldung unter `base` (CCU: `/ws/mui/img/`, openccu-lite: `/config/img/devices/`) | alle |
| Regeln | `getRules` | Benachrichtigungsregeln (`pkg/rules`, Datei `mui-rules.json`) | alle |
| | `saveRule`, `deleteRule` | Regel speichern oder löschen; `summary` sind die Bedingungen in Worten, die die App schreibt | Admin+T (A) |
| | `testPush` | Testbenachrichtigung senden | alle |
| System | `getSystemInfo` | Add-on- und Firmware-Version, Produkt, Plattform, ReGaHss-Version, auf der CCU Systemzustand wie `help.cgi` (`system`), Funkmodule mit Duty Cycle | Admin |
| | `checkFirmwareUpdate` | Neueste CCU-Firmware; ob die CCU sie selbst laden kann, freier Platz | Admin |
| | `getDeviceFirmware`, `getDeviceFirmwareChangelog` | Geräte-Firmware auf der CCU (`/etc/config/firmware`) und ihre Änderungen | Admin |
| | `checkDeviceFirmware` | Neueste Geräte-Firmware bei eQ-3 (eine Stunde zwischengespeichert) | Admin |
| | `downloadDeviceFirmware` | Geräte-Firmware von eQ-3 laden und über den HMServer auf die CCU legen | Admin+T (A) |
| | `prepareDeviceFirmwareUpload`, `addDeviceFirmware`, `deleteDeviceFirmware` | Firmware-Datei hochladen, entfernen | Admin+T (A) |
| | `getSystemSettings` | Standort, Zeitzone, Zeitserver, Fähigkeiten (Neustart, Uhr) | Admin |
| | `setLocation` | Koordinaten (ReGa und `time.conf`) | Admin+T (A) |
| | `setTimeServers`, `setTimeZone`, `setClock` | Uhr wie `cp_time.cgi` | Admin+T (A) |
| | `powerAction` | `reboot`, `shutdown` oder `safemode` (Neustart im abgesicherten Modus) der CCU | Admin+T (A) |
| | `setRegaVersion` | Logikschicht `NORMAL` oder `COMMUNITY` in `/etc/config/ReGaHssVersion` (nur eQ-3-Firmware); `getSystemSettings` liefert dann `regaVersion` | Admin+T (A) |
| | `getGeneralSettings` | Energiepreis, Info-LED, hideStickyUnreach, Beta-Firmware, Speicherbelegung | Admin |
| | `setGeneralSettings` | Diese Einstellungen schreiben | Admin+T (A) |
| | `getLogging` | Logging-Einstellungen | Admin |
| | `setLogging` | Logging-Einstellungen schreiben, syslogd neu starten | Admin+T (A) |
| | `downloadLogs` | Einmal-URL `/ws/mui/logs/<id>` | Admin+T (A) |
| | `runScript` | HM-Script prüfen (`SyntaxCheck`) und ausführen | Admin+T (A, Skript auf 200 Zeichen gekürzt) |
| Benutzer | `getUsers` | CCU-Benutzer | Admin |
| | `saveUser`, `deleteUser` | Benutzer anlegen, ändern oder löschen (nicht sich selbst löschen, eigene Stufe und eigenen Namen nicht ändern) | Admin+T (A) |
| Add-ons | `getAddons`, `checkAddonUpdate` | Zusatzsoftware und Update-Prüfung | Admin |
| | `addonAction` | `restart`/`uninstall` eines Add-ons | Admin+T (A) |
| | `checkSelfUpdate` | Neueste Release dieses Add-ons auf GitHub, installierte Version, ob sie sich hier installieren lässt | Admin |
| | `installSelfUpdate` | Neueste Release laden, SHA256 prüfen, `update_script` ausführen; nur der Server startet neu | Admin+T (A) |
| Sicherheit | `getSecurity` | SSH, Auth, HTTPS-Redirect, Session-Timeout, Sicherheitsstufe | Admin |
| | `setSecurity` | SSH (+Passwort), Auth, HTTPS-Redirect | Admin+T (A)(PW) |
| | `setSecurityLevel` | LOW/MEDIUM/HIGH über `CCU.setSecurityLevel` | Admin+T (A)(PW) |
| | `setSnmp` | SNMP an (mit `snmpUser`, `snmpPassword` ab 8 Zeichen) oder aus, über `CCU.setSNMPEnabled`; das Passwort kommt nicht ins Audit-Log | Admin+T (A)(PW) |
| | `setSessionTimeout` | `rega.conf` | Admin+T (A) |
| | `changeSecurityKey` | Systemsicherheitsschlüssel ändern | Admin+T (A, ohne Schlüssel)(PW) |
| | `factoryReset` | Werkseinstellungen (Schlüssel wird vorher geprüft) | Admin+T (A)(PW) |
| | `getCertificate` | Infos zu `server.pem` | Admin |
| | `uploadCertificate`, `deleteCertificate` | Eigenes Zertifikat setzen oder löschen, lighttpd neu starten | Admin+T (A)(PW) |
| | `getFirewall` | Firewall-Konfiguration | Admin |
| | `setFirewall` | Firewall über `Firewall.setConfiguration` | Admin+T (A)(PW) |
| Netzwerk und Gateways | `getNetwork` | `netconfig`, aktuelle Adresse, Tailscale | Admin |
| | `setNetwork` | `netconfig` schreiben, Tailscale schalten | Admin+T (A) |
| | `getLanGateways` | LAN-Gateways (rfd.conf, hs485d.conf) mit Verbindungsstatus | Admin |
| | `setLanGateways` | Gateways konfigurieren (JSON-RPC) | Admin+T (A, ohne Schlüssel)(PW) |
| | `changeLanGatewayKey` | Schlüssel eines HMLGW2/HMWLGW ändern | Admin+T (A, ohne Schlüssel)(PW) |
| | `setBidcosInterface` | Gerät einem Funkmodul zuordnen (Roaming) | Admin+T (A) |
| Backup, Restore, Firmware | `createBackup` | WebUI-Backup erzeugen, Einmal-URL `/ws/mui/backup/<id>` | Admin+T (A)(PW) |
| | `prepareRestore`, `prepareCcuFirmware`, `prepareAddonUpload` | Upload-ID und URL `/ws/mui/restore/<id>` | Admin+T (A) |
| | `checkRestore` | Hochgeladenes Backup durch die WebUI prüfen (`needsKey`) | Admin+T (A)(PW) |
| | `restoreBackup` | Backup einspielen, CCU startet neu | Admin+T (A)(PW) |
| | `checkCcuFirmware` | Firmware-Datei prüfen, EULA liefern | Admin+T (A)(PW) |
| | `downloadCcuFirmware` | OpenCCU lädt die neueste Firmware selbst (`CCU.downloadFirmware`), SHA256 prüfen, EULA liefern | Admin+T (A)(PW) |
| | `installCcuFirmware`, `cancelCcuFirmware` | Firmware-Update starten oder verwerfen | Admin+T (A)(PW) |
| | `installAddon` | Hochgeladenes Add-on installieren (`reboot`-Flag) | Admin+T (A)(PW) |

## HTTP-Endpunkte

Dateien gehen über einmalige URLs, die eine Nachricht vorher ausgibt. Die ID hat 128 Bit Zufall und stammt
aus einer Anfrage, die nur Administratoren mit Admin-Token stellen dürfen.

| Pfad | Methode | Zweck |
|---|---|---|
| `/ws/mui/backup/<id>` | GET | erzeugtes Backup herunterladen; einmal, höchstens 5 Minuten nach dem Erzeugen |
| `/ws/mui/restore/<id>` | POST | Datei hochladen für Restore, CCU-Firmware oder Add-on; einmal, 30 Minuten gültig, bis 1 GiB (CCU-Firmware bis 4 GiB) |
| `/ws/mui/logs/<id>` | GET | Logdateien der CCU, zusammengefügt; einmal, 5 Minuten |

## Fehlercodes

| Code | Bedeutung |
|---|---|
| `AUTH_REQUIRED`, `LOGIN_REQUIRED` | nicht angemeldet bzw. Token ungültig |
| `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `CCU_UNREACHABLE` | Anmeldung fehlgeschlagen, gesperrt, CCU nicht erreichbar |
| `CCU_NOT_READY` | die CCU startet noch (ReGa antwortet 503); zählt nicht als Fehlversuch |
| `FORBIDDEN` | Stufe reicht nicht (Gast schaltet, Nicht-Admin richtet ein) |
| `ELEVATION_REQUIRED` | Admin-Token fehlt oder ist abgelaufen |
| `PASSWORD_REQUIRED` | die Aktion braucht eine WebUI-Sitzung, Passwort nötig |
| `INVALID_REQUEST`, `INVALID_VALUE` | Nachricht kaputt oder Feld fehlt (mit der `requestId`, wenn die Nachricht eine hat), Wert außerhalb der Beschreibung |
| `NOT_FOUND` | Objekt unbekannt |
| `NOT_AVAILABLE`, `NOT_SUPPORTED`, `UNAVAILABLE` | Funktion abgeschaltet, nicht möglich (z. B. Gerätetausch bei HmIP), Push nicht verfügbar |
| `CCU_ERROR` | die CCU hat einen Fehler gemeldet |
| `KEY_MISMATCH`, `KEY_REQUIRED`, `KEY_WRONG`, `KEY_SAME`, `KEY_NOT_ALL_DEVICES`, `WRONG_KEY` | Sicherheitsschlüssel (Anlernen, Werkseinstellungen, Schlüssel ändern, Restore) |
| `INVALID_BACKUP`, `INVALID_FIRMWARE`, `FIRMWARE_TOO_OLD`, `ADDON_FAILED` | Datei abgelehnt |
| `FIRMWARE_NOT_STAGED` | kein geprüftes CCU-Update liegt mehr bereit (z. B. nach einem Neustart), erneut herunterladen oder hochladen |
| `DOWNLOAD_FAILED`, `FIRMWARE_CHECKSUM` | CCU-Update: Download von GitHub fehlgeschlagen, SHA256-Prüfsumme passt nicht |
| `CHECKSUM` | Add-on-Update: SHA256-Prüfsumme des Downloads passt nicht, nichts installiert (`DOWNLOAD_FAILED`, `ADDON_FAILED`, `UPDATE_RUNNING` wie oben, hier für das Add-on) |
| `FIRMWARE_NEEDS_NEWER_CCU`, `UPDATE_SERVER_ERROR` | Geräte-Firmware: braucht eine neuere CCU-Version, eQ-3-Server nicht erreichbar |
| `UPDATE_RUNNING`, `DEVICE_UNREACHABLE`, `DUTY_CYCLE_HIGH` | Geräte-Update: läuft schon für dieses Gerät, Gerät nicht erreichbar, Duty Cycle zu hoch |
| `SYNTAX_ERROR` | Skript testen: das HM-Script hat einen Syntaxfehler |
| `PUSH_FAILED` | Push-Dienst hat abgelehnt |

## Das Schema

- `protocol/schema.json` (JSON Schema draft-07): je Nachrichtentyp Anfrage und Antwort, dazu gemeinsame
  Definitionen (`ServerMessage`, `EventMessage`, `ErrorResponse`, …). Unbekannte Felder sind verboten.
- `bun run generate:protocol` erzeugt `src/types/protocol.ts`, womit `request()` in der App typisiert ist. Die
  CI prüft, dass die Datei aktuell ist.
- Die Stack-Tests in `go-server` prüfen jede Nachricht des echten Servers gegen
  `#/definitions/ServerMessage` (`read` in `stack_helpers_test.go`), auch im Lite-Build.

Neue Nachricht hinzufügen: [Entwicklung](entwicklung.md#eine-neue-nachricht).

## Ausprobieren

Mit [websocat](https://github.com/vi/websocat):

```bash
websocat ws://<IP-der-CCU>/ws/mui
{"type": "login", "username": "Admin", "password": "<Passwort>"}
{"type": "getRooms", "deviceId": "test"}
{"type": "getChannels", "deviceId": "test", "roomId": "1234"}
{"type": "subscribe", "deviceId": "test", "channels": ["0001D3C99C3C93:3"]}
```

Browser-Erweiterungen lehnt die Origin-Prüfung ab.
