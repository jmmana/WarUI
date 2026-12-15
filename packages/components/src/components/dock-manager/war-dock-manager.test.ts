import { afterEach, describe, expect, it } from 'vitest';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import './war-dock-manager.js';
import type { WarDockManager } from './war-dock-manager.js';

const layout = (): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.5, 0.5],
    children: [
      {
        type: 'tabs',
        id: 'a',
        activePaneId: 'p1',
        panes: [
          { id: 'p1', kind: 'tool', title: 'One' },
          { id: 'p2', kind: 'tool', title: 'Two' },
        ],
      },
      {
        type: 'tabs',
        id: 'b',
        activePaneId: 'p3',
        panes: [{ id: 'p3', kind: 'tool', title: 'Three' }],
      },
    ],
  },
});

async function mount(): Promise<WarDockManager> {
  const dock = document.createElement('war-dock-manager');
  dock.layout = layout();
  document.body.append(dock);
  await dock.updateComplete;
  return dock;
}

afterEach(() => document.body.replaceChildren());

describe('war-dock-manager', () => {
  it('renders tablists, tabs and tabpanels with one tab stop per strip', async () => {
    const dock = await mount();
    const root = dock.shadowRoot as ShadowRoot;
    expect(root.querySelectorAll('[role=tablist]')).toHaveLength(2);
    expect(root.querySelectorAll('[role=tab]')).toHaveLength(3);
    expect(root.querySelectorAll('[role=tab][tabindex="0"]')).toHaveLength(2);
    expect(root.querySelector('[role=separator]')).not.toBeNull();
  });

  it('activates, closes and reorders panes', async () => {
    const dock = await mount();
    const events: string[] = [];
    dock.addEventListener('war-pane-activate', () => events.push('activate'));
    expect(dock.activatePane('p2')).toBe(true);
    expect(dock.activatePane('p2')).toBe(true);
    expect(events).toEqual(['activate']);
    dock.movePane('p2', 0);
    expect(dock.getLayout()?.root.children?.[0]?.panes?.[0]?.id).toBe('p2');
    expect(dock.closePane('p1')).toBe(true);
    expect(dock.activatePane('zz')).toBe(false);
  });

  it('lets a listener veto closing', async () => {
    const dock = await mount();
    dock.addEventListener('war-pane-close', (e) => e.preventDefault());
    expect(dock.closePane('p1')).toBe(false);
  });

  it('closes with the middle button and docks and floats', async () => {
    const dock = await mount();
    await dock.updateComplete;
    const tab = dock.shadowRoot?.querySelector('[data-tab=p2]')?.parentElement;
    tab?.dispatchEvent(
      new MouseEvent('auxclick', { button: 1, bubbles: true }),
    );
    expect(dock.getLayout()?.root.children?.[0]?.panes).toHaveLength(1);
    expect(dock.dock('p3', 'a', 'right')).toBe(true);
    expect(dock.float('p1')).toBe(true);
    await dock.updateComplete;
    expect(dock.shadowRoot?.querySelectorAll('.float')).toHaveLength(1);
  });

  it('renders content lazily and uses the tab template', async () => {
    const dock = document.createElement('war-dock-manager');
    dock.lazy = true;
    dock.layout = layout();
    dock.tabTemplate = (pane) => `#${pane.id}`;
    document.body.append(dock);
    await dock.updateComplete;
    expect(dock.shadowRoot?.querySelectorAll('.panel slot')).toHaveLength(2);
    expect(dock.shadowRoot?.querySelector('[role=tab]')?.textContent).toContain(
      '#p1',
    );
  });
});
