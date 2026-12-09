// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps WarGrid defaults independent of externally hosted services and assets', () => {
  const cwd = fileURLToPath(new URL('.', import.meta.url));
  const files = globSync('**/*.ts', {
    cwd,
    exclude: ['**/*.test.ts', '**/*.test-d.ts'],
  });
  const prefixes = [
    'http://schemas.openxmlformats.org/',
    'http://www.w3.org/1999/xhtml',
    // SVG namespace name for the renderer's sort icons; an identifier, never fetched.
    'http://www.w3.org/2000/svg',
    // XMP metadata namespace names in PDF export; identifiers, never fetched.
    'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
    'http://purl.org/dc/elements/1.1/',
    'http://ns.adobe.com/pdf/1.3/',
  ];
  const hits: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(new URL(file, import.meta.url), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    function scan(node: ts.Node): void {
      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
        for (const [url] of node.text.matchAll(/https?:\/\/[^\s"'\x60<>]*/gu)) {
          if (
            url !== 'https://' &&
            !prefixes.some((prefix) => url.startsWith(prefix))
          ) {
            hits.push(`${file}: ${url}`);
          }
        }
      }
      ts.forEachChild(node, scan);
    }
    scan(source);
  }
  expect(hits).toEqual([]);
});
