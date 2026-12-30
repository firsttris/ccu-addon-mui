---
description: >-
  Welche Homematic-Geräte MUI bedient, welche Kachel jedes bekommt, die generische Kachel für alle anderen und was noch fehlt.
---

# Geräteunterstützung

**Jedes Gerät, das deine CCU über HmIP, HmIP Wired, BidCos-RF oder BidCos-Wired kennt, kannst du mit dem
Add-on bedienen und einrichten.** Häufige Geräte haben eigene Kacheln, alle anderen eine
[generische Kachel](#generische-kachel).

## Zahlen

Von 535 Gerätetypen im Katalog der WebUI (`DEVDB.tcl` aus
[OpenCCU-Base](https://github.com/OpenCCU/OpenCCU-Base)) haben **454 von 472 bedienbaren (96 %)** eine eigene
Kachel für ihre Hauptfunktion.

| Familie | im Katalog | bedienbar | alle Kanäle mit eigener Kachel | Hauptfunktion mit eigener Kachel | nur generisch |
|---|---:|---:|---:|---:|---:|
| HomeMatic IP (Funk, inkl. ELV-SH) | 244 | 221 | 206 | 14 | 1 |
| HomeMatic IP Wired (HmIPW) | 38 | 36 | 36 | 0 | 0 |
| BidCos-RF (HM-) | 186 | 168 | 149 | 11 | 8 |
| BidCos-RF, ältere und OEM-Typen | 41 | 36 | 31 | 1 | 4 |
| BidCos-Wired (HMW-) | 15 | 11 | 6 | 0 | 5 |
| **Summe** | **524** | **472** | **428 (91 %)** | **26 (6 %)** | **18 (4 %)** |
| virtuelle Typen (VIR-) | 11 | nicht geprüft | | | |

> [!NOTE]
> BidCos-Wired braucht ein Wired-Gateway (HMW-LGW) und ist noch nicht an echter Hardware getestet.

<details>
<summary>Was die Spalten bedeuten</summary>

- **bedienbar:** mit Beschreibung und mindestens einem Kanal mit Werten. Nicht mitgezählt: Access Points,
  Repeater und Funkmodule ohne solchen Kanal, Typen ohne Beschreibung in OpenCCU (z. B. die -644-Dimmer,
  WS550) und die Wandtafeln HmIP(W)-WGD. Die Wandtafeln richtest du in den Geräteeinstellungen und
  Direktverknüpfungen ein.
- **alle Kanäle mit eigener Kachel:** jeder sichtbare Kanal.
- **Hauptfunktion mit eigener Kachel:** ein Nebenkanal ist generisch, z. B. das Display eines Wandthermostats.
- **nur generisch:** kein Kanal hat eine eigene Kachel, das Gerät ist trotzdem voll bedienbar.

„Eigene Kachel“ heißt nicht, dass sie jede Funktion des Geräts abdeckt. Mehrere Firmware-Versionen zählen
als ein Typ.

</details>

## Eigene Kacheln

Welche Kachel ein Kanal bekommt, entscheidet sein Kanaltyp. So reagieren sie auf Meldungen der CCU:

| Kachel | Kanaltypen und Beispielgeräte |
|---|---|
| **Thermostat**<br><img src="kacheln/thermostat.webp" width="284" loading="lazy" alt="Kachel Thermostat"> | `HEATING_CLIMATECONTROL_TRANSCEIVER`, `CLIMATECONTROL_RT_TRANSCEIVER`, `THERMALCONTROL_TRANSMIT`<br><br>**Beispiele:** HmIP-eTRV, -WTH, -STHD, -BWTH, HmIPW-STHD, HM-CC-RT-DN, HM-TC-IT-WM-W-EU |
| **Fußbodenheizung**<br><img src="kacheln/fussbodenheizung.webp" width="300" loading="lazy" alt="Kachel Fußbodenheizung"> | `CLIMATECONTROL_FLOOR_TRANSCEIVER`<br><br>**Beispiele:** HmIP-FALMOT-C12, HmIPW-FALMOT-C12 |
| **Licht und Schalter**<br><img src="kacheln/schalter.webp" width="162" loading="lazy" alt="Kachel Licht und Schalter"> | `SWITCH_VIRTUAL_RECEIVER`, `SWITCH`<br><br>**Beispiele:** HmIP-PS, -PSM, -BSM, -FSM, -FS6, HmIPW-DRS8, HM-LC-Sw1-FM |
| **Dimmer**<br><img src="kacheln/dimmer.webp" width="162" loading="lazy" alt="Kachel Dimmer"> | `DIMMER_VIRTUAL_RECEIVER`, `DIMMER`, `DUAL_WHITE_BRIGHTNESS`<br><br>**Beispiele:** HmIP-PDT, -BDT, -WUA, HmIPW-DRD3, HM-LC-Dim1T, HM-LC-DW-WM |
| **Farblicht**<br><img src="kacheln/farblicht.webp" width="300" loading="lazy" alt="Kachel Farblicht"> | `UNIVERSAL_LIGHT_RECEIVER`; bei BidCos `RGBW_COLOR` (Farbe oder Weiß), `RGBW_AUTOMATIC` (Farbprogramme wie Lagerfeuer, TV-Simulation), `DUAL_WHITE_COLOR` (Mischung beider Weiß)<br><br>**Beispiele:** HmIP-RGBW, -LSC, -DRG-DALI, HM-LC-RGBW-WM, HM-LC-DW-WM |
| **Rollladen und Jalousie**<br><img src="kacheln/rollladen.webp" width="300" loading="lazy" alt="Kachel Rollladen und Jalousie"> | `BLIND_VIRTUAL_RECEIVER`, `SHUTTER_VIRTUAL_RECEIVER`, `BLIND`, `JALOUSIE`<br><br>**Beispiele:** HmIP-BROLL, -FROLL, -BBL, -FBL, HmIPW-DRBL4, HM-LC-Bl1-FM, HM-LC-Ja1PBU-FM |
| **Fenster**<br><img src="kacheln/fenster.webp" width="284" loading="lazy" alt="Kachel Fenster"> | `SHUTTER_CONTACT`, `ROTARY_HANDLE_SENSOR`, `ROTARY_HANDLE_TRANSCEIVER`<br><br>**Beispiele:** HmIP-SWDO, -SCI, -SRH, HM-Sec-SCo, HM-Sec-RHS |
| **Fensterantrieb**<br><img src="kacheln/fensterantrieb.webp" width="284" loading="lazy" alt="Kachel Fensterantrieb"> | `WINDOW_DRIVE_RECEIVER`: öffnen, schließen, Stopp; `WINMATIC` zusätzlich verriegeln, `AKKU` mit Ladezustand<br><br>**Beispiele:** HmIP-MOD-WD-VK, HM-Sec-Win |
| **Türschloss**<br><img src="kacheln/tuerschloss.webp" width="300" loading="lazy" alt="Kachel Türschloss"> | `KEYMATIC`, `DOOR_LOCK_TRANSCEIVER`, `DOOR_LOCK_STATE_TRANSMITTER`<br><br>**Beispiele:** HM-Sec-Key, HmIP-DLD |
| **Garagentor**<br><img src="kacheln/garagentor.webp" width="300" loading="lazy" alt="Kachel Garagentor"> | `DOOR_RECEIVER`<br><br>**Beispiele:** HmIP-MOD-HO, -MOD-TM |
| **Rauchmelder**<br><img src="kacheln/rauchmelder.webp" width="284" loading="lazy" alt="Kachel Rauchmelder"> | `SMOKE_DETECTOR`<br><br>**Beispiele:** HmIP-SWSD, HM-Sec-SD-2 |
| **Bewegung und Präsenz**<br><img src="kacheln/bewegung.webp" width="284" loading="lazy" alt="Kachel Bewegung und Präsenz"> | `MOTION_DETECTOR`, `MOTIONDETECTOR_TRANSCEIVER`, `MOTIONDETECTOR_VIRTUAL_TRANSCEIVER`, `PRESENCEDETECTOR_TRANSCEIVER`<br><br>**Beispiele:** HmIP-SMI, -SMO, -SPI, HmIPW-SMI55, HM-Sen-MDIR-O |
| **Wassermelder**<br><img src="kacheln/wassermelder.webp" width="284" loading="lazy" alt="Kachel Wassermelder"> | `WATER_DETECTION_TRANSMITTER`, `WATERDETECTIONSENSOR`<br><br>**Beispiele:** HmIP-SWD, HM-Sec-WDS |
| **Sirene**<br><img src="kacheln/sirene.webp" width="284" loading="lazy" alt="Kachel Sirene"> | `ALARM_SWITCH_VIRTUAL_RECEIVER`<br><br>**Beispiele:** HmIP-ASIR, -ASIR-2, -ASIR-O |
| **Gong und MP3**<br><img src="kacheln/gong.webp" width="284" loading="lazy" alt="Kachel Gong und MP3"> | `ACOUSTIC_SIGNAL_VIRTUAL_RECEIVER`: Ton (Systemton oder Datei 1–252), Lautstärke, abspielen und stoppen; `SIGNAL_CHIME`, `SIGNAL_LED`: Gong und Blitzlicht (Melodien und Blinkmuster wählst du in Programmen)<br><br>**Beispiele:** HmIP-MP3P, HM-OU-CFM-Pl, -CFM-TW, -CF-Pl, -CM-PCB |
| **Zutritt**<br><img src="kacheln/zutritt.webp" width="284" loading="lazy" alt="Kachel Zutritt"> | `ACCESS_TRANSCEIVER` (eine Kachel je Gerät)<br><br>**Beispiele:** HmIP-WKP, -FWI |
| **Klima und Wetter**<br><img src="kacheln/klima.webp" width="284" loading="lazy" alt="Kachel Klima und Wetter"> | `CLIMATE_TRANSCEIVER`, `WEATHER_TRANSMIT`, `WEATHER`<br><br>**Beispiele:** HmIP-STHO, -SWO, HM-WDS10-TH-O, HM-WDS100 |
| **Regen**<br><img src="kacheln/regen.webp" width="284" loading="lazy" alt="Kachel Regen"> | `RAIN_DETECTION_TRANSMITTER`: Regen, Heizung, Temperatur; `RAINDETECTOR` (Regen), seine Heizung `RAINDETECTOR_HEAT` als Schalter<br><br>**Beispiele:** HmIP-SRD, HM-Sen-RD-O |
| **Helligkeit**<br><img src="kacheln/helligkeit.webp" width="284" loading="lazy" alt="Kachel Helligkeit"> | `BRIGHTNESS_TRANSMITTER`, `LUXMETER`: aktuell, Durchschnitt, Minimum, Maximum<br><br>**Beispiele:** HmIP-SLO, HM-Sen-LI-O |
| **CO₂**<br><img src="kacheln/co2.webp" width="284" loading="lazy" alt="Kachel CO₂"> | `CARBON_DIOXIDE_RECEIVER` (ppm, bewertet nach Umweltbundesamt), `SENSOR_FOR_CARBON_DIOXIDE` (Stufe)<br><br>**Beispiele:** HmIP-SCTH230, HM-CC-SCD |
| **Feinstaub**<br><img src="kacheln/feinstaub.webp" width="284" loading="lazy" alt="Kachel Feinstaub"> | `TEMP_HUMIDITY_PARTICULATE_MATTER_TRANSMITTER`: PM2.5 (bewertet nach dem Europäischen Luftqualitätsindex), PM10, Partikelgröße, Temperatur, Luftfeuchte<br><br>**Beispiele:** HmIP-SFD |
| **Bodenfeuchte**<br><img src="kacheln/bodenfeuchte.webp" width="284" loading="lazy" alt="Kachel Bodenfeuchte"> | `SOIL_MOISTURE_TRANSMITTER`: Feuchte, Bodentemperatur<br><br>**Beispiele:** ELV-SH-SMSI |
| **Erschütterung und Neigung**<br><img src="kacheln/erschuetterung.webp" width="284" loading="lazy" alt="Kachel Erschütterung und Neigung"> | `ACCELERATION_TRANSCEIVER`, je nach Betriebsart Erschütterung, Lage oder Neigung; an Tor oder Klappe auch [*Offen* und *Geschlossen*](einrichten.md#die-geräteseite)<br><br>**Beispiele:** HmIP-SAM, -STV, ELV-SH-CTV, -TACO |
| **Netzausfall**<br><img src="kacheln/netzausfall.webp" width="284" loading="lazy" alt="Kachel Netzausfall"> | `POWER_MAINS_TRANSMITTER`<br><br>**Beispiele:** HmIP-PMFS |
| **Bewässerung**<br><img src="kacheln/bewaesserung.webp" width="284" loading="lazy" alt="Kachel Bewässerung"> | `WATER_SWITCH_VIRTUAL_RECEIVER`: Ventil auf und zu, mit `ON_TIME` auch für 10, 30 oder 60 Minuten; `FLOW_METER_TRANSMITTER`: Durchfluss, Menge seit dem Öffnen, Gesamtmenge<br><br>**Beispiele:** HmIP-WSM, ELV-SH-WSM |
| **Wasserschutz**<br><img src="kacheln/wasserschutz.webp" width="284" loading="lazy" alt="Kachel Wasserschutz"> | `VALVE_ACTUATOR_RECEIVER` (Absperrventil), `WATER_FLOW_TRANSMITTER`, `WATER_PRESSURE_TRANSMITTER`<br><br>**Beispiele:** HmIP-WSS |
| **Taster**<br><img src="kacheln/taster.webp" width="284" loading="lazy" alt="Kachel Taster"> | `KEY_TRANSCEIVER`, `KEY`, `VIRTUAL_KEY` (eine Kachel je Gerät)<br><br>**Beispiele:** HmIP-WRC2, -WRC6, -BRC2, HM-PB-2-WM55, Fernbedienungen |
| **Eingang**<br><img src="kacheln/eingang.webp" width="284" loading="lazy" alt="Kachel Eingang"> | `MULTI_MODE_INPUT_TRANSMITTER`, je nach Betriebsart Taster, Schalter, Kontakt oder Level<br><br>**Beispiele:** HmIP-FCI1, -FCI6, -DSD-PCB, die Eingänge von HmIP-BSL, -DRSI4, HmIPW-DRI16 |
| **Energiezähler**<br><img src="kacheln/energiezaehler.webp" width="284" loading="lazy" alt="Kachel Energiezähler"><br><img src="kacheln/gaszaehler.webp" width="284" loading="lazy" alt="Kachel Energiezähler"> | `ENERGIE_METER_TRANSMITTER`, `POWERMETER` (eine Kachel je Gerät)<br><br>**Beispiele:** HmIP-ESI, HmIP-PSM, HM-ES-PMSw1 |
| **Access Point / Bus**<br><img src="kacheln/accesspoint.webp" width="284" loading="lazy" alt="Kachel Access Point / Bus"> | `ACCESSPOINT_GENERIC_RECEIVER` (eine Kachel je Gerät)<br><br>**Beispiele:** HmIPW-DRAP |

Außerdem haben u. a. Servos, Displays (HmIP-WRCD, HM-RC-19), Entfernungs-, Füllstand- und
Durchgangssensoren, der Zählersensor HM-ES-TX-WM sowie Tür- und Schlosszustand eigene Kacheln.

- **Eingänge** zeigen je nach eingestellter Betriebsart Tastendruck, offen oder geschlossen, oder den Wert.
  Bedienen lassen sie sich nicht, wie in der WebUI.
- **Ohne Kachel** bleiben Wartungskanäle (Batterie und Erreichbarkeit stehen an der Kachel), Kanäle ohne Werte,
  Rohwerte von Wochenprogrammen und bei HmIP die Statuskanäle (`*_TRANSMITTER`) neben ihrem virtuellen Empfänger.

## Generische Kachel

Für alles ohne eigene Kachel baut das Add-on eine aus den Werten, die die CCU für den Kanal meldet:

<img src="kacheln/generisch.webp" width="284" loading="lazy" alt="Generische Kachel">

| Art des Werts | Element |
|---|---|
| Ein/Aus (`BOOL`) | Schalter, nur lesbar: Anzeige |
| Aktion (`ACTION`) | Knopf |
| Werte-Liste (`ENUM`) | Auswahl |
| Zahl (`FLOAT`, `INTEGER`) | Eingabefeld mit Einheit und Grenzen, Prozent als 0–100 % |
| Sonderwerte (z. B. „nicht verwendet“) | Text |

Kann ein Gerät in der WebUI mehr, führt *In alter WebUI öffnen* dorthin. Einstellungen mit passenden
Bedienelementen hat **jedes** Gerät, siehe [Einrichten](einrichten.md#die-geräteseite).

## Was noch fehlt

Diese Gerätetypen haben noch nicht für alles eine eigene Kachel. Über die generische Kachel sind sie voll
bedienbar.

<details>
<summary>Nur generisch (18)</summary>

| Gerätetyp | Kanaltyp |
|---|---|
| HM-SwI-3-FM und OEM-Varianten | `SWITCH_INTERFACE` |
| HM-CC-VD und OEM-Variante | `CLIMATECONTROL_VENT_DRIVE` |
| HM-Sec-Sir-WM | `ARMING`, `SWITCH_PANIC`, `SWITCH_SENSOR` |
| HM-Sec-TiS, HM-Sec-SFA-SM, HM-Sen-EP, HM-LC-DDC1-PCB, HM-Dis-TD-T | je ein eigener Kanaltyp |
| HmIP-STE2-PCB | `COND_SWITCH_TRANSMITTER_TEMPERATURE` |
| HMW-IO-12-FM, -IO-4-FM, -IO-12-Sw14-DR, -Sen-SC-12-FM/-DR | Ein- und Ausgänge (BidCos-Wired) |
| 263 149/263 150 (OEM) | `ACTOR_SECURITY`, `ACTOR_WINDOW`, `SENSOR_WINDOW` |

</details>

<details>
<summary>Hauptfunktion mit eigener Kachel, ein Nebenkanal generisch (26)</summary>

| Gerätetyp | generischer Nebenkanal |
|---|---|
| HM-ES-PMSw1 (8 Varianten) | Schwellwerte `CONDITION_POWER/CURRENT/VOLTAGE/FREQUENCY` |
| HmIP-SWO-B, -SWO-PL, -SWO-PR, HmIP-SFD | Schwellwert `COND_SWITCH_TRANSMITTER_TEMPERATURE` |
| HM-CC-TC und OEM-Variante | `CLIMATECONTROL_REGULATOR` |
| HmIP-FDC, -FLC | `SWITCH_TRANSCEIVER` |
| HmIP-MOD-TM, -MOD-HO | `SIMPLE_SWITCH_RECEIVER` |
| HmIP-ASIR, -ASIR-B1 | Statuskanal `SWITCH_TRANSMITTER` |
| HmIP-WRCR | Drehregler `ROTARY_CONTROL_TRANSCEIVER` |
| HmIP-MIOB, -MIO16-PCB | analoge Ein- und Ausgänge |
| HM-TC-IT-WM-W-EU, HM-MOD-EM-8Bit, ELV-SH-BM-S | je ein Nebenkanal |

</details>

## Ein Gerät fehlt oder sieht falsch aus?

Am meisten hilft ein Export der Gerätedaten deiner CCU:

```bash
bun run export:ccu -- -o ../fixtures/meine-ccu.json -anonymize
```

Er liest nur (Räume, Kanäle, Gerätebeschreibungen) und ersetzt Namen durch Platzhalter. Daraus lässt sich
[eine Kachel entwickeln](entwicklung.md#eine-kachel-für-ein-neues-gerät).
