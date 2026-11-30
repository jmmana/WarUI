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
    orientation: 'horizontal',
    sizes: [0.2, 0.8],
    children: [
      { type: 'tabs', id: 'explorer', title: 'Explorer', activePaneId: 'files',
        panes: [{ id: 'files', kind: 'tool', title: 'Files' }] },
      { type: 'tabs', id: 'editor', title: 'Editor', activePaneId: 'main',
        panes: [{ id: 'main', kind: 'document', title: 'main.ts' }] },
    ],
  },
});

model.on('ready', () => console.log('ready'));
model.markRendered();
console.log(model.getLayout());
`;

function nest(depth: number): DockNode {
  const leaf = (id: string): DockNode => ({
    type: 'tabs',
    id,
    title: id,
    activePaneId: `${id}-pane`,
    panes: [{ id: `${id}-pane`, kind: 'tool', title: id }],
  });
  if (depth === 0) return leaf('leaf-0');
  return {
    type: 'split',
    id: `split-${depth}`,
    title: `Split ${depth}`,
    orientation: depth % 2 === 0 ? 'horizontal' : 'vertical',
    sizes: [0.3, 0.7],
    children: [leaf(`leaf-${depth}`), nest(depth - 1)],
  };
}

const presets: Record<string, DockLayout> = {
  minimal: {
    root: {
      type: 'tabs',
      id: 'main',
      title: 'Editor',
      activePaneId: 'welcome',
      panes: [{ id: 'welcome', kind: 'document', title: 'Welcome' }],
    },
  },
  'three-region': {
    root: {
      type: 'split',
      id: 'root',
      title: 'Workspace',
      orientation: 'horizontal',
      sizes: [0.2, 0.8],
      children: [
        {
          type: 'tabs',
          id: 'explorer',
          title: 'Explorer',
          activePaneId: 'files',
          panes: [{ id: 'files', kind: 'tool', title: 'Files' }],
        },
        {
          type: 'split',
          id: 'right',
          title: 'Center and console',
          orientation: 'vertical',
          sizes: [0.7, 0.3],
          children: [
            {
              type: 'documentArea',
              id: 'editor',
              title: 'Editor',
              activePaneId: 'main',
              panes: [{ id: 'main', kind: 'document', title: 'main.ts' }],
            },
            {
              type: 'tabs',
              id: 'console',
              title: 'Console',
              activePaneId: 'output',
              panes: [{ id: 'output', kind: 'tool', title: 'Output' }],
            },
          ],
        },
      ],
    },
  },
  'deeply-nested': { root: nest(8) },
};

export default {
  featureId: 'DOCK-A01-F01',
  title: 'Declarative JSON layout tree',
  description:
    'The whole workspace is described by one plain JSON object with nested nodes. Edit the JSON and apply it to re-render the dock.',
  expectedBehavior:
    'Pressing Apply re-renders the dock to match the tree exactly. Node badges show the type of each region. Invalid JSON shows an inline parse error and the previous layout stays on screen.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createDockModel',
      type: '(layout: DockLayout, options?: DockModelOptions) => DockModel',
      description:
        'Validates and normalizes a layout object. Throws DockLayoutError when the root or a node type is missing. The input is never mutated.',
    },
    {
      kind: 'Property',
      name: 'root',
      type: 'DockNode',
      description: 'Required top-level node of the layout object.',
    },
    {
      kind: 'Property',
      name: 'type',
      type: 'string',
      description:
        "Node discriminator: 'split', 'tabs' or 'documentArea'. Unknown properties on nodes are preserved.",
    },
    {
      kind: 'Property',
      name: 'children',
      type: 'DockNode[]',
      description: 'Ordered child nodes of a split.',
    },
    {
      kind: 'Method',
      name: 'getLayout',
      type: '() => DockLayout',
      description:
        'Returns a deep copy of the normalized layout. It contains only JSON data and round-trips through JSON.stringify and JSON.parse.',
    },
    {
      kind: 'Event',
      name: 'ready',
      type: '{ layout: DockLayout }',
      description:
        'Fires exactly once, after the first render calls markRendered().',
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
    let model: DockModel | undefined;
    let badges = false;
    let readyCount = 0;

    const textarea = doc.createElement('textarea');
    textarea.setAttribute('aria-label', 'Layout JSON');
    textarea.rows = 16;
    textarea.style.cssText = 'inline-size:100%;font-family:monospace';
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const stage = doc.createElement('div');

    const label = (node: DockNode): string =>
      typeof node.title === 'string' ? node.title : (node.id ?? node.type);

    const empty = (): HTMLElement => {
      const el = doc.createElement('div');
      el.dataset.empty = 'true';
      el.style.cssText = 'border:2px dashed currentColor;padding:0.5rem';
      el.textContent = 'Empty: drop a pane here';
      return el;
    };

    const renderNode = (node: DockNode): HTMLElement => {
      const el = doc.createElement('div');
      el.dataset.nodeType = node.type;
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', label(node));
      el.style.cssText =
        'border:1px solid currentColor;padding:0.25rem;min-inline-size:0';
      if (badges) {
        const badge = doc.createElement('small');
        badge.dataset.badge = 'true';
        badge.textContent = node.type;
        el.append(badge);
      }
      const children = node.children ?? [];
      if (node.type === 'split') {
        const row = doc.createElement('div');
        row.style.cssText = `display:flex;gap:0.25rem;flex-direction:${
          node.orientation === 'vertical' ? 'column' : 'row'
        }`;
        const sizes = (node.sizes as number[] | undefined) ?? [];
        children.forEach((child, index) => {
          const rendered = renderNode(child);
          rendered.style.flex = `${sizes[index] ?? 1} 1 0`;
          row.append(rendered);
        });
        el.append(row);
        if (children.length === 0) el.append(empty());
      } else if (Array.isArray(node.panes)) {
        for (const pane of node.panes) {
          const item = doc.createElement('div');
          item.setAttribute('role', 'group');
          item.setAttribute('aria-label', pane.title ?? pane.id);
          item.dataset.kind = pane.kind;
          if (node.activePaneId === pane.id) {
            item.setAttribute('aria-current', 'true');
          }
          item.style.cssText = `padding:0.25rem;${
            node.activePaneId === pane.id ? 'font-weight:bold' : ''
          }`;
          item.textContent = pane.title ?? pane.id;
          el.append(item);
        }
        if (node.panes.length === 0) el.append(empty());
      } else {
        for (const child of children) el.append(renderNode(child));
      }
      return el;
    };

    const draw = (): void => {
      if (!model) return;
      const root = doc.createElement('div');
      root.setAttribute('role', 'application');
      root.setAttribute('aria-label', 'Dock workspace');
      root.append(renderNode(model.getLayout().root));
      stage.replaceChildren(root);
    };

    const apply = (): void => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(textarea.value);
      } catch (cause) {
        error.textContent = `Invalid JSON: ${
          cause instanceof Error ? cause.message : String(cause)
        }`;
        error.hidden = false;
        return;
      }
      let next: DockModel;
      try {
        next = createDockModel(parsed as DockLayout);
      } catch (cause) {
        error.textContent = `Invalid layout: ${
          cause instanceof Error ? cause.message : String(cause)
        }`;
        error.hidden = false;
        return;
      }
      error.hidden = true;
      model = next;
      readyCount = 0;
      model.on('ready', () => {
        readyCount += 1;
      });
      draw();
      model.markRendered();
      const warnings = model.getWarnings();
      status.textContent = `ready fired: ${readyCount}; warnings: ${
        warnings.length === 0 ? 'none' : warnings.map((w) => w.code).join(', ')
      }`;
    };

    const load = (name: string): void => {
      const preset = presets[name];
      if (!preset) return;
      textarea.value = JSON.stringify(preset, null, 2);
      apply();
    };

    const layoutPanel = doc.createElement('div');
    layoutPanel.style.cssText =
      'display:grid;grid-template-columns:1fr 1fr;gap:1rem';
    const editor = doc.createElement('div');
    editor.append(textarea);
    layoutPanel.append(editor, stage);

    target.append(
      select(
        doc,
        'Preset',
        [
          { value: 'minimal', label: 'Minimal' },
          { value: 'three-region', label: 'Three-region' },
          { value: 'deeply-nested', label: 'Deeply nested' },
        ],
        load,
      ),
      toggle(doc, 'Show node type badges', false, (checked) => {
        badges = checked;
        draw();
      }),
      button(doc, 'Apply', apply),
      error,
      status,
      layoutPanel,
    );
    load('three-region');
  },
} satisfies Example;