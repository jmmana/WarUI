import { defineConfig } from 'astro/config';

// Served from GitHub Pages at https://jmmana.github.io/warui/ until ui.warlockcode.com points here.
// Set DOCS_BASE=/ and DOCS_SITE=https://ui.warlockcode.com when the custom domain is live.
export default defineConfig({
  output: 'static',
  site: process.env.DOCS_SITE ?? 'https://jmmana.github.io',
  base: process.env.DOCS_BASE ?? '/warui',
});
