/**
 * The data-view API reference (DATA-A14-F03). The committed file is generated
 * here from the typed source. After changing the public API, run
 * `vitest run apps/docs/src/lib/data-view-reference.test.ts -u`, with the flag
 * last: before the file name, it rewrites the snapshots of the whole suite.
 */
import { describe, expect, it } from 'vitest';
import { PART_NAMES } from '../../../../packages/components/src/components/data-view/themeparts.js';
import { WarDataView } from '../../../../packages/components/src/components/data-view/war-data-view.js';
import { buildReference, WRITTEN } from './data-view-reference/build.js';

const element = document.createElement('war-data-view') as WarDataView;
const entries = buildReference(element, PART_NAMES);
const list = (kind: string) => entries.filter((entry) => entry.kind === kind);

describe('data-view API reference', () => {
  it('lists every option, method, event and part', () => {
    expect(element).toBeInstanceOf(WarDataView);
    for (const kind of ['option', 'method', 'event', 'part'])
      expect(list(kind).length).toBeGreaterThan(100);
  });

  it('describes, types and dates every public member', () => {
    const missing = entries.filter(
      (entry) => !entry.description || !entry.type || !entry.since,
    );
    expect(missing.map((entry) => `${entry.kind} ${entry.name}`)).toEqual([]);
  });

  it('keeps no description of a member that is gone', () => {
    const stale = Object.entries(WRITTEN).flatMap(([kind, table]) => {
      const names = new Set(list(kind).map((entry) => entry.name));
      return [...table.keys()].filter((name) => !names.has(name));
    });
    expect(stale).toEqual([]);
  });

  it('shows the defaults a new element has', () => {
    const read = element as unknown as Record<string, unknown>;
    const stated = list('option').filter(
      (entry) => entry.default !== undefined,
    );
    expect(stated.length).toBeGreaterThan(200);
    for (const { name, default: shown } of stated) {
      if (shown === 'undefined') expect(read[name], name).toBeUndefined();
      else if (!shown!.startsWith('new '))
        expect(read[name], name).toEqual(JSON.parse(shown!));
    }
  });

  it('is what the committed file says', async () => {
    const lines = entries.map((entry) => JSON.stringify(entry)).join(',\n');
    await expect(
      `[\n${lines}\n]\n`,
      'Regenerate: vitest run apps/docs/src/lib/data-view-reference.test.ts -u',
    ).toMatchFileSnapshot('./data-view-reference/reference.json');
  });
});
