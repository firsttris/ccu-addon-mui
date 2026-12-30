export const SITE = 'https://firsttris.github.io/ccu-addon-mui';
export const REPO = 'https://github.com/firsttris/ccu-addon-mui';
export const LANGUAGES = { de: 'Deutsch', en: 'English' };

export const DESCRIPTION =
  'MUI, die moderne WebUI für Homematic CCU3 und OpenCCU: bedienen, einrichten, verknüpfen, programmieren. Live per WebSocket, als App installierbar.';

const DESCRIPTION_EN =
  'MUI, the modern WebUI for Homematic CCU3 and OpenCCU: control, set up, link and program. Live via WebSocket, installable as an app.';

/** MUI as a free application (https://schema.org/SoftwareApplication), on the start page */
const application = (lang: string, description: string, installation: string) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'MUI (ccu-addon-mui)',
  url: `${SITE}/`,
  description,
  applicationCategory: 'UtilitiesApplication',
  applicationSubCategory: 'Smart Home',
  operatingSystem: 'Homematic CCU3, OpenCCU, openccu-lite',
  inLanguage: lang,
  isAccessibleForFree: true,
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
  downloadUrl: `${REPO}/releases/latest`,
  installUrl: `${SITE}/${installation}`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
});

export const structuredData = {
  de: application('de', DESCRIPTION, 'installation.html'),
  en: application('en', DESCRIPTION_EN, 'installation.html'),
};
