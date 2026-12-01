import type { Example } from '../../lib/examples.js';
import {
  computeRects,
  createDockModel,
  type DockLayout,
  type DockModel,
  type DockNode,
} from '@warlockcode/warui-core';
import {
  createSplitView,
  select,
  toggle,
  type SplitView,
} from '../../lib/dock-demo.js';

const source = `import { computeRects, createDockModel } from '@warlockcode/warui-core';

const leaf = (id, title) => ({ type: 'tabs', id, title });

// H[ Sidebar | V[ Editor , H[ Terminal | Problems ] ] ]
const model = createDockModel({
  root: {
    type: 'split', id: 'root', orientation: 'horizontal', sizes: [0.2, 0.8],
    children: [
      leaf('sidebar', 'Sidebar'),
      {
        type: 'split', id: 'right', orientation: 'vertical', sizes: [0.65, 0.35],
        children: [
          leaf('editor', 'Editor'),
          {
            type: 'split', id: 'bottom', orientation: 'horizontal', sizes: [0.5, 0.5],
            children: [leaf('terminal', 'Terminal'), leaf('problems', 'Problems')],
          },
        ],
      },
    ],
  },
});

// A splitter only changes its own parent split.
model.setSizes('bottom', [0.3, 0.7]);

// getLayout() mirrors the rendered nesting; computeRects() resolves pixels.
console.log(model.getLayout().root);
console.log(computeRects(model.getLayout().root, 1000, 600, 6));
`;

const leaf = (id: string, title: string): DockNode => ({
  type: 'tabs',
  id,
  title,
  activePaneId: `${id}-pane`,
  panes: [{ id: `${id}-pane`, kind: 'tool', title }],
});

function build(depth: number): DockLayout {
  const problems: DockNode =
    depth >= 4
      ? {
          type: 'split',
          id: 'problems-split',
          orientation: 'vertical',
          sizes: [0.6, 0.4],
          children: [leaf('problems', 'Problems'), leaf('output', 'Output')],
        }
      : leaf('problems', 'Problems');
  const bottom: DockNode =
    depth >= 3
      ? {
          type: 'split',
          id: 'bottom',
          orientation: 'horizontal',
          sizes: [0.5, 0.5],
          children: [leaf('terminal', 'Terminal'), problems],
        }
      : leaf('terminal', 'Terminal');
  const right: DockNode =
    depth >= 2
      ? {
          type: 'split',
          id: 'right',
          orientation: 'vertical',
          sizes: [0.65, 0.35],
          children: [leaf('editor', 'Editor'), bottom],
        }
      : leaf('editor', 'Editor');
  return {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.2, 0.8],
      children: [leaf('sidebar', 'Sidebar'), right],
    },
  };
}

export default {
  featureId: 'DOCK-A02-F03',
  title: 'Nested mixed-orientation splits',
  description:
    'Split nodes can contain other split nodes, which produces arbitrary layouts of horizontal and vertical regions. Each splitter only affects its own parent split.',
  expectedBehavior:
    'Each splitter resizes only its sibling panes. Resizing an outer split scales the inner subtree proportionally, and the tree inspector shows the sizes committed when each drag ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'split.children',
      type: 'DockNode[]',
      description: 'A child can itself be a split, to any depth.',
    },
    {
      kind: 'Property',
      name: 'split.orientation',
      type: "'horizontal' | 'vertical'",
      description: 'Set per split node, so nested splits can alternate axes.',
    },
    {
      kind: 'Property',
      name: 'sizes',
      type: 'number[]',
      description:
        'Fractions per split. Inner fractions are relative to their own parent, so an outer resize keeps inner ratios.',
    },
    {
      kind: 'Method',
      name: 'getLayout',
      type: '() => DockLayout',
      description:
        'Returns a deep copy of the tree; its nesting matches the rendered splits.',
    },
    {
      kind: 'Function',
      name: 'computeRects',
      type: '(root, width, height, splitterPx?) => Map<string, Rect>',
      description:
        'Resolves the pixel rectangle of every node with an id by recursing through nested splits.',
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
    let view: SplitView | undefined;
    let outlines = false;
    let depth = 3;

    const inspector = doc.createElement('pre');
    inspector.setAttribute('aria-label', 'Layout tree inspector');
    const stage = doc.createElement('div');
    stage.style.cssText =
      'inline-size:100%;block-size:20rem;border:1px solid currentColor;box-sizing:border-box';

    const describe = (
      node: DockNode,
      indent: string,
      share: number | undefined,
      lines: string[],
    ): void => {
      const name = String(node.title ?? node.id ?? node.type);
      const kind =
        node.type === 'split'
          ? `${node.orientation === 'vertical' ? 'V' : 'H'} split`
          : node.type;
      const px = view && node.id ? ` ${view.paneSize(node.id)}px` : '';
      lines.push(
        `${indent}${name} [${kind}]${
          share === undefined ? '' : ` ${(share * 100).toFixed(1)}%`
        }${px}`,
      );
      const sizes = (node.sizes as number[] | undefined) ?? [];
      (node.children ?? []).forEach((child, i) =>
        describe(child, `${indent}  `, sizes[i], lines),
      );
    };

    const refresh = (): void => {
      if (!model) return;
      const lines: string[] = [];
      describe(model.getLayout().root, '', undefined, lines);
      inspector.textContent = lines.join('\n');
    };

    const load = (): void => {
      const next = createDockModel(build(depth));
      const nextView = createSplitView(doc, next);
      model = next;
      view = nextView;
      next.on('layoutChange', () => {
        if (model === next) refresh();
      });
      stage.replaceChildren(nextView.element);
      nextView.setOutlines(outlines);
      refresh();
      doc.defaultView?.requestAnimationFrame?.(refresh);
    };

    // Referenced to document that pixel rects can be derived from the tree.
    void computeRects;

    const depthSelect = select(
      doc,
      'Nesting depth',
      [1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) })),
      (value) => {
        depth = Number(value);
        load();
      },
    );
    const depthEl = depthSelect.querySelector('select');
    if (depthEl) depthEl.value = String(depth);

    target.append(
      depthSelect,
      toggle(doc, 'Show split outlines', false, (checked) => {
        outlines = checked;
        view?.setOutlines(checked);
      }),
      stage,
      inspector,
    );
    load();
  },
} satisfies Example;