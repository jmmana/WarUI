import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as tool from './weight-map.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as estimate from './estimate.mjs';
// @ts-expect-error plain .mjs tool without declarations
import { gzipSizeOf } from '../bundle-budget/measure.mjs';

describe('weight map tool', () => {
  it('scales member weights to the file share', () => {
    const rows = estimate.scaleToShare([{ weight: 1 }, { weight: 3 }], 100);
    expect(rows.map((r: { bytes: number }) => r.bytes)).toEqual([25, 75]);
  });

  it('estimates class members and top-level items', () => {
    const items = estimate.measureFileMembers(
      'export class A { foo(): number { return 1 + 2; } }\nexport const B = 5;',
      'a.ts',
    );
    expect(items.map((i: { name: string }) => i.name)).toEqual(['A.foo', 'B']);
  });

  it('formats lit paths from node_modules', () => {
    expect(
      tool.formatFilePath(
        '/x/.pnpm/lit-html@3/node_modules/lit-html/lit-html.js',
      ),
    ).toBe('node_modules/lit-html/lit-html.js');
  });

  it('matches measure.mjs for the first load of button', async () => {
    const report = await tool.measureWeightMap('button');
    expect(report.gzipTotal).toBe(await gzipSizeOf('button'));
    expect(
      report.files.map((file: { category: string }) => file.category),
    ).toContain('own');
  }, 60000);
});
