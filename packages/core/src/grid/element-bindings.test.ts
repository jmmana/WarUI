// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { attachColumnLayout } from './column-layout-view.js';
import { defineWarGrid, type WarGridElement } from './element.js';
import {
  attachPopupEditing,
  createInputEditor,
  type EditRow,
} from './popup-editing.js';

defineWarGrid();
afterEach(() => document.body.replaceChildren());

const mount = <T extends object>() => {
  const element = document.createElement('war-grid') as WarGridElement<T>;
  document.body.append(element);
  return element;
};
const headers = (element: Element) =>
  [...element.querySelectorAll('[role="columnheader"] .wg-label')].map(
    (cell) => cell.textContent,
  );

describe('attachColumnLayout', () => {
  it('draws the layout columns and follows its changes', () => {
    const element = mount<{ a: string; b: string }>();
    const view = attachColumnLayout(element, {
      rows: [{ a: '1', b: '2' }],
      columnDefs: [
        { id: 'a', field: 'a' },
        { id: 'b', field: 'b' },
      ],
      columns: [
        { id: 'a', header: 'First', width: 100 },
        { id: 'b', header: 'Second', width: 100 },
      ],
    });
    expect(headers(element)).toEqual(['First', 'Second']);
    view.layout.setVisible(['a'], false);
    expect(headers(element)).toEqual(['Second']);
  });
});

describe('attachPopupEditing', () => {
  it('commits an editor into the store and keeps refused values open', () => {
    const element = mount<EditRow>();
    const changes: string[] = [];
    const editing = attachPopupEditing(element, {
      rows: [{ id: '1', name: 'Ada' }],
      fields: [
        {
          field: 'name',
          header: 'Name',
          editor: createInputEditor({}, (text) =>
            text ? { ok: true, value: text } : { ok: false, error: 'Required' },
          ),
        },
      ],
      onCommit: (change) => changes.push(String(change.newValue)),
    });
    expect(editing.start('1', 'name')).toBe(true);
    const input = element.querySelector<HTMLInputElement>(
      '.wg-popup-editor input',
    )!;
    input.value = '';
    expect(editing.commit()).toBe(false);
    expect(element.querySelector('[role="alert"]')?.textContent).toBe(
      'Required',
    );
    input.value = 'Grace';
    expect(editing.commit()).toBe(true);
    expect(editing.store.find('1')?.name).toBe('Grace');
    expect(changes).toEqual(['Grace']);
    editing.destroy();
  });
});
