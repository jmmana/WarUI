// @vitest-environment node
import { expect, it } from 'vitest';

interface FsLike {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
}

// The package has no Node type definitions, so the module is loaded dynamically.
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

const dir = decodeURIComponent(new URL('.', import.meta.url).pathname);
const sources: (readonly [string, string])[] = fs
  .readdirSync(dir)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => [file, fs.readFileSync(`${dir}${file}`, 'utf8')] as const);

it('SKEL-A09-F08 makes no network calls in any skeleton source', () => {
  expect(sources.length).toBeGreaterThan(0);
  const banned =
    /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b\s*[(.]|new\s+(WebSocket|XMLHttpRequest|EventSource)/;
  for (const [file, text] of sources) {
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect([file, banned.test(code)]).toEqual([file, false]);
  }
});

it('SKEL-A09-F08 imports only first-party modules and lit, with no license or feature gate', () => {
  for (const [file, text] of sources) {
    for (const [, spec = ''] of text.matchAll(/from\s+'([^']+)'/g)) {
      const allowed =
        spec.startsWith('.') ||
        spec === 'lit' ||
        spec === '@warlockcode/warui-core' ||
        spec.startsWith('@warlockcode/warui-core/') ||
        spec.startsWith('lit/');
      expect([file, spec, allowed]).toEqual([file, spec, true]);
    }
    expect(text).not.toMatch(/license[-_ ]?key|licenseKey|isLicensed/i);
  }
});

it('SKEL-A09-F08 ships under Apache-2.0', () => {
  const pkg = JSON.parse(
    fs.readFileSync(`${dir}../../../package.json`, 'utf8'),
  ) as { license: string };
  expect(pkg.license).toBe('Apache-2.0');
});
