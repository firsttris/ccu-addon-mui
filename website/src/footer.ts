import type { DocsOptions } from '@speicherstadt/docs';
import { REPO } from './site.ts';

export const footer: DocsOptions['footer'] = {
  claim: {
    de: 'Die moderne WebUI für Homematic CCU3 und OpenCCU.',
    en: 'The modern WebUI for Homematic CCU3 and OpenCCU.',
  },
  columns: [
    {
      title: 'MUI',
      links: [
        { label: { de: 'Quellcode auf GitHub', en: 'Source code on GitHub' }, href: REPO },
        { label: { de: 'Neueste Version', en: 'Latest version' }, href: `${REPO}/releases/latest` },
      ],
    },
  ],
  legal: {
    text: { de: 'Lizenz AGPL-3.0', en: 'AGPL-3.0 license' },
    links: [],
    note: {
      de: 'Homematic und Homematic IP sind Marken der eQ-3 AG. Dieses Projekt steht in keiner Verbindung zu eQ-3 oder OpenCCU.',
      en: 'Homematic and Homematic IP are trademarks of eQ-3 AG. This project is not affiliated with eQ-3 or OpenCCU.',
    },
  },
};
