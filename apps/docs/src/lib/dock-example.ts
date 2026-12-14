import type { WarDockManager } from '@warlockcode/warui';
import type { DockLayout } from '@warlockcode/warui-core';
import { defineKitExample } from './kit-example.js';

export const demoLayout = (): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.25, 0.75],
    children: [
      {
        type: 'tabs',
        id: 'explorer',
        title: 'Explorer',
        activePaneId: 'files',
        panes: [
          { id: 'files', kind: 'tool', title: 'Files', icon: '▤' },
          { id: 'search', kind: 'tool', title: 'Search', icon: '⌕' },
          { id: 'outline', kind: 'tool', title: 'Outline', icon: '≡' },
        ],
      },
      {
        type: 'split',
        id: 'right',
        orientation: 'vertical',
        sizes: [0.7, 0.3],
        children: [
          {
            type: 'documentArea',
            id: 'editor',
            title: 'Editor',
            activePaneId: 'readme',
            panes: [
              { id: 'readme', kind: 'document', title: 'README.md' },
              { id: 'index', kind: 'document', title: 'index.ts' },
              { id: 'styles', kind: 'document', title: 'styles.css' },
              { id: 'data', kind: 'document', title: 'data.json' },
            ],
          },
          {
            type: 'tabs',
            id: 'panel',
            title: 'Panel',
            activePaneId: 'console',
            panes: [
              { id: 'console', kind: 'tool', title: 'Console' },
              { id: 'problems', kind: 'tool', title: 'Problems' },
            ],
          },
        ],
      },
    ],
  },
});

export const warDockExample = defineKitExample<WarDockManager>({
  tag: 'war-dock-manager',
  react: 'WarDockManager',
  events: [
    'war-pane-activate',
    'war-pane-close',
    'war-pane-reorder',
    'war-pane-dock',
    'war-pane-float',
    'war-maximize',
  ],
  prepare(dock, { el }) {
    dock.setAttribute('label', 'Workspace');
    dock.layout = demoLayout();
    const names: Record<string, string> = {
      files: 'src, docs, tests',
      search: 'Type to search',
      outline: 'Symbols of the open file',
      readme: '# README',
      index: 'export const a = 1;',
      styles: 'body { margin: 0 }',
      data: '{ "ok": true }',
      console: '> ready',
      problems: 'No problems',
    };
    for (const [id, text] of Object.entries(names)) {
      dock.append(el('div', text, { slot: id }));
    }
  },
  show: (dock) => dock.activatePane('readme'),
});

/** Adds `count` documents to the editor group so the strip overflows. */
export function addTabs(dock: WarDockManager, count: number): void {
  const layout = dock.getLayout();
  if (!layout) return;
  const stack = [layout.root];
  while (stack.length) {
    const node = stack.pop();
    if (!node) continue;
    if (node.id === 'editor' && node.panes) {
      for (let i = 1; i <= count; i += 1) {
        node.panes.push({
          id: `extra-${i}`,
          kind: 'document',
          title: `document-${i}.ts`,
        });
        const body = dock.ownerDocument.createElement('div');
        body.slot = `extra-${i}`;
        body.textContent = `Document ${i}`;
        dock.append(body);
      }
    }
    stack.push(...(node.children ?? []));
  }
  dock.layout = layout;
}
