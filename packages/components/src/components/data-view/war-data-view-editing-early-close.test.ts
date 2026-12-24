import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

describe('closeEditor before the editing code has arrived', () => {
  it('drops the open asked before it and keeps the one asked after', async () => {
    const element = document.createElement('war-data-view') as WarDataView;
    Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, data: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }] });
    document.body.append(element);
    await vi.waitFor(() => expect(element.shadowRoot!.querySelectorAll('[data-war-row]')).toHaveLength(2), { timeout: 5000 });
    const opened: unknown[] = [];
    element.addEventListener('war-editor-open', (event) => opened.push((event as CustomEvent<{ key: number }>).detail.key));
    element.editing = { editMode: 'popup', editableFields: ['name'] };
    element.openEditor(1);
    element.closeEditor();
    await import('./features/editing.js');
    await new Promise((done) => setTimeout(done, 50));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[part="edit-form"]')).toBeNull();
    expect(opened).toEqual([]);
    element.openEditor(2);
    await element.updateComplete;
    expect(opened).toEqual([2]);
  });
});
