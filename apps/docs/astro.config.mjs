import { defineConfig } from 'astro/config';

// Local dev and tests serve from '/'. Production (Cloudflare Pages) builds with DOCS_BASE=/ and
// DOCS_SITE=https://ui.warlockcode.com; see .github/workflows/pages.yml.
export default defineConfig({
  output: 'static',
  site: process.env.DOCS_SITE ?? 'https://ui.warlockcode.com',
  base: process.env.DOCS_BASE ?? '/',
});
