/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/await-thenable, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A10 i18n catalog', () => {
  it('DATA-A10-F01 exposes the key list and the default en-US text', async () => {
    const element = await make({ layout: 'list' });
    const keys = element.getMessageKeys();
    expect(keys).toContain('pager.next');
    expect(keys).toContain('announce.noResults');
    expect(element.getMessage('pager.next')).toBe('Next page');
    expect(element.getMessage('announce.noResultsFor', { query: 'x' })).toBe(
      'No results for "x"',
    );
  });
  it('DATA-A10-F01 renders keys in debug mode, including announcements', async () => {
    const said: string[] = [];
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        showMessageKeys: true,
        announcer: (m: string) => said.push(m),
      },
    });
    expect(element.getMessage('pager.next')).toBe('pager.next');
    element.dispatchEvent(
      new CustomEvent('war-sort-change', {
        detail: { sort: [], source: 'user' },
      }),
    );
    expect(said.at(-1)).toBe('announce.sortCleared');
  });
});
