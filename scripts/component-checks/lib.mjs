// Shared helpers for the component weight checks (see CONTRIBUTING.md, "Component weight rules").
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
export const defaultSrc = join(repoRoot, 'packages/components/src');

/** Every file under `dir` that passes `keep`, as absolute paths, sorted. */
export function walk(dir, keep = () => true) {
  const out = [];
  const visit = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === 'dist') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) visit(p);
      else if (keep(p)) out.push(p);
    }
  };
  if (existsSync(dir) && statSync(dir).isDirectory()) visit(dir);
  return out.sort();
}

export const isTest = (p) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(p) || p.includes('/test-support/') || p.includes('/__fixtures__/');
export const isGenerated = (p) => /\.generated\.[jt]s$/.test(p) || /\/locales\//.test(p) || p.endsWith('.d.ts');
/** Production TypeScript sources (no tests, generated files or locale tables). */
export const isSource = (p) => /\.[cm]?ts$/.test(p) && !isTest(p) && !isGenerated(p);

/**
 * A file of nothing but `export ... from` keeps a published import path alive: it
 * holds no code of its own, so the feature-file rules do not apply to it.
 */
export const isCompatibilityPath = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .replace(/\bexport\s+(?:type\s+)?\{[^}]*\}\s*from\s*['"][^'"]+['"];?/g, '')
    .trim() === '';

export const read = (p) => readFileSync(p, 'utf8');
export const rel = (p, base = repoRoot) => relative(base, p).split('\\').join('/');
export { dirname, join, resolve };
