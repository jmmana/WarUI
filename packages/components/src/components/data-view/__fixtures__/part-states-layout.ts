/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// The parts of layouts, content and loading (DATA-A14-F09).
import { html } from 'lit';
import { vi } from 'vitest';
import { list, mount, has, ready, never, type PartState } from './part-states.js';

export const LAYOUT_STATES: PartState[] = [
  [
    'a table with its header',
    'header-cell row cell items',
    async (parts) =>
      has(await mount({ data: list(2), layout: 'table', rowColumns: [{ field: 'name' }] }), parts),
  ],
  [
    'items with text, image and badge, under a header, a footer and a toolbar',
    'content title subtitle description image badge header footer toolbar layout-switcher',
    async (parts) =>
      has(
        await mount({
          data: list(1, () => ({ s: 'S', d: 'D', i: 'a.png', b: 'New' })),
          fieldMap: { title: 'name', subtitle: 's', description: 'd', image: 'i', badge: 'b' },
          headerTemplate: () => html`Head`,
          footerTemplate: () => html`Foot`,
          slots: { toolbar: () => html`<button type="button">A</button>` },
          layoutSwitcher: true,
          layoutModes: ['list', 'grid'],
        }),
        parts,
      ),
  ],
  [
    'media that is waiting, and the one that replaces a broken image',
    'media placeholder fallback',
    async (parts) => {
      const view = await mount({
        fieldMap: undefined,
        data: [{ id: 1, image: 'bad.png' }],
        mediaField: 'image',
        mediaLazy: false,
        mediaFallbackSrc: 'fallback.png',
        mediaPlaceholderTemplate: () => html`wait`,
        mediaFallbackTemplate: () => html`AB`,
      });
      await has(view, 'media placeholder');
      (await ready(view, '.media img')).dispatchEvent(new Event('error'));
      await has(view, parts);
    },
  ],
  [
    'an item with nothing to show',
    'empty-item',
    async (parts) => has(await mount({ data: [{ id: 1 }], itemTemplate: () => null, templates: {} }), parts),
  ],
  ['no items', 'empty', async (parts) => has(await mount({ data: [] }), parts)],
  [
    'a horizontal strip',
    'strip-controls',
    async (parts) => {
      // happy-dom computes no width: without one the strip has nowhere to scroll.
      vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(2000);
      await has(await mount({ data: list(20), layout: 'strip', stripItemWidth: 200 }), parts);
    },
  ],
  [
    'separators between items',
    'separator',
    async (parts) =>
      has(await mount({ data: list(3), separatorTemplate: () => html`<hr />` }), parts),
  ],
  [
    'loading for the first time',
    'skeletons skeleton',
    async (parts) =>
      has(await mount({ data: never, skeletonTemplate: () => html`<span></span>` }), parts),
  ],
  [
    'loading with skeleton rows',
    'skeleton-row skeleton-bar',
    async (parts) =>
      has(await mount({ data: never, theme: { loadingAppearance: 'skeleton' } }), parts),
  ],
  [
    'a load that failed',
    'error',
    async (parts) =>
      has(await mount({ data: () => Promise.reject(new Error('boom')) }), parts),
  ],
  [
    'accessibility regions',
    'announcer-polite announcer-assertive selected-indicator',
    async (parts) =>
      has(
        await mount({ data: list(3), selectionMode: 'multiple', selectedKeys: [1], a11y: {} }),
        parts,
      ),
  ],
];
