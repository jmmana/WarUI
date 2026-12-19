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

const COMPONENTS = 'packages/components/src/components';
const SHELL = "export class WarBox {\n  static features = {};\n  compute() {\n    return this.renderFeature('box');\n  }\n}\ndefineWarElement('box', WarBox);\n";
const LOGIC = SHELL.replace("return this.renderFeature('box');", 'const x = 1 + 2;\n    return x;');

function makeRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'core-shell-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('core-shell rule 1', () => {
  it('counts a stub core as zero own logic', () => {
    const root = makeRoot({ [`${COMPONENTS}/box/war-box.ts`]: SHELL });
    expect(lib.measureTree(root).box.logic).toBe(0);
  });

  it('counts own logic and honours @exception', () => {
    const exception = LOGIC.replace('  compute()', '  /** @exception needed synchronously. */\n  compute()');
    expect(lib.measureTree(makeRoot({ [`${COMPONENTS}/box/war-box.ts`]: LOGIC })).box.logic).toBe(1);
    expect(lib.measureTree(makeRoot({ [`${COMPONENTS}/box/war-box.ts`]: exception })).box.logic).toBe(0);
  });

  it('follows static value imports but not import type', () => {
    const core = `import { go } from './box-go.js';\nimport type { T } from './box-type.js';\n${SHELL}`;
    const root = makeRoot({
      [`${COMPONENTS}/box/war-box.ts`]: core,
      [`${COMPONENTS}/box/box-go.ts`]: 'export function go() {\n  return 1 + 1;\n}\n',
      [`${COMPONENTS}/box/box-type.ts`]: 'export function never() {\n  return 2 + 2;\n}\n',
    });
    expect(lib.measureTree(root).box.logic).toBe(1);
  });

  it('fails when a component grows above its baseline or is new with logic', () => {
    const root = makeRoot({ [`${COMPONENTS}/box/war-box.ts`]: LOGIC });
    expect(run.runCoreShellCheck(root, { box: 1 }).violations).toEqual([]);
    expect(run.runCoreShellCheck(root, { box: 0 }).violations).toHaveLength(1);
    expect(run.runCoreShellCheck(root, {}).violations[0].reason).toBe('new component with own logic');
  });

  it('only lowers the baseline, never raises or adds', () => {
    const measured = { a: { logic: 2 }, b: { logic: 5 }, c: { logic: 1 } };
    expect(baselineTool.shrinkBaseline(measured, { a: 3, b: 4 })).toEqual({ a: 2, b: 4 });
    expect(baselineTool.shrinkBaseline({ a: { logic: 0 } }, { a: 3 })).toEqual({});
  });
});
