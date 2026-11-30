import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  type DockLayout,
  type DockModel,
  type DockNode,
} from '@warlockcode/warui-core';
import { button, select, toggle } from '../../lib/dock-demo.js';

const source = `import { createDockModel } from '@warlockcode/warui-core';

const model = createDockModel({
  root: {
    type: 'split',
    id: 'root',
    children: [
      { type: 'tabs', id: 'group-a', activePaneId: 'main.ts',
        panes: [
          { id: 'main.ts', kind: 'document', title: 'main.ts' },
          { id: 'styles.css', kind: 'document', title: 'styles.css' },
        ] },
      { type: 'tabs', id: 'group-b', panes: [] },
    ],
  },
}, { allowEmptyGroups: true });

model.on('layoutChange', (event) => console.log(event.reason));

model.activatePane('styles.css');
// Final position in the target group; emits one 'move' event.
model.movePane('main.ts', 'group-b', 0);
`;

const group = (id: string, files: string[]): DockNode => ({
  type: 'tabs',
  id,
  activePaneId: files[0] ?? null,
  panes: files.map((file) => ({ id: file, kind: 'document' as const, title: file })),
});

const initial: DockLayout = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    children: [
      group('group-a', ['main.ts', 'styles.css', 'readme.md']),
      group('group-b', ['api.ts', 'utils.ts', 'notes.md']),
    ],
  },
};

const tabId = (paneId: string): string => `dock-f03-tab-${paneId}`;
const panelId = (paneId: string): string => `dock-f03-panel-${paneId}`;

export default {
  featureId: 'DOCK-A01-F03',
  title: 'Tab group nodes with active tab state',
  description:
    'A tab group holds an ordered list of panes and records which pane is active. Order and active tab are part of the model.',
  expectedBehavior:
    'Activating or reordering tabs updates activePaneId and the panes array immediately. Moving the last tab out of a group either removes the group or leaves an empty group, depending on the toggle. Arrow keys move between tabs and Ctrl+Shift+PageUp/PageDown reorder the focused tab.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Node type',
      name: "type: 'tabs'",
      description: 'Leaf container holding panes.',
    },
    {
      kind: 'Property',
      name: 'panes',
      type: 'DockPane[]',
      description:
        'Ordered panes. Duplicate ids inside a group are removed with a warning.',
    },
    {
      kind: 'Property',
      name: 'activePaneId',
      type: 'string | null',
      description:
        'Always a pane of the same group, or null when empty. An invalid value activates the first pane with a warning.',
    },
    {
      kind: 'Method',
      name: 'activatePane',
      type: '(paneId: string) => void',
      description: "Activates a pane and emits layoutChange with reason 'activate'. No-op if already active.",
    },
    {
      kind: 'Method',
      name: 'movePane',
      type: '(paneId: string, targetGroupId: string, index: number) => void',
      description:
        "Moves a pane, keeping its id, and emits a single layoutChange with reason 'move'. Moving to the same position is a no-op. The previously active pane's neighbour becomes active in the source group.",
    },
    {
      kind: 'Option',
      name: 'allowEmptyGroups',
      type: 'boolean',
      description: 'When false, a group whose last pane moved out is removed. Default true.',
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
    const doc = target.ownerDocument;
    let model: DockModel = createDockModel(initial);
    let allowEmptyGroups = true;
    const stage = doc.createElement('div');
    stage.style.cssText = 'display:flex;gap:1rem';
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Tab groups (JSON)');

    const groups = (): DockNode[] => model.getLayout().root.children ?? [];

    const focus = (paneId: string): void => {
      doc.getElementById(tabId(paneId))?.focus();
    };

    const renderGroup = (node: DockNode): HTMLElement => {
      const groupId = node.id ?? '';
      const panes = node.panes ?? [];
      const wrap = doc.createElement('div');
      wrap.style.cssText = 'flex:1;border:1px solid currentColor;padding:0.25rem';
      const list = doc.createElement('div');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', `Tab group ${groupId}`);
      panes.forEach((pane, index) => {
        const active = node.activePaneId === pane.id;
        const tab = doc.createElement('button');
        tab.type = 'button';
        tab.id = tabId(pane.id);
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(active));
        tab.setAttribute('aria-controls', panelId(pane.id));
        tab.tabIndex = active ? 0 : -1;
        tab.style.fontWeight = active ? 'bold' : 'normal';
        tab.textContent = pane.title ?? pane.id;
        tab.addEventListener('click', () => model.activatePane(pane.id));
        tab.addEventListener('keydown', (event) => {
          if (
            event.ctrlKey &&
            event.shiftKey &&
            (event.key === 'PageUp' || event.key === 'PageDown')
          ) {
            event.preventDefault();
            model.movePane(pane.id, groupId, index + (event.key === 'PageUp' ? -1 : 1));
            focus(pane.id);
            return;
          }
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const step = event.key === 'ArrowLeft' ? -1 : 1;
            const next = panes[(index + step + panes.length) % panes.length];
            if (next) {
              model.activatePane(next.id);
              focus(next.id);
            }
          }
        });
        list.append(tab);
      });
      wrap.append(list);
      const activePane = panes.find((p) => p.id === node.activePaneId);
      if (activePane) {
        const panel = doc.createElement('div');
        panel.id = panelId(activePane.id);
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tabId(activePane.id));
        panel.style.padding = '0.5rem';
        panel.textContent = `Content of ${activePane.title ?? activePane.id}`;
        wrap.append(panel);
      } else {
        const empty = doc.createElement('p');
        empty.textContent = 'Empty group';
        wrap.append(empty);
      }
      return wrap;
    };

    const draw = (): void => {
      stage.replaceChildren(...groups().map(renderGroup));
      readout.textContent = JSON.stringify(
        groups().map((g) => ({
          id: g.id,
          panes: (g.panes ?? []).map((p) => p.id),
          activePaneId: g.activePaneId ?? null,
        })),
        null,
        2,
      );
    };

    const bind = (): void => {
      model.on('layoutChange', draw);
    };

    const reset = (): void => {
      model = createDockModel(model.getLayout(), { allowEmptyGroups });
      bind();
      draw();
    };

    const allPaneIds = groups().flatMap((g) => (g.panes ?? []).map((p) => p.id));

    target.append(
      select(
        doc,
        'Activate pane',
        allPaneIds.map((id) => ({ value: id, label: id })),
        (id) => model.activatePane(id),
      ),
      button(doc, 'Move first tab to other group', () => {
        const all = groups();
        const source = all.find((g) => (g.panes ?? []).length > 0);
        const other = all.find((g) => g !== source);
        const first = source?.panes?.[0];
        if (!source?.id || !other?.id || !first) return;
        model.movePane(first.id, other.id, Number.POSITIVE_INFINITY);
      }),
      button(doc, 'Reverse tab order', () => {
        for (const g of groups()) {
          const ids = (g.panes ?? []).map((p) => p.id).reverse();
          ids.forEach((id, index) => {
            if (g.id) model.movePane(id, g.id, index);
          });
        }
      }),
      toggle(doc, 'Allow empty tab groups', true, (checked) => {
        allowEmptyGroups = checked;
        reset();
      }),
      stage,
      readout,
    );
    bind();
    draw();
  },
} satisfies Example;