---
title: Die moderne WebUI für Homematic CCU3 und OpenCCU
description: >-
  MUI ist die moderne WebUI für Homematic CCU3, OpenCCU und openccu-lite: bedienen, einrichten,
  verknüpfen und programmieren, live per WebSocket und auf jedem Gerät. Ein Add-on, das auf der
  Zentrale selbst läuft, als App installierbar.
hide:
  - navigation
  - toc
---

<!-- Die Seite zum Weitergeben: was MUI kann, in Bildern. Installation und Details stehen auf den
     verlinkten Seiten; die Bilder kommen aus bun run docs:screenshots (entwicklung.md). -->

<div class="showcase-hero" markdown>

<p class="showcase-kicker">Add-on für Homematic CCU3 und OpenCCU</p>

# Hol deine CCU in die Zukunft.

<p class="showcase-claim">Bedienen, einrichten, verknüpfen und programmieren, live und auf jedem Gerät.
MUI ersetzt die alte WebUI im Alltag und läuft auf der Zentrale selbst, ohne zusätzlichen Server.</p>

[Installieren](installation.md){ .md-button .md-button--primary } [Quellcode auf GitHub](https://github.com/firsttris/ccu-addon-mui){ .md-button }

<p class="showcase-hinweis" markdown>Kostenlos, Open Source, die WebUI bleibt daneben erreichbar. [Alle Seiten im Überblick](overview.md)</p>

</div>

<div class="showcase-shot showcase-shot--hero" markdown>
![Alle Geräte auf dem Tablet mit Thermostaten, Fußbodenheizung und Lichtern, dazu Wohnzimmer und Heizungsraum auf zwei Handys](screenshot-hero.png){ width="1800" height="1000" }
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Bedienen</span>

## Kacheln, die zeigen, was los ist

Räume, Gewerke, Favoriten und *Alle Geräte* mit Kennzahlen oben. Die Lampe leuchtet, der Rollladen
fährt, das Fenster steht offen; jedes andere Gerät bekommt eine Kachel aus seiner Gerätebeschreibung.
Anordnen per Drag & Drop, auf allen Geräten gleich.

[Bedienung](bedienung.md#räume-gewerke-favoriten-und-alle-geräte)
</div>
<div class="showcase-shot" markdown>
![Alle Geräte auf dem Tablet: Kennzahlen, Thermostate, Fußbodenheizung und Lichter als Kacheln](screenshot-tablet.png){ width="1180" height="820" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Benachrichtigungsregeln</span>

## „Fenster seit 15 Minuten offen und kalt“

Regeln aus Vorlagen wie *Fenster lange offen*, *Wasser erkannt* oder *Tür nachts geöffnet*, ohne
Programm in der CCU und ohne E-Mail-Add-on. Alarme und Servicemeldungen kommen als Push aufs Handy.

[Benachrichtigungsregeln](bedienung.md#benachrichtigungsregeln)
</div>
<div class="showcase-shot" markdown>
![Benachrichtigungsregeln: Vorlagen, eine Regel für das lange offene Badfenster bei unter 18 °C und eine für die Haustür nachts](screenshot-regeln.png){ width="1024" height="768" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Diagramme</span>

## Jeder Datenpunkt, ohne microSD-Karte

Jeder Datenpunkt und jede Systemvariable über die Zeit, mit Zoom, Statistik, Kosten für Energiezähler
und CSV-Export, auch als Kachel im Raum.

[Diagramme](bedienung.md#diagramme)
</div>
<div class="showcase-shot" markdown>
![Diagramm mit Temperatur und Luftfeuchte über eine Woche](screenshot-diagramme.png){ width="1280" height="800" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Geräte-Gesundheit</span>

## Die leere Batterie, bevor das Gerät schweigt

Batteriespannung mit Abschaltgrenze, Empfang in beide Richtungen, letzte Meldung und Erreichbarkeit
aller Geräte auf einer Seite, die dringendsten oben.

[Geräte-Gesundheit](bedienung.md#geräte-gesundheit)
</div>
<div class="showcase-shot" markdown>
![Geräte-Gesundheit: nicht erreichbar, Batterie leer, Batterie bald leer und schlechter Empfang gezählt, darunter die Geräte mit Spannung, Empfang und letzter Meldung](screenshot-gesundheit.png){ width="1024" height="768" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Heizen</span>

## Das Wochenprogramm als Zeitleiste

Thermostat mit Drehregler, Boost und Modi; das Wochenprogramm als Zeitleiste für jeden Tag, mit
Kopieren auf die Werktage. Heizgruppen legst du direkt in MUI an und änderst sie dort.

[Heizen](bedienung.md#heizen) · [Heizgruppen](einrichten.md#heizgruppen)
</div>
<div class="showcase-shot" markdown>
![Wochenprogramm eines Thermostats als Zeitleiste für jeden Tag](screenshot-wochenprogramm.png){ width="1280" height="860" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Direktverknüpfungen</span>

## Wer steuert wen

Verknüpfungen mit Gerätebildern und Räumen, dieselben 722 Vorlagen wie in der WebUI (etwa
*Treppenhauslicht*) und ein Expertenmodus mit allen Parametern.

[Direktverknüpfungen](einrichten.md#direktverknüpfungen)
</div>
<div class="showcase-shot" markdown>
![Direktverknüpfung von einem Taster auf einen Dimmer mit der Vorlage Dimmer ein/aus und heller/dunkler und ihren Parametern](screenshot-verknuepfung.png){ width="1280" height="1060" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Programme</span>

## Wenn, Sonst wenn, Sonst

Programme wie in der WebUI, mit allen Zeitsteuerungen und Astro-Zeiten, dazu Systemvariablen,
virtuelle Taster, Systemprotokoll und ein Skript-Test mit Syntaxprüfung und Ausgabe.

[Programme](einrichten.md#programme)
</div>
<div class="showcase-shot" markdown>
![Programm-Editor mit Wenn-Bedingungen aus Zeit und Systemvariable](screenshot-programm.png){ width="1280" height="780" loading="lazy" }
</div>
</div>

<div class="showcase-center" markdown>

<span class="showcase-kicker">Auf dem Handy</span>

## Für Hand und Wand gemacht

<p class="showcase-claim">Gesten statt Formulare, hell oder dunkel, als App auf dem Startbildschirm;
per Wischen zum nächsten Raum.</p>

</div>

<div class="showcase-cards showcase-cards--handy" markdown>
<div markdown>
![Licht, Farblicht und Fenster auf dem Handy](screenshot-handy-licht.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Rollläden auf dem Handy](screenshot-handy-rollladen.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Türschloss mit Zieh-Geste auf dem Handy](screenshot-handy-tuer.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Melder, Sirene und Zutritt auf dem Handy](screenshot-handy-sicherheit.png){ width="390" height="844" loading="lazy" }
</div>
</div>

<div class="showcase-center" markdown>

## Und warum MUI?

<p class="showcase-claim">Für den Alltag musst du die alte WebUI nicht mehr öffnen.</p>

</div>

<div class="showcase-cards showcase-cards--sechs" markdown>
<div markdown>
**Live statt Abfrage**

Jede Änderung kommt per WebSocket in Millisekunden auf jedem offenen Gerät an. [Architektur](architektur.md)
</div>
<div markdown>
**Fast die ganze WebUI**

64 der 66 Funktionen, alle 472 Gerätetypen bedienbar. [Vergleich](vergleich-ccu3.md)
</div>
<div markdown>
**Auf der Zentrale**

Ein statisches Go-Binary mit rund 15 MB RAM, ohne zusätzlichen Server.
</div>
<div markdown>
**Genauso sicher**

Anmeldung mit den Benutzern der CCU, Admin-Rechte auf Zeit, Audit-Log jeder Änderung. [Sicherheit](sicherheit.md)
</div>
<div markdown>
**Nichts verändert**

Die WebUI bleibt erreichbar; wer MUI deinstalliert, hat die Zentrale wie vorher.
</div>
<div markdown>
**Open Source**

AGPL-3.0, mit dokumentierter [WebSocket-API](protokoll.md). [Entwicklung](entwicklung.md)
</div>
</div>

<div class="showcase-hero" markdown>

## Deine CCU. <span class="showcase-akzent">Wie eine App.</span>

<p class="showcase-claim">Das Archiv von der Releases-Seite laden, in der WebUI unter Einstellungen →
Systemsteuerung → Zusatzsoftware installieren, dann öffnen:</p>

```text
http://<IP-der-CCU>/addons/mui
```

[Installieren](installation.md){ .md-button .md-button--primary } [Neueste Version](https://github.com/firsttris/ccu-addon-mui/releases/latest){ .md-button }

</div>
