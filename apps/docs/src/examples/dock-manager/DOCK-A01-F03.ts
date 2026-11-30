import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  demoButton,
  demoSelect,
  demoToggle,
  mountDock,
  type DockModel,
  type DockSplitNode,
  type DockTabsNode,
} from '../../lib/dock-demo.js';

const source = `import { createDockModel } from '@warlockcode/warui-core';

const model = createDockModel({
  root: {
    type: 'split',
    id: 'root',
    children: [
      { type: 'tabs', id: 'left', panes: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }], activePaneId: 'a' },
      { type: 'tabs', id: 'right', panes: [{ id: 'x', title: 'X' }] },
    ],
  },
}, { allowEmptyTabGroups: true });

model.activatePane('b');            // reason: 'activate'
model.movePane('a', 'right', 1);    // reason: 'move', pane id is kept
model.removePane('x');              // active pane falls back to a neighbor`;

const paneIds = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'];

function layout() {
  const group = (id: string, title: string, prefix: string) => ({
    type: 'tabs',
    id,
    title,
    panes: [1, 2, 3].map((n) => ({
      id: `${prefix}${n}`,
      title: `${prefix.toUpperCase()}${n}`,
      content: `Content of pane ${prefix}${n}`,
    })),
  });
  return {
    root: {
      type: 'split',
      id: 'root',
      title: 'Tab groups',
      children: [group('left', 'Left group', 'a'), group('right', 'Right group', 'b')],
    },
  };
}

function build(target: HTMLElement): void {
  const doc = target.ownerDocument;
  target.replaceChildren();
  const options = { allowEmptyTabGroups: true };
  const model: DockModel = createDockModel(layout(), options);
  const groups = (): DockTabsNode[] =>
    (model.getLayout().root as DockSplitNode).children.filter(
      (child): child is DockTabsNode => child.type === 'tabs',
    );

  const controls = doc.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:1rem;align-items:center';
  const stage = doc.createElement('div');
  const readout = doc.createElement('pre');
  readout.setAttribute('aria-label', 'Tab groups JSON');
  const last = doc.createElement('p');
  last.setAttribute('aria-live', 'polite');

  const sync = (): void => {
    readout.textContent = JSON.stringify(
      groups().map((g) => ({
        id: g.id,
        panes: g.panes.map((p) => p.id),
        activePaneId: g.activePaneId,
      })),
      null,
      2,
    );
  };
  model.on('layoutChange', (event) => {
    last.textContent = `Last layoutChange reason: ${event.reason}`;
    sync();
  });

  controls.append(
    demoSelect(doc, 'Activate pane', paneIds, 'a1', (id) => {
      try {
        model.activatePane(id);
      } catch {
        last.textContent = `Pane ${id} no longer exists.`;
      }
    }),
    demoButton(doc, 'Move first tab to other group', () => {
      const [first, second] = groups();
      if (!first || !second) return;
      const source = first.panes.length ? first : second;
      const dest = source === first ? second : first;
      const pane = source.panes[0];
      if (pane) model.movePane(pane.id, dest.id, dest.panes.length);
    }),
    demoButton(doc, 'Reverse tab order', () => {
      for (const g of groups()) {
        [...g.panes].reverse().forEach((pane, index) => model.movePane(pane.id, g.id, index));
      }
    }),
    demoToggle(doc, 'Allow empty tab groups', true, (checked) => {
      options.allowEmptyTabGroups = checked;
    }),
    demoButton(doc, 'Reset layout', () => build(target)),
  );
  target.append(controls, stage, last, readout);
  mountDock(stage, model, { label: 'Tab group example' });
  sync();
}

export default {
  featureId: 'DOCK-A01-F03',
  title: 'Tab group nodes with active tab state',
  description:
    'A tab group holds an ordered list of panes and the active pane id. Both are part of the model and survive save and restore.',
  expectedBehavior:
    'Activating or reordering tabs updates activePaneId and the panes array immediately. Moving the last tab out of a group removes the group or leaves it empty, depending on the toggle. Use arrow keys between tabs and Ctrl+Shift+PageUp/PageDown to reorder.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: "type: 'tabs'",
      description: 'Leaf container with ordered panes and activePaneId. Duplicate pane entries in one group are removed with a warning.',
    },
    {
      kind: 'Property',
      name: 'activePaneId',
      type: 'string | null',
      description:
        'Always a pane of the same group, or null when the group is empty. An invalid value activates the first pane and produces a warning.',
    },
    {
      kind: 'Method',
      name: 'activatePane',
      type: '(paneId: string) => boolean',
      description: 'Emits layoutChange with reason "activate". No event when already active.',
    },
    {
      kind: 'Method',
      name: 'movePane',
      type: '(paneId: string, targetGroupId: string, index: number) => boolean',
      description:
        'Keeps the pane id and emits one layoutChange with reason "move". Moving to the same position is a no-op without an event. A pane moved to another group becomes its active pane.',
    },
    {
      kind: 'Method',
      name: 'removePane',
      type: '(paneId: string) => boolean',
      description:
        'Removes a pane (reason "close"). If it was active, the next pane is activated, or the previous one when it was last.',
    },
    {
      kind: 'Option',
      name: 'allowEmptyTabGroups',
      type: 'boolean',
      description: 'Keep a group when its last pane leaves (default true). When false the group is removed and sibling sizes are renormalized.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    build(target);
  },
} satisfies Example;