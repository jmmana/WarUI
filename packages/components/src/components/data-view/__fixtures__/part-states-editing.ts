/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// The parts of editing, reordering, files and print (DATA-A14-F09).
import { expect, vi } from 'vitest';
import { list, mount, part, has, ready, click, pointer, dropFiles, draggable, wait, type PartState } from './part-states.js';

export const EDITING_STATES: PartState[] = [
  [
    'a confirmation before deleting',
    'confirm-dialog confirm-title confirm-message confirm-cancel confirm-accept',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { confirmDelete: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'a soft delete',
    'deleted-marker',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { softDelete: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'batch editing with a change that does not save',
    'batch-bar batch-count batch-save batch-cancel batch-errors editor editor-input editor-help dirty-marker dirty-highlight',
    async (parts) => {
      const view = await mount({
        data: list(3),
        editing: {
          editableFields: ['name'],
          fieldHelp: { name: 'Up to 20 letters' },
          dirtyIndicator: 'highlight',
          batchEdit: true,
          batchSave: () => Promise.reject(new Error('down')),
        },
      });
      await ready(view, '[data-war-row]');
      view.beginEdit(1, 'name');
      const input = await ready(view, '[part="editor-input"]');
      await has(view, 'editor editor-input editor-help');
      input.value = 'Changed';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      view.commitEdit();
      await view.saveChanges();
      await has(view, parts.replace('editor editor-input editor-help ', ''));
    },
  ],
  [
    'a popup form with a change, then asking to discard',
    'edit-form edit-label editor-backdrop editor-discard',
    async () => {
      const view = await mount({
        data: list(3),
        editing: {
          editableFields: ['name'],
          editMode: 'popup',
          confirmDiscard: true,
        },
      });
      await ready(view, '[data-war-row]');
      view.openEditor(1);
      const input = await ready(view, '[part="edit-form"] input');
      input.value = 'no';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await has(view, 'edit-form edit-label editor-backdrop');
      await click(view, '[data-cancel]');
      await has(view, 'editor-discard');
    },
  ],
  [
    'a cell editor that rejects a value',
    'editor-error',
    async (parts) => {
      const view = await mount({
        data: list(3),
        editing: { editableFields: ['name'], validators: { name: { validate: () => 'Not that' } } },
      });
      await ready(view, '[data-war-row]');
      view.beginEdit(1, 'name');
      const input = await ready(view, '[part="editor-input"]');
      input.value = 'no';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      view.commitEdit();
      await has(view, parts);
    },
  ],
  [
    'a form asked to edit several items',
    'editor-multi',
    async (parts) => {
      const view = await mount({ data: list(3), selectedKeys: [1, 2], editing: { editableFields: ['name'], editMode: 'form' } });
      await ready(view, '[data-war-row]');
      view.openEditor(1);
      await has(view, parts);
    },
  ],
  [
    'history of edits',
    'history-bar history-undo history-redo history-list',
    async (parts) => {
      const view = await mount({ data: list(3), editing: { undoRedo: true, historyPanel: true } });
      await ready(view, '[data-war-row]');
      view.deleteItems([1]);
      await has(view, parts);
    },
  ],
  [
    'a save that is running, then failed',
    'pending-marker error-marker retry',
    async () => {
      let fail: (error: Error) => void = () => undefined;
      const view = await mount({
        optimistic: true,
        dataProvider: {
          load: async () => ({ items: list(3) }),
          update: () => new Promise((_, reject) => (fail = reject)),
        },
        editing: { editableFields: ['name'] },
      });
      await ready(view, '[data-war-row]');
      const saving = view.updateItems({ id: 1, name: 'New' }, true);
      await has(view, 'pending-marker');
      fail(Object.assign(new Error('nope'), { status: 500 }));
      await saving;
      await has(view, 'error-marker retry');
    },
  ],
  [
    'rows being dragged',
    'drag-handle drag-preview drag-badge drop-indicator',
    async (parts) => {
      const view = await draggable({ reorderOptions: { dragHandle: 'item' }, selectedKeys: [1, 2], selectionMode: 'multiple' });
      await has(await draggable({}), 'drag-handle');
      const row = view.shadowRoot.querySelectorAll('[data-war-row]')[1];
      pointer(row, 'pointerdown', 0, 0);
      pointer(row, 'pointermove', 0, 90);
      await has(view, parts.replace('drag-handle ', ''));
      pointer(row, 'pointerup', 0, 90);
    },
  ],
  [
    'a row picked up with the keyboard',
    'reorder-live',
    async (parts) => {
      const view = await mount({ data: list(3), reorderable: true });
      (await ready(view, '[data-key="1"]')).dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true, composed: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'the menu of drop zones',
    'zone-menu',
    async (parts) => {
      const zone = document.createElement('div');
      document.body.append(zone);
      const view = await mount({
        data: list(3),
        reorderable: true,
        reorderOptions: { externalDropTargets: [{ id: 'archive', element: zone }] },
      });
      (await ready(view, '[data-key="1"]')).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true, composed: true }),
      );
      await has(view, parts);
    },
  ],
  [
    'files dropped, one rejected and one that does not upload',
    'file-drop file-browse file-rejections upload-progress upload-error upload-retry upload-remove',
    async (parts) => {
      let fail: (error: Error) => void = () => undefined;
      const view = await mount({
        data: list(1),
        editing: {
          fileDrop: {
            acceptFileTypes: ['image/*'],
            uploadHandler: () => new Promise((_, reject) => (fail = reject)),
          },
        },
      });
      await ready(view, '[part~="file-browse"]');
      dropFiles(view, [
        new File(['x'], 'a.png', { type: 'image/png' }),
        new File(['x'], 'b.txt', { type: 'text/plain' }),
      ]);
      await has(view, 'file-rejections upload-progress');
      fail(new Error('boom'));
      await has(view, 'file-drop file-browse upload-error upload-retry upload-remove');
      expect(parts).toContain('upload-progress');
    },
  ],
  [
    'printing more rows than the limit',
    'print-notice',
    async (parts) => {
      const view = await mount({ data: list(5), theme: { printRowLimit: 2 } });
      let seen = false;
      const before = window.print;
      (window as any).print = () => {
        seen = !!part(view, parts);
      };
      await vi.waitFor(() => {
        view.print();
        window.dispatchEvent(new Event('afterprint'));
        expect(seen).toBe(true);
      }, wait);
      (window as any).print = before;
    },
  ],
];
