---
description: >-
  So schützt MUI die Zentrale: Anmeldung mit CCU-Benutzern, Rechte, frisches Passwort für Einstellungen, Sperre und Audit-Log.
---

# Sicherheit

Das Add-on kann alles, was die WebUI kann, bis hin zu Firewall und Werkseinstellungen. Deshalb gelten die
Benutzer und Rechte der CCU, Einstellungen brauchen ein frisches Passwort, und jede Änderung wird
protokolliert.

## Anmeldung

- **CCU-Benutzer**: Der Server prüft das Passwort bei der WebUI (`Session.login`, dann `Session.logout`) und
  speichert es nirgends, auch nicht im Browser.
- **Stufe**: Administrator, Benutzer oder Gast, wie in der CCU.
- **[Automatisch anmelden](einrichten.md#benutzer)**: Ist das bei einem Benutzer eingestellt, braucht er kein
  Passwort. Für Administratoren gilt es nie.
- **Sperre**: 5 falsche Passwörter innerhalb einer Minute sperren diesen Benutzer auf diesem Gerät für eine
  Minute, andere Benutzer und Geräte nicht. Als Gerät zählt hinter lighttpd der letzte Eintrag in
  `X-Forwarded-For`. Die Sperre gilt für Anmeldung, Admin-Token, Passwort ändern und die
  Passwortabfragen bei Backup und Restore.

### Auf openccu-lite

Dort meldet openccu-lite an, nicht das Add-on, und MUI übernimmt Benutzer und Stufe:

| openccu-lite | in MUI |
|---|---|
| *administer* | Administrator |
| *configure* | Administrator, aber ohne Geräte löschen, ersetzen und aktualisieren und ohne Heizgruppen ändern |
| *operate* | Benutzer |
| *read* | Gast |

- Die vier Aktionen verlangen dort `rpc:admin` und `system:write`, die *configure* nicht hat.
- Administratoren sind immer bestätigt. Tokens, Sitzungsliste und erneute Passworteingabe gibt es nicht;
  `elevate` antwortet allen anderen `FORBIDDEN`.
- Wer sich in openccu-lite abmeldet, ist spätestens nach einer Minute auch in MUI getrennt, ebenso bei
  anderem Benutzer oder anderer Stufe. Ist occulited nur kurz nicht erreichbar, bleibt die Verbindung offen.
- Das Add-on läuft als eigener Benutzer ohne Root und schreibt nur in seine eigenen Verzeichnisse.

Änderungen gehen mit der Sitzung des Nutzers an occulited: Das System prüft die Stufe selbst und nennt ihn im
Journal. Das eigene Token des Add-ons hat nur `meta:read`, `rpc:operate` und `system:read`.

## Tokens

Ein Wandtablet bleibt dauerhaft angemeldet, kann aber nicht die Firewall abschalten:

| | Bedien-Token | Admin-Token |
|---|---|---|
| bekommt | jeder Benutzer | nur Administratoren |
| gilt | 365 Tage, bei jeder Verbindung erneuert | 8 Stunden, nicht verlängerbar |
| erlaubt | was die Stufe in der CCU erlaubt: Gäste sehen, Benutzer bedienen | zusätzlich einrichten |
| neu | durch Anmelden | durch erneute Passworteingabe (`elevate`) |

Der Server signiert die Tokens mit HMAC-SHA256:
`base64url({Benutzer, Stufe, Bereich, Sitzung, Ablauf}) . base64url(HMAC)`. Das Admin-Token gilt nur für
seine Sitzung und seinen Benutzer.

Der Schlüssel liegt in `/usr/local/etc/config/mui-auth.key` (32 Byte, Modus 0600) und entsteht beim ersten
Start. Fehlt er und lässt er sich nicht anlegen, startet der Server nicht.

> [!WARNING]
> Den Schlüssel zu löschen, macht alle Tokens ungültig.

## Sitzungen

Jedes Token gehört zu einer Sitzung in `mui-sessions.json` (Modus 0600), mit Benutzer, Gerät (aus dem
User-Agent, z. B. „iPad · Safari“) und letzter Nutzung. Höchstens 100 werden gespeichert, davon 20 aus der
automatischen Anmeldung; dann verfällt die am längsten ungenutzte.

Eine Sitzung endet auch,

- wenn der Benutzer sich abmeldet,
- wenn ein Administrator sie unter *Angemeldete Geräte* abmeldet (offene Verbindungen werden sofort
  getrennt),
- wenn der Benutzer sein Passwort ändert (alle anderen Sitzungen),
- wenn ein Administrator Passwort, Stufe oder Namen des Benutzers ändert oder ihn löscht.

## Rechte

Der Server prüft jede Nachricht selbst.

| Stufe | darf |
|---|---|
| Gast | ansehen |
| Benutzer | bedienen: schalten, Systemvariablen setzen, *bedienbare* Programme ausführen, Meldungen bestätigen, Favoriten pflegen, Kacheln anordnen |
| Administrator | zusätzlich einrichten, mit Admin-Token |

Dazu kommen die Regeln der CCU:

- Kanäle und Programme, die in der CCU nicht *bedienbar* sind, bedienen nur Administratoren.
- Favoritenlisten sieht nur, wer sie in der CCU sehen darf.
- Niemand kann sich selbst löschen oder die eigene Stufe ändern.
- Alle Stufen sehen, was die WebUI ihnen zeigt (`mainmenu/user.js`: Status und Bedienung, Systemprotokoll,
  Diagramme), und die Geräteeinstellungen schreibgeschützt (nur `VALUES` und `MASTER`). Die Parameter von
  Direktverknüpfungen (`getLinkParamset`) sehen nur Administratoren.

Aktionen, die die CCU nur in der WebUI anbietet (Backup, Firewall, Sicherheitsstufe …), laufen über eine
WebUI-Sitzung, die der Server nach der ersten Passworteingabe im Speicher hält.

## Eingaben

- **ReGa**: Statt zu maskieren lehnt der Server alles ab, was ein Skript verändern könnte. Bezeichner müssen
  `^[a-zA-Z0-9_:.-]+$` entsprechen, IDs sind Zahlen, Namen dürfen keine Anführungszeichen, Backslashes oder
  Zeilenumbrüche enthalten, Werte sind Zahl, Wahrheitswert oder ein solcher Text.
- **Paramsets**: Jeder Wert wird gegen die Beschreibung der CCU geprüft (bekannt, schreibbar, im Bereich).
- **Dateien**: Uploads gehen nur an einmalige URLs mit 128 Bit Zufall, die ein Administrator mit Admin-Token
  vorher angefordert hat. Zertifikate werden vor dem Speichern als Schlüsselpaar geprüft.
- **Skripte**: *Skript testen* führt beliebiges HM-Script aus, wie in der WebUI, und ist deshalb
  Administratoren mit Admin-Token vorbehalten.

## Netzwerk

- Der Server lauscht nur auf `127.0.0.1:8089` (Port: `WS_PORT`). Erreichbar ist er über lighttpd, also mit
  derselben Adresse, demselben Zertifikat und derselben Firewall wie die WebUI.
- Die Origin-Prüfung verhindert, dass eine fremde Webseite im selben Browser eine Verbindung aufbaut.
- Der Event-Server auf Port 9098 bindet nur an `127.0.0.1`, solange er auf der CCU läuft.
- Ohne Anmeldung erreichbar sind die Dateien der App, die Gerätebilder (wie in der WebUI) und zwei CGIs, die
  lighttpd selbst ausführt: `update-check.cgi` (neueste Version für die WebUI) und `status.cgi`.
- `status.cgi` sagt, ob der Server läuft. Läuft er nicht, gibt es eine einzige Log-Zeile zurück: die, mit der
  er seit dem letzten Start abgebrochen ist. Sonst nichts aus dem Log, denn darin stehen Benutzernamen,
  Adressen und Änderungen. Neu starten lässt sich der Server darüber nicht.

## Audit-Log

Jede Änderung über das Add-on landet in `/usr/local/etc/config/mui-audit.log`, eine JSON-Zeile pro Änderung:

```json
{"time":"2026-10-04T10:41:03Z","user":"Admin","action":"setDatapoint","target":"HmIP-RF.00151BE9A1C2D3:4.LEVEL","previous":"0","value":0.4,"result":"OK"}
```

- Auch **abgelehnte** Versuche (`FORBIDDEN`, `ELEVATION_REQUIRED` …) werden festgehalten.
- Ab 512 KiB wird die Datei nach `.1` verschoben; es bleiben höchstens etwa 1 MiB.
- Sie ist Teil des CCU-Backups.
- **Nie** im Log: Passwörter (auch SSH und SNMP), der Sicherheitsschlüssel, temporäre BidCos-Schlüssel, der
  KEY von HmIP-Geräten und die Schlüssel von LAN-Gateways. Skripte werden nach 200 Zeichen gekürzt.

## Ohne Anmeldung (`AUTH_MODE=none`)

> [!WARNING]
> Mit `AUTH_MODE=none` in `mui.conf` ist **jeder im Netz Administrator**. Nur für Netze, in denen das gewollt
> ist.

Was eine WebUI-Sitzung braucht, fragt trotzdem das Passwort des Benutzers `Admin` ab. Sitzungen und Abmelden
gibt es dann nicht.

## Was das Add-on nicht tut

- Es ändert keine Dateien der Firmware und keine WebUI-Seiten. Was es schreibt, schreibt auch die WebUI.
- Es öffnet keinen Port nach außen und baut keine Verbindung ins Internet auf, außer für Push (an die
  Push-Dienste der Browser), die Suche nach Updates (GitHub, OpenCCU bzw. eQ-3) und die Update-Prüfung von
  Add-ons.
- Es sammelt keine Daten.
