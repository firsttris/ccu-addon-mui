// docs/ as a website at https://firsttris.github.io/ccu-addon-mui/; most of it comes from @speicherstadt/docs
// (Speicherstadt/bausteine). .github/workflows/docs.yml publishes it.
import { docsConfig } from '@speicherstadt/docs';
import { defineConfig } from 'astro/config';
import { footer } from './src/footer.ts';
import { nav } from './src/nav.ts';
import { DESCRIPTION, LANGUAGES, REPO, SITE, structuredData } from './src/site.ts';

export default defineConfig(
  docsConfig({
    site: SITE,
    title: 'MUI · ccu-addon-mui',
    description: DESCRIPTION,
    languages: LANGUAGES,
    // The app's blue (--primary); as text 6.7:1 on white, 6.6:1 on black
    accent: { light: '#1d4ed8', dark: '#4f8ff7' },
    // Umlauts stay in the anchors (#die-geräteseite), as on GitHub
    anchors: 'unicode',
    repo: REPO,
    nav,
    footer,
    files: ['*.png', 'kacheln/*.webp', 'assets/*.{png,svg}'],
    pictures: 'screenshot*.png',
    previewImage: 'social-preview.png',
    structuredData,
    starlight: {
      logo: { src: '../docs/assets/icon.svg' },
      customCss: ['./src/styles/start.css'],
      // What the preview image shows (docs/social-preview.png, scripts/social-preview)
      head: [
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1280' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '640' } },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:alt',
            content:
              'MUI, die moderne WebUI für Homematic CCU3 und OpenCCU: Kacheln für Thermostate, Licht und Türen auf Tablet und Handy',
          },
        },
      ],
    },
  }),
);
