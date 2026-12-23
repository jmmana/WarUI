import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-dashboard-layout edit mode', () => {
  it('switches mode and can be vetoed by a listener', async () => {
    const el = await makeDashboard();
    expect(el.mode).toBe('view');
    expect(el.setMode('view')).toBe(true);
    expect(el.setMode('edit')).toBe(true);
    expect(el.mode).toBe('edit');
    el.addEventListener('war-before-mode-change', (event) =>
      event.preventDefault(),
    );
    expect(el.setMode('view')).toBe(false);
    expect(el.mode).toBe('edit');
  });

  it('tracks dirty state and reverts to the snapshot', async () => {
    const el = await makeDashboard();
    const events: string[] = [];
    el.addEventListener('war-edit-revert', () => events.push('revert'));
    el.addEventListener('war-edit-commit', () => events.push('commit'));
    el.beginEdit();
    expect(el.isDirty).toBe(false);
    el.moveItem('a', 0, 4);
    expect(el.isDirty).toBe(true);
    el.revertEdit();
    await settleDashboard(el);
    expect(el.getPanel('a')!.y).toBe(0);
    expect(el.mode).toBe('view');
    el.beginEdit();
    el.commitEdit();
    expect(events).toEqual(['revert', 'commit']);
  });

  it('adds and removes panels with layout-change events', async () => {
    const el = await makeDashboard();
    const changes: string[] = [];
    el.addEventListener('war-layout-change', (event) =>
      changes.push((event as CustomEvent<{ reason: string }>).detail.reason),
    );
    el.addItem({ id: 'd', x: 0, y: 4, w: 2, h: 2, title: 'D' });
    await settleDashboard(el);
    expect(el.hasPanel('d')).toBe(true);
    el.removeItem('d');
    el.removeItem('missing');
    await settleDashboard(el);
    expect(el.hasPanel('d')).toBe(false);
    expect(changes).toEqual(['add', 'remove']);
  });

  it('sets the theme and reads the design tokens', async () => {
    const el = await makeDashboard();
    const themes: string[] = [];
    el.addEventListener('war-theme-change', (event) =>
      themes.push((event as CustomEvent<{ theme: string }>).detail.theme),
    );
    el.setTheme('dark');
    expect(themes).toEqual(['dark']);
    expect(Object.keys(el.getTokens())).toContain('--war-dash-gap-column');
  });

  it('describes panel positions and focuses panels', async () => {
    const el = await makeDashboard();
    expect(el.getPanelPositionText('a')).not.toBe('');
    expect(el.focusPanel('missing')).toBe(false);
    expect(el.asText()).toHaveLength(3);
  });
});

describe('war-dashboard-layout hidden panels', () => {
  it('lists hidden panels and opens one as a dialog', async () => {
    const el = await makeDashboard({ hiddenPanelAccess: true }, 300);
    const root = el.shadowRoot!;
    const menu = root.querySelector('[part="hidden-menu"]');
    expect(menu?.querySelectorAll('button')).toHaveLength(1);
    menu!.querySelector('button')!.click();
    await settleDashboard(el);
    const dialog = root.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-label')).toBe('C');
    dialog!.querySelector('button')!.click();
    await settleDashboard(el);
    expect(root.querySelector('[role="dialog"]')).toBeNull();
  });

  it('ignores opening a panel that is not hidden', async () => {
    const el = await makeDashboard({ hiddenPanelAccess: true }, 300);
    el.openHiddenPanel('a');
    await settleDashboard(el);
    expect(el.shadowRoot!.querySelector('[role="dialog"]')).toBeNull();
  });
});
