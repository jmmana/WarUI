import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain script without types
import { countsAsDeveloped } from '../../../../scripts/progress-count.mjs';
import { dataviewExample } from './data-view-example.js';
import { examples } from './examples.js';
import { listCriteria } from './open-criteria.js';

describe('open criteria on a feature page', () => {
  const open = [{ index: 2, reason: 'Needs a bin entry.' }];

  it('marks the declared criterion as not met and ticks the others', () => {
    expect(listCriteria(['One', 'Two'], open, true)).toEqual([
      { text: 'One', state: 'met' },
      { text: 'Two', state: 'open', reason: 'Needs a bin entry.' },
    ]);
  });

  it('lists the open criteria by number without a specification', () => {
    expect(listCriteria(undefined, open, true)).toEqual([
      { text: 'Criterion 2', state: 'open', reason: 'Needs a bin entry.' },
    ]);
    expect(listCriteria(undefined, undefined, true)).toEqual([]);
  });

  it('keeps them on a data-view example', () => {
    const example = dataviewExample({
      id: 'DATA-X',
      title: 'X',
      expected: 'X',
      controls: [],
      openCriteria: open,
    });
    expect(example.openCriteria).toEqual(open);
  });
});

describe('progress counter', () => {
  it('skips an example with open criteria and demo files', () => {
    const source = "  openCriteria: [\n    { index: 1, reason: 'x' },\n  ],";
    expect(countsAsDeveloped('A-F01.ts', source)).toBe(false);
    expect(countsAsDeveloped('A-F01.ts', '  openCriteria: [],')).toBe(true);
    expect(countsAsDeveloped('A-F01.ts', 'export default {};')).toBe(true);
    expect(countsAsDeveloped('A-DEMO.ts', '')).toBe(false);
  });

  it('agrees with every example about open criteria', () => {
    for (const example of examples) {
      const file = new URL(example.module, import.meta.url);
      const name = example.module.split('/').pop() ?? '';
      if (name.endsWith('-DEMO.ts')) continue;
      expect(countsAsDeveloped(name, readFileSync(file, 'utf8')), name).toBe(
        !example.openCriteria?.length,
      );
    }
  });
});
