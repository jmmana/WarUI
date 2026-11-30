import { defineConfig } from 'astro/config';

// Local dev and tests serve from '/'. The Pages workflow sets DOCS_BASE=/warui (https://jmmana.github.io/warui/).
// When ui.warlockcode.com is live, deploy with DOCS_BASE=/ and DOCS_SITE=https://ui.warlockcode.com.
export default defineConfig({
  output: 'static',
  site: process.env.DOCS_SITE ?? 'https://jmmana.github.io',
  base: process.env.DOCS_BASE ?? '/',
});
