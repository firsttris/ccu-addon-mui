---
title: The modern WebUI for Homematic CCU3 and OpenCCU
description: >-
  MUI is the modern WebUI for Homematic CCU3, OpenCCU and openccu-lite: control, set up, link and program,
  live via WebSocket on every device. An add-on that runs on the control unit itself, installable as an app.
hide:
  - navigation
  - toc
---

<!-- The page to pass on: what MUI can do, in pictures. Installation and details are on the linked pages;
     the pictures come from bun run docs:screenshots (entwicklung.md). -->

<div class="showcase-hero" markdown>

<p class="showcase-kicker">Add-on for Homematic CCU3 and OpenCCU</p>

# Bring your CCU into the future. { #hol-deine-ccu-in-die-zukunft }

<p class="showcase-claim">Control, set up, link and program, live and on every device.
MUI replaces the old WebUI in everyday use and runs on the control unit itself, without an extra server.</p>

[Install](../installation.md){ .md-button .md-button--primary } [Source code on GitHub](https://github.com/firsttris/ccu-addon-mui){ .md-button }

<p class="showcase-hinweis" markdown>Free, open source, and the WebUI stays available next to it. [All pages at a glance](overview.md)</p>

</div>

<div class="showcase-shot showcase-shot--hero" markdown>
![All devices on a tablet with thermostats, floor heating and lights, plus living room and boiler room on two phones](../screenshot-hero.png){ width="1800" height="1000" }
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Control</span>

## Tiles that show what is going on { #kacheln-die-zeigen-was-los-ist }

Rooms, trades, favorites and *All devices* with key figures on top. The lamp glows, the shutter moves,
the window stands open; every other device gets a tile built from its device description.
Arrange by drag & drop, the same on all devices.

[Using MUI](../bedienung.md#räume-gewerke-favoriten-und-alle-geräte)
</div>
<div class="showcase-shot" markdown>
![All devices on a tablet: key figures, thermostats, floor heating and lights as tiles](../screenshot-tablet.png){ width="1180" height="820" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Notification rules</span>

## “Window open for 15 minutes and cold” { #fenster-seit-15-minuten-offen-und-kalt }

Rules from templates such as *Window open for long*, *Water detected* or *Door opened at night*, without a
program on the CCU and without an email add-on. Alarms and service messages arrive on your phone as push.

[Notification rules](../bedienung.md#benachrichtigungsregeln)
</div>
<div class="showcase-shot" markdown>
![Notification rules: templates, a rule for the bathroom window open for long below 18 °C and one for the front door at night](../screenshot-regeln.png){ width="1024" height="768" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Diagrams</span>

## Every data point, without a microSD card { #jeder-datenpunkt-ohne-microsd-karte }

Every data point and every system variable over time, with zoom, statistics, costs for energy meters and
CSV export, also as a tile in a room.

[Diagrams](../bedienung.md#diagramme)
</div>
<div class="showcase-shot" markdown>
![Diagram with temperature and humidity over one week](../screenshot-diagramme.png){ width="1280" height="800" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Device health</span>

<h2 id="die-leere-batterie-bevor-das-gerät-schweigt">The empty battery, before the device goes silent</h2>

Battery voltage with cut-off limit, reception in both directions, last report and reachability of all
devices on one page, the most urgent on top.

[Device health](../bedienung.md#geräte-gesundheit)
</div>
<div class="showcase-shot" markdown>
![Device health: counts of unreachable, battery empty, battery nearly empty and poor reception, below them the devices with voltage, reception and last report](../screenshot-gesundheit.png){ width="1024" height="768" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Heating</span>

## The weekly program as a timeline { #das-wochenprogramm-als-zeitleiste }

Thermostat with a rotary control, boost and modes; the weekly program as a timeline for each day, with
copying to the weekdays. You create and change heating groups right in MUI.

[Heating](../bedienung.md#heizen) · [Heating groups](../einrichten.md#heizgruppen)
</div>
<div class="showcase-shot" markdown>
![Weekly program of a thermostat as a timeline for each day](../screenshot-wochenprogramm.png){ width="1280" height="860" loading="lazy" }
</div>
</div>

<div class="showcase-feature showcase-feature--flip" markdown>
<div markdown>
<span class="showcase-kicker">Direct links</span>

## Who controls whom { #wer-steuert-wen }

Links with device pictures and rooms, the same templates as in the WebUI (for example the staircase
light) and an expert mode with all parameters.

[Direct links](../einrichten.md#direktverknüpfungen)
</div>
<div class="showcase-shot" markdown>
![Direct link from a button to a dimmer with the template for on/off and brighter/darker and its parameters](../screenshot-verknuepfung.png){ width="1280" height="1060" loading="lazy" }
</div>
</div>

<div class="showcase-feature" markdown>
<div markdown>
<span class="showcase-kicker">Programs</span>

## If, else if, else { #wenn-sonst-wenn-sonst }

Programs as in the WebUI, with all time controls and astro times, plus system variables, virtual keys,
system protocol and a script test with syntax check and output.

[Programs](../einrichten.md#programme)
</div>
<div class="showcase-shot" markdown>
![Program editor with if conditions from time and system variable](../screenshot-programm.png){ width="1280" height="780" loading="lazy" }
</div>
</div>

<div class="showcase-center" markdown>

<span class="showcase-kicker">On the phone</span>

<h2 id="für-hand-und-wand-gemacht">Made for hand and wall</h2>

<p class="showcase-claim">Gestures instead of forms, light or dark, as an app on your home screen;
swipe to the next room.</p>

</div>

<div class="showcase-cards showcase-cards--handy" markdown>
<div markdown>
![Light, color light and windows on a phone](../screenshot-handy-licht.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Shutters on a phone](../screenshot-handy-rollladen.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Door lock with drag gesture on a phone](../screenshot-handy-tuer.png){ width="390" height="844" loading="lazy" }
</div>
<div markdown>
![Detectors, siren and access on a phone](../screenshot-handy-sicherheit.png){ width="390" height="844" loading="lazy" }
</div>
</div>

<div class="showcase-center" markdown>

## And why MUI? { #und-warum-mui }

<p class="showcase-claim">For everyday use you no longer need to open the old WebUI.</p>

</div>

<div class="showcase-cards showcase-cards--sechs" markdown>
<div markdown>
**Live instead of polling**

Every change reaches every open device via WebSocket within milliseconds. [Architecture](../architektur.md)
</div>
<div markdown>
**Almost the whole WebUI**

64 of the 66 functions, all 472 device types can be operated. [Comparison](../vergleich-ccu3.md)
</div>
<div markdown>
**On the control unit**

A static Go binary using about 15 MB of RAM, without an extra server.
</div>
<div markdown>
**Just as secure**

Log in with the users of the CCU, admin rights for a limited time, audit log of every change. [Security](../sicherheit.md)
</div>
<div markdown>
**Nothing changed**

The WebUI stays available; uninstall MUI and your control unit is as before.
</div>
<div markdown>
**Open Source**

AGPL-3.0, with a documented [WebSocket API](../protokoll.md). [Development](../entwicklung.md)
</div>
</div>

<div class="showcase-hero" markdown>

## Your CCU. <span class="showcase-akzent">Like an app.</span> { #deine-ccu-wie-eine-app }

<p class="showcase-claim">Download the archive from the releases page, install it in the WebUI under Settings →
Control panel → Additional software, then open:</p>

```text
http://<IP-of-the-CCU>/addons/mui
```

[Install](../installation.md){ .md-button .md-button--primary } [Latest version](https://github.com/firsttris/ccu-addon-mui/releases/latest){ .md-button }

</div>
