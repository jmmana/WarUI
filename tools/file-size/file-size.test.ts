import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as baselineTool from './baseline.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as lib from './lib.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as run from './run.mjs';

const lines = (count: number) => Array.from({ length: count }, (_, i) => `// ${i}`).join('\n') + '\n';
const bigFunction = (name: string, body: number) =>
  `function ${name}() {\n${'  void 0;\n'.repeat(body)}}\n`;

function makeRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'file-size-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('file-size rule 7', () => {
  it('keys functions by file, class and member', () => {
    const sizes = lib.measureFunctions(
      'a.ts',
      'class Box {\n  get size() {\n    return 1;\n  }\n}\nconst go = () => {\n  return 2;\n};\n',
    );
    expect(sizes).toEqual({ 'a.ts :: Box.size': 3, 'a.ts :: go': 3 });
  });

  it('skips generated files and exempt folders', () => {
    const root = makeRoot({
      'tools/big.ts': lines(301),
      'tools/x.generated.ts': lines(400),
      'tools/head.ts': '// @generated\n' + lines(400),
      'tools/dist/out.js': lines(400),
    });
    expect(Object.keys(lib.measureTree(root).files)).toEqual(['tools/big.ts']);
  });

  it('fails on new oversize files and functions', () => {
    const root = makeRoot({ 'scripts/a.ts': lines(301) + bigFunction('long', 60) });
    const { violations } = run.runFileSizeCheck(root, { files: {}, functions: {} });
    expect(violations.map((v: { kind: string }) => v.kind)).toEqual(['file', 'function']);
    expect(baselineTool.formatViolation(violations[0])).toContain('limit 300');
  });

  it('allows baselined items to stay or shrink but not grow', () => {
    const root = makeRoot({ 'scripts/a.ts': lines(310) });
    const same = run.runFileSizeCheck(root, { files: { 'scripts/a.ts': 310 }, functions: {} });
    const grown = run.runFileSizeCheck(root, { files: { 'scripts/a.ts': 305 }, functions: {} });
    expect(same.violations).toHaveLength(0);
    expect(grown.violations[0].reason).toBe('grew from 305');
  });

  it('shrinkBaseline lowers and removes, never raises or adds', () => {
    const measured = { files: { a: 400, b: 200, c: 500 }, functions: {} };
    const next = baselineTool.shrinkBaseline(measured, { files: { a: 450, b: 350, z: 320 }, functions: {} });
    expect(next.files).toEqual({ a: 400 });
  });
});
