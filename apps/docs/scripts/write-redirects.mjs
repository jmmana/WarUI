// Cloudflare Pages reads dist/_redirects; Astro does not emit underscore routes, so the endpoint
// src/pages/redirects-cf.txt.ts writes it under another name and this step renames it.
import { renameSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const from = fileURLToPath(new URL('redirects-cf.txt', dist));
if (existsSync(from))
  renameSync(from, fileURLToPath(new URL('_redirects', dist)));
