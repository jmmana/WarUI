import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const layer = (el: WarDashboardLayout) =>
  el.shadowRoot!.querySelector<HTMLElement>('.war-cells');

describe('dashboard editing: overlay and edit content', () => {
  it('draws one column of cells per column, in edit mode only', async () => {
    const el = await makeDashboard({ editable: true });
    const editing = createDashboardEditing(el, {
      editOverlay: { style: 'dots', showDuringDragOnly: true },
    });
    await settleDashboard(el);
    expect(layer(el)!.children).toHaveLength(el.activeColumns);
    const rows = Math.max(...el.getLayout().map((p) => p.y + p.h));
    expect(layer(el)!.dataset['rows']).toBe(String(rows));
    expect(layer(el)!.getAttribute('aria-hidden')).toBe('true');
    expect(layer(el)!.hasAttribute('data-drag-only')).toBe(true);
    el.setMode('view');
    await settleDashboard(el);
    expect(layer(el)).toBeNull();
    el.setMode('edit');
    await settleDashboard(el);
    editing.close();
    expect(layer(el)).toBeNull();
  });

  it('adds edit-only content and keeps the content and what is typed', async () => {
    const el = await makeDashboard();
    const input = document.createElement('input');
    input.slot = 'slot-a';
    el.append(input);
    createDashboardEditing(el, {
      renderEditContent: (panel) =>
        panel.id === 'a' ? 'Panel settings' : null,
    });
    await settleDashboard(el);
    input.value = 'typed';
    input.focus();
    expect(el.querySelector('.war-edit-content')).toBeNull();
    el.setMode('edit');
    await settleDashboard(el);
    const strip = el.querySelector('.war-edit-content')!;
    expect(strip.textContent).toBe('Panel settings');
    expect(el.shadowRoot!.querySelector('slot[name="edit-a"]')).not.toBeNull();
    el.setMode('view');
    await settleDashboard(el);
    expect(el.querySelector('.war-edit-content')).toBeNull();
    expect(el.querySelector('input')).toBe(input);
    expect(input.value).toBe('typed');
    expect(document.activeElement).toBe(input);
  });
});
