// @vitest-environment node

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const dir = join(root, 'packages/components/src/components/toast/');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

/** Module specifiers of real import and export statements (not text inside strings). */
function specifiers(text: string): string[] {
  const file = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  for (const node of file.statements)
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    )
      found.push(node.moduleSpecifier.text);
  return found;
}

const sources = readdirSync(dir)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => [file, readFileSync(join(dir, file), 'utf8')] as const);

describe('WarToast source guarantees', () => {
  it('never evaluates dynamic code or writes unsanitised HTML', () => {
    for (const [file, text] of sources)
      expect(text, file).not.toMatch(
        /\beval\(|new Function\(|\binnerHTML\s*=|unsafeHTML|document\.write\(/,
      );
  });

  it('writes no style attribute from markup, which a strict CSP blocks', () => {
    for (const [file, text] of sources)
      expect(text, file).not.toMatch(/\sstyle="|\sstyle=\$\{/);
  });

  it('sends nothing over the network and has no telemetry', () => {
    const banned =
      /\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|new EventSource|navigator\.connection/;
    for (const [file, text] of sources) expect(text, file).not.toMatch(banned);
  });

  it('imports no package outside WarUI, so there is nothing third-party to audit', () => {
    for (const [file, text] of sources)
      for (const target of specifiers(text))
        expect(
          target.startsWith('.') ||
            target.startsWith('lit') ||
            target.startsWith('@warlockcode/'),
          `${file} imports ${target}`,
        ).toBe(true);
  });
});

describe('WarToast governance facts match the repository', () => {
  it('is Apache-2.0 in the licence file and in package.json', () => {
    expect(read('LICENSE')).toContain('Apache License');
    expect(JSON.parse(read('packages/components/package.json'))).toMatchObject({
      license: 'Apache-2.0',
    });
  });

  it('lists only dependencies the toast sources really import', () => {
    const imported = new Set(
      sources.flatMap(([, text]) =>
        specifiers(text)
          .filter((name) => !name.startsWith('.'))
          .map((name) =>
            name
              .split('/')
              .slice(0, name.startsWith('@') ? 2 : 1)
              .join('/'),
          ),
      ),
    );
    const governance = read(
      'packages/components/src/components/toast/toast-governance.ts',
    );
    for (const name of imported)
      expect(governance, name).toContain(`'${name}'`);
  });

  it('points every threat mitigation at an existing docs example', () => {
    const governance = read(
      'packages/components/src/components/toast/toast-governance.ts',
    );
    const ids = new Set(
      [...governance.matchAll(/featureId: '(TOAS-A\d\d-F\d\d)'/g)].map(
        (m) => m[1]!,
      ),
    );
    const examples = new Set(
      readdirSync(join(root, 'apps/docs/src/examples/toast')).map((f) =>
        f.slice(0, -3),
      ),
    );
    for (const id of ids) expect(examples.has(id), id).toBe(true);
  });
});

describe('toast motion is compositor-only', () => {
  const css = readFileSync(join(dir, 'war-toaster.ts'), 'utf8');
  it('never animates layout properties in transitions or keyframes', () => {
    const layout =
      /\b(width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*|inline-size|block-size|inset[\w-]*)\b/;
    for (const match of css.matchAll(/transition:\s*([^;]*);/g)) {
      const names = match[1]!
        .split(',')
        .map((part) => part.trim().split(/\s+/)[0]!);
      for (const name of names) expect(name).not.toMatch(layout);
    }
    for (const match of css.matchAll(/@keyframes\s+[\w-]+\s*\{([^]*?)\}\s*\}/g))
      expect(match[1]).not.toMatch(layout);
  });
  it('sets will-change only for entering and exiting states', () => {
    const lines = [...css.matchAll(/([^{}]*)\{[^{}]*will-change[^{}]*\}/g)].map(
      (m) => m[1]!,
    );
    expect(lines.length).toBeGreaterThan(0);
    for (const selector of lines)
      expect(selector).toMatch(/data-state='(entering|exiting)'/);
  });
});
