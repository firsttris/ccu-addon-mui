import type { Nav } from '@speicherstadt/docs';

/**
 * The sidebar: file without .md, then its German and English name, also the title of a page without its own `title:`.
 * A new page in docs/ is added here.
 */
export const nav: Nav = [
  ['index', 'Start', 'Start'],
  ['overview', 'Übersicht', 'Overview'],
  {
    label: ['Für Anwender', 'For users'],
    items: [
      ['installation', 'Installation', 'Installation'],
      ['bedienung', 'Bedienung', 'Using MUI'],
      ['einrichten', 'Einrichten', 'Setting up'],
      ['geraete', 'Geräteunterstützung', 'Device support'],
      ['vergleich-ccu3', 'Vergleich mit der CCU3-WebUI', 'Comparison with the CCU3 WebUI'],
    ],
  },
  {
    label: ['Hintergrund', 'Background'],
    items: [
      ['architektur', 'Architektur', 'Architecture'],
      ['protokoll', 'API: WebSocket-Protokoll', 'API: WebSocket protocol'],
      ['sicherheit', 'Sicherheit', 'Security'],
      ['tests', 'Tests', 'Tests'],
      ['entwicklung', 'Entwicklung', 'Development'],
    ],
  },
];
