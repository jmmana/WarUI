// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain script without types
import { countsAsDeveloped } from '../../../../scripts/progress-count.mjs';
import { dataviewExample } from './data-view-example.js';
import type { Example } from './examples.js';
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

  // Loaded one by one: the whole registry also imports the built framework wrappers.
  it('agrees with every data-view example about open criteria', async () => {
    const modules = import.meta.glob<{ default: Example }>('../examples/data-view/*.ts');
    for (const [path, load] of Object.entries(modules)) {
      const name = path.split('/').pop() ?? '';
      if (name.endsWith('-DEMO.ts')) continue;
      const source = readFileSync(new URL(path, import.meta.url), 'utf8');
      const { default: example } = await load();
      expect(countsAsDeveloped(name, source), name).toBe(!example.openCriteria?.length);
    }
  }, 120_000);
});
