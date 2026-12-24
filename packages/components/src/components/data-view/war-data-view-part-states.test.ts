/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// Every documented part is in the DOM in the state it belongs to (DATA-A14-F09).
// One row per state: how to get there, and the parts that state has.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { LAYOUT_STATES } from './__fixtures__/part-states-layout.js';
import { QUERY_STATES } from './__fixtures__/part-states-query.js';
import { SELECTION_STATES } from './__fixtures__/part-states-selection.js';
import { GROUPING_STATES } from './__fixtures__/part-states-grouping.js';
import { EDITING_STATES } from './__fixtures__/part-states-editing.js';
import { PART_NAMES } from './themeparts.js';

const STATES = [
  ...LAYOUT_STATES,
  ...QUERY_STATES,
  ...SELECTION_STATES,
  ...GROUPING_STATES,
  ...EDITING_STATES,
];

afterEach(() => {
  document.body.replaceChildren();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('data-view parts by state', () => {
  it('has a state for every documented part', () => {
    const listed = new Set(STATES.flatMap(([, parts]) => parts.split(' ')));
    expect(PART_NAMES.filter((name) => !listed.has(name))).toEqual([]);
    expect([...listed].filter((name) => !PART_NAMES.includes(name))).toEqual([]);
  });

  it.each(STATES)('%s', async (_, parts, reach) => {
    await reach(parts);
    // Nothing in the list carries a name the reference does not have.
    const written = [...document.querySelectorAll('war-data-view')].flatMap((view) =>
      [...view.shadowRoot!.querySelectorAll('[part]')].flatMap((node) =>
        node.getAttribute('part')!.split(' '),
      ),
    );
    expect(written.filter((name) => !PART_NAMES.includes(name))).toEqual([]);
  }, 15_000);
});
