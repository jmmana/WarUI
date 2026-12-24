/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// The parts of selection, bulk actions and the lasso (DATA-A14-F09).
import { html } from 'lit';
import { expect, vi } from 'vitest';
import { createFrames, createView, emitPointer, getItems } from '../lasso-test-fixture.js';
import { list, mount, find, part, has, ready, click, wait, type PartState } from './part-states.js';

export const SELECTION_STATES: PartState[] = [
  [
    'selection by checkbox across pages, with bulk actions',
    'selection-area selection-summary selection-checkbox select-all-checkbox select-all-banner bulk-bar bulk-action bulk-more bulk-clear bulk-confirm item-link',
    async (parts) => {
      const view = await mount({
        data: list(30),
        paging: { pageSize: 10 },
        selectionMode: 'checkbox',
        itemTemplate: (item: any, _: number, context: any) => html`${item.name} ${context.selected}`,
        selectionOptions: {
          totalCount: 100,
          itemHref: (_: unknown, key: number) => `#${key}`,
          bulkActions: [
            { id: 'a', label: 'Assign' },
            { id: 'b', label: 'Close' },
            { id: 'd', label: 'Delete', destructive: true },
          ],
          overflowAfter: 2,
        },
      });
      view.toggleSelectAll();
      await click(view, '[part="bulk-more"] button, button[part="bulk-more"]');
      await view.updateComplete;
      const destructive = [...view.shadowRoot.querySelectorAll('button')].find((b: any) => b.textContent.trim() === 'Delete') as any;
      destructive?.click();
      await has(view, parts);
    },
  ],
  [
    'a bulk action running and then undoable',
    'bulk-progress bulk-summary bulk-undo',
    async (parts) => {
      let release: (result: unknown) => void = () => undefined;
      const view = await mount({
        data: list(5),
        selectionMode: 'checkbox',
        selectionOptions: {
          defaultSelectedKeys: [1, 2],
          bulkActions: [{ id: 'x', label: 'Archive', doneLabel: 'archived' }],
          undoable: true,
          onUndo: () => undefined,
          onBulkAction: () => new Promise((resolve) => (release = resolve)),
        },
      });
      await click(view, '[part~="bulk-action"]');
      await has(view, 'bulk-progress');
      release({ failed: [] });
      await has(view, parts.replace('bulk-progress ', ''));
    },
  ],
  [
    'the context menu open',
    'context-menu context-menu-title',
    async (parts) => {
      const view = await mount({
        data: list(3),
        selectionMode: 'multiple',
        selectionOptions: { contextMenuItems: [{ id: 'move', label: 'Move' }] },
      });
      (await ready(view, '[data-war-row]')).dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'a selection over its limit, and one restored',
    'limit-message restore-notice',
    async () => {
      const options = { selectionPersistence: 'session', persistenceKey: 'parts', maxSelection: 1 };
      const limited = await mount({ data: list(3), selectionMode: 'checkbox', selectionOptions: options });
      limited.applySelection(0, {}, 'checkbox');
      limited.applySelection(1, {}, 'checkbox');
      await has(limited, 'limit-message');
      window.sessionStorage.setItem('parts', '{"m":"i","k":["n1",99]}');
      await has(await mount({ data: list(3), selectionMode: 'multiple', selectionOptions: options }), 'restore-notice');
    },
  ],
  [
    'a lasso drag',
    'lasso',
    async (parts) => {
      const flush = createFrames();
      const view = createView();
      await view.updateComplete;
      await view.updateComplete;
      await vi.waitFor(() => {
        emitPointer(getItems(view), 'pointerdown', 150, 1);
        emitPointer(window, 'pointermove', 50, 60);
        flush();
        expect(part(view, parts)).not.toBeNull();
      }, wait);
      emitPointer(window, 'pointerup', 50, 60);
      vi.unstubAllGlobals();
    },
  ],
];
