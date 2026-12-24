// Writes src/routeTree.gen.ts, which Vite otherwise makes when it first runs:
// `bun run typecheck` needs it in a fresh clone too.

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// The version the Vite plugin brings along, so both write the same
const require = createRequire(createRequire(import.meta.url).resolve('@tanstack/router-plugin/vite'));
const { Generator, getConfig } = require('@tanstack/router-generator');

const root = fileURLToPath(new URL('..', import.meta.url));
// As in vite.config.mts
const config = getConfig({ target: 'react', autoCodeSplitting: true }, root);
await new Generator({ config, root }).run();
