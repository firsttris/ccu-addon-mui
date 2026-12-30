/**
 * Checks the built website; what is checked is in @speicherstadt/docs/check: links and anchors, the data for search
 * engines, noindex only on 404, Markdown left as text, the date under every page, no fonts from elsewhere. Here are the
 * rules only this project has.
 */
import { join } from 'node:path';
import { runCheck } from '@speicherstadt/docs/check';
import { LANGUAGES, SITE } from '../src/site.ts';

await runCheck(join(import.meta.dirname, '../dist'), {
  site: SITE,
  languages: Object.keys(LANGUAGES),
  required: [
    // The start page is the product page, and search engines learn what MUI is
    ['index.html', 'showcase-hero'],
    ['index.html', 'application/ld+json'],
    ['en/index.html', 'application/ld+json'],
    ['en/overview.html', `hreflang="de" href="${SITE}/overview.html"`],
  ],
});
