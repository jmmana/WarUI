import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const ITEMS = [
  { id: 's', title: 'S', x: 0, y: 0, w: 4, h: 2, static: true },
  { id: 'd', title: 'D', x: 4, y: 0, w: 4, h: 2, draggable: false },
  { id: 'r', title: 'R', x: 8, y: 0, w: 4, h: 2, resizable: false },
  { id: 'free', title: 'F', x: 0, y: 2, w: 4, h: 2 },
];

const badge = (el: WarDashboardLayout, id: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(
    `.tile[data-id="${id}"] .war-lock-badge`,
  );

describe('dashboard editing: lock indicator', () => {
  it('tells the lock types apart by words, in edit mode only', async () => {
    const el = await makeDashboard({ editable: true, items: ITEMS });
    createDashboardEditing(el, { lockIndicator: {} });
    await settleDashboard(el);
    expect(badge(el, 's')!.getAttribute('aria-label')).toContain('Static');
    expect(badge(el, 'd')!.getAttribute('aria-label')).toBe(
      'Locked: cannot move',
    );
    expect(badge(el, 'r')!.getAttribute('aria-label')).toBe(
      'Locked: cannot resize',
    );
    expect(badge(el, 'free')).toBeNull();
    expect(badge(el, 'd')!.tabIndex).toBe(0);
    el.setMode('view');
    await settleDashboard(el);
    expect(el.shadowRoot!.querySelector('.war-lock-badge')).toBeNull();
  });

  it('takes a renderer of the page, and none when it returns null', async () => {
    const el = await makeDashboard({ editable: true, items: ITEMS });
    const editing = createDashboardEditing(el, {
      lockIndicator: {
        position: 'top-end',
        render: (panel, kinds) =>
          panel.id === 's' ? null : `no ${kinds.join()}`,
      },
    });
    await settleDashboard(el);
    expect(badge(el, 's')).toBeNull();
    expect(badge(el, 'd')!.firstChild!.textContent).toBe('no position');
    editing.close();
    await settleDashboard(el);
    expect(el.shadowRoot!.querySelector('.war-lock-badge')).toBeNull();
    expect(el.hasAttribute('data-lock-indicator')).toBe(false);
  });
});
