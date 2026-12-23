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

  describe('moved functions', () => {
    const body = (lines: number, call = 'this') => `${`  ${call}.value();\n`.repeat(lines)}`;
    const method = (name: string, lines: number, call = 'this') =>
      `class A {\n  ${name}() {\n${body(lines, call)}  }\n}\n`;
    const baselineOf = (file: string, name: string, text: string) => {
      const entry = lib.scanFunctions(file, text)[`${file} :: A.${name}`];
      return { files: {}, functions: { [`${file} :: A.${name}`]: entry } };
    };

    it('passes a moved function of the same size', () => {
      const baseline = baselineOf('scripts/old.ts', 'run', method('run', 70));
      const root = makeRoot({ 'scripts/new.ts': method('run', 70) });
      expect(run.runFileSizeCheck(root, baseline).violations).toHaveLength(0);
    });

    it('fails a moved function that grew', () => {
      const baseline = baselineOf('scripts/old.ts', 'run', method('run', 70));
      const root = makeRoot({ 'scripts/new.ts': method('run', 75) });
      const { violations } = run.runFileSizeCheck(root, baseline);
      expect(violations[0].reason).toContain('and grew');
    });

    it('matches a renamed function through the body hash', () => {
      const baseline = baselineOf('scripts/old.ts', 'onKeyDown', method('onKeyDown', 70, 'this'));
      const root = makeRoot({ 'tools/x/new.ts': method('handleKeyDown', 70, 'host') });
      expect(run.runFileSizeCheck(root, baseline).violations).toHaveLength(0);
    });

    it('lets a new file hold one moved 400-line function', () => {
      const baseline = baselineOf('scripts/old.ts', 'run', method('run', 400));
      const root = makeRoot({ 'scripts/new.ts': method('run', 400) });
      expect(run.runFileSizeCheck(root, baseline).violations).toHaveLength(0);
    });

    it('fails a new file over 300 lines with no moved function', () => {
      const root = makeRoot({ 'scripts/new.ts': lines(320) });
      const { violations } = run.runFileSizeCheck(root, { files: {}, functions: {} });
      expect(violations.map((v: { kind: string }) => v.kind)).toEqual(['file']);
    });

    it('re-keys moved entries when the baseline shrinks', () => {
      const baseline = baselineOf('scripts/old.ts', 'run', method('run', 70));
      const root = makeRoot({ 'scripts/new.ts': method('run', 65) });
      const measured = lib.measureTree(root);
      const shrunk = baselineTool.shrinkBaseline(measured, baseline);
      expect(Object.keys(shrunk.functions)).toEqual(['scripts/new.ts :: A.run']);
      expect(shrunk.functions['scripts/new.ts :: A.run'].lines).toBe(67);
    });
  });
});
