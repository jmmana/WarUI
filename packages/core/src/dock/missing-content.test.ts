import { describe, expect, it } from 'vitest';
import { getPanes, type DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import {
  createMissingContentHandler,
  type MissingContentEvent,
  type MissingContentOptions,
} from './missing-content.js';

function pluginLayout(activeMain = 'doc'): DockLayout {
  return {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.25, 0.75],
      children: [
        {
          type: 'tabs',
          id: 'side',
          activePaneId: 'p1',
          panes: [
            {
              id: 'p1',
              kind: 'tool',
              title: 'Plugin',
              contentKey: 'plugin',
              params: { a: 1 },
            },
          ],
        },
        {
          type: 'documentArea',
          id: 'main',
          activePaneId: activeMain,
          panes: [
            { id: 'doc', kind: 'document', contentKey: 'editor' },
            { id: 'p2', kind: 'tool', contentKey: 'plugin', params: { b: [2] } },
          ],
        },
      ],
    },
  };
}

function findNode(node: DockNode, id: string): DockNode | undefined {
  if (node.id === id) return node;
  for (const child of node.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return undefined;
}

function setup(
  keys: string[],
  extra: Partial<MissingContentOptions> = {},
) {
  const registered = new Set(keys);
  const handler = createMissingContentHandler({
    isAvailable: (key) => registered.has(key),
    ...extra,
  });
  const events: MissingContentEvent[] = [];
  handler.on('missingContent', (e) => events.push(e));
  return { registered, handler, events };
}

describe('F19 placeholder policy', () => {
  it('keeps id, contentKey and params unchanged', () => {
    const input = pluginLayout();
    const { handler } = setup(['editor']);
    const { layout, missing } = handler.load(input);
    expect(layout).toEqual(input);
    const p1 = getPanes(layout.root).find((p) => p.id === 'p1');
    expect(p1).toEqual({
      id: 'p1',
      kind: 'tool',
      title: 'Plugin',
      contentKey: 'plugin',
      params: { a: 1 },
    });
    expect(missing.map((m) => [m.paneId, m.outcome])).toEqual([
      ['p1', 'placeholder'],
      ['p2', 'placeholder'],
    ]);
  });

  it('offers an accessible message and a close action', () => {
    const { handler } = setup(['editor']);
    const view = handler.load(pluginLayout()).missing[0]?.view;
    expect(view?.message).toContain('plugin');
    expect(view?.actions).toEqual([{ id: 'close', label: 'Close pane' }]);
  });

  it('supports a custom placeholder renderer', () => {
    const { handler } = setup(['editor'], {
      placeholderRenderer: (pane) => ({
        message: `Offline: ${pane.id}`,
        actions: [],
      }),
    });
    expect(handler.load(pluginLayout()).missing[0]?.view).toEqual({
      message: 'Offline: p1',
      actions: [],
    });
  });

  it('keeps an active placeholder pane active', () => {
    const { handler } = setup(['editor']);
    const { layout } = handler.load(pluginLayout('p2'));
    expect(findNode(layout.root, 'main')?.activePaneId).toBe('p2');
  });

  it('ignores panes without a contentKey and available content', () => {
    const { handler, events } = setup(['editor', 'plugin']);
    const input: DockLayout = {
      root: {
        type: 'tabs',
        id: 'g',
        panes: [{ id: 'x', kind: 'tool' }, ...pluginLayout().root.children![1]!.panes!],
      },
    };
    expect(handler.load(input).missing).toEqual([]);
    expect(events).toEqual([]);
  });

  it('does not mutate the input', () => {
    const input = pluginLayout();
    const snapshot = JSON.stringify(input);
    setup([], { missingContent: 'remove' }).handler.load(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});

describe('F19 missingContent event', () => {
  it('lists every affected pane id once per load', () => {
    const { handler, events } = setup(['editor']);
    handler.load(pluginLayout());
    expect(events).toHaveLength(1);
    expect([...(events[0]?.paneIds ?? [])].sort()).toEqual(['p1', 'p2']);
    handler.load(pluginLayout());
    expect(events).toHaveLength(2);
  });

  it('is not emitted when nothing is missing, and can be unsubscribed', () => {
    const { handler, events } = setup(['editor', 'plugin']);
    handler.load(pluginLayout());
    expect(events).toHaveLength(0);
    let count = 0;
    const off = handler.on('missingContent', () => count++);
    off();
    setup([]).handler.load(pluginLayout());
    expect(count).toBe(0);
  });
});

describe('F19 late hydration', () => {
  it('hydrates placeholders with contentAvailable without reloading', () => {
    const { registered, handler } = setup(['editor']);
    handler.load(pluginLayout());
    expect(handler.getPending()).toHaveLength(2);
    registered.add('plugin');
    expect(handler.contentAvailable('other')).toEqual([]);
    expect(handler.contentAvailable('plugin').sort()).toEqual(['p1', 'p2']);
    expect(handler.getPending()).toEqual([]);
    expect(handler.contentAvailable('plugin')).toEqual([]);
  });

  it('forgets pending panes on a new load', () => {
    const { handler } = setup(['editor']);
    handler.load(pluginLayout());
    handler.load({ root: { type: 'tabs', panes: [] } });
    expect(handler.getPending()).toEqual([]);
  });
});

describe('F19 remove policy', () => {
  it('removes panes and normalizes away containers that became empty', () => {
    const { handler, events } = setup(['editor'], { missingContent: 'remove' });
    const { layout, missing } = handler.load(pluginLayout());
    const root = layout.root;
    expect(root.children?.map((c) => c.id)).toEqual(['main']);
    expect(root.sizes).toEqual([1]);
    expect(findNode(root, 'main')?.panes?.map((p) => p.id)).toEqual(['doc']);
    expect(missing.every((m) => m.outcome === 'removed')).toBe(true);
    expect([...(events[0]?.paneIds ?? [])].sort()).toEqual(['p1', 'p2']);
    expect(handler.getPending()).toEqual([]);
  });

  it('re-picks the active pane when it is removed', () => {
    const { handler } = setup(['editor'], { missingContent: 'remove' });
    const { layout } = handler.load(pluginLayout('p2'));
    expect(findNode(layout.root, 'main')?.activePaneId).toBe('doc');
  });

  it('keeps an empty root when every pane is missing', () => {
    const { handler } = setup([], { missingContent: 'remove' });
    const { layout } = handler.load(pluginLayout());
    expect(layout.root.type).toBe('split');
    expect(layout.root.children).toEqual([]);
    expect(layout.root.sizes).toEqual([]);
    expect(getPanes(layout.root)).toEqual([]);

    const tabs = setup([], { missingContent: 'remove' }).handler.load({
      root: {
        type: 'tabs',
        id: 't',
        panes: [{ id: 'a', kind: 'tool', contentKey: 'nope' }],
      },
    });
    expect(tabs.layout.root).toMatchObject({ panes: [], activePaneId: null });
  });

  it('does not remove groups that were already empty', () => {
    const { handler } = setup([], { missingContent: 'remove' });
    const { layout } = handler.load({
      root: {
        type: 'split',
        children: [
          { type: 'tabs', id: 'empty', panes: [] },
          { type: 'tabs', id: 'full', panes: [{ id: 'a', kind: 'tool', contentKey: 'k' }] },
        ],
      },
    });
    expect(layout.root.children?.map((c) => c.id)).toEqual(['empty']);
  });
});

describe('F19 callback policy', () => {
  it('substitutes content and keeps the original contentKey in the layout', () => {
    const { handler } = setup(['editor', 'fallback'], {
      missingContent: 'callback',
      resolveMissing: () => 'fallback',
    });
    const { layout, missing } = handler.load(pluginLayout());
    expect(missing.map((m) => [m.outcome, m.renderKey])).toEqual([
      ['substituted', 'fallback'],
      ['substituted', 'fallback'],
    ]);
    expect(getPanes(layout.root).find((p) => p.id === 'p1')?.contentKey).toBe('plugin');
  });

  it('falls back to a placeholder when the substitute is also missing, without looping', () => {
    let calls = 0;
    const { handler } = setup(['editor'], {
      missingContent: 'callback',
      resolveMissing: () => {
        calls++;
        return 'also-missing';
      },
    });
    const { missing } = handler.load(pluginLayout());
    expect(calls).toBe(2);
    expect(missing.every((m) => m.outcome === 'placeholder')).toBe(true);
  });

  it('uses a placeholder when the callback returns null, throws or is absent', () => {
    const nullish = setup(['editor'], {
      missingContent: 'callback',
      resolveMissing: () => null,
    }).handler.load(pluginLayout());
    expect(nullish.missing[0]?.outcome).toBe('placeholder');
    const throwing = setup(['editor'], {
      missingContent: 'callback',
      resolveMissing: () => {
        throw new Error('boom');
      },
    }).handler.load(pluginLayout());
    expect(throwing.missing[0]?.outcome).toBe('placeholder');
    const absent = setup(['editor'], { missingContent: 'callback' }).handler.load(
      pluginLayout(),
    );
    expect(absent.missing[0]?.outcome).toBe('placeholder');
  });

  it('hydrates substituted panes back to the original content', () => {
    const { registered, handler } = setup(['editor', 'fallback'], {
      missingContent: 'callback',
      resolveMissing: () => 'fallback',
    });
    handler.load(pluginLayout());
    registered.add('plugin');
    expect(handler.contentAvailable('plugin').sort()).toEqual(['p1', 'p2']);
  });
});