import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  type DockLayout,
  type DockModel,
} from '@warlockcode/warui-core';
import {
  button,
  createSplitView,
  type SplitView,
} from '../../lib/dock-demo.js';

const source = `import { createDockModel, dragDivider } from '@warlockcode/warui-core';

const model = createDockModel({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      { type: 'tabs', id: 'navigator', title: 'Navigator' },
      { type: 'tabs', id: 'editor', title: 'Editor' },
    ],
  },
});

// While dragging: +N px for the left pane and -N px for the right pane.
const containerPx = 1000;
const splitterPx = 6;
const sizes = dragDivider([0.3, 0.7], 0, 40, containerPx, splitterPx);

// Commit once, when the drag ends.
model.setSizes('root', sizes);
console.log(model.getLayout().root.sizes);
`;

const initial: DockLayout = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      { type: 'tabs', id: 'navigator', title: 'Navigator' },
      { type: 'tabs', id: 'editor', title: 'Editor' },
    ],
  },
};

export default {
  featureId: 'DOCK-A02-F01',
  title: 'Basic horizontal split with draggable splitter',
  description:
    'Two panes sit side by side, separated by a splitter that the user drags to change the space each pane receives.',
  expectedBehavior:
    'Dragging the splitter left or right resizes both panes in real time. The combined width always equals the container width, and the size readouts update when the drag ends. Releasing outside the container still ends the drag, and text selection is suppressed while dragging.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'layout.root',
      type: 'DockNode',
      description: 'Top-level node of the layout; here a horizontal split.',
    },
    {
      kind: 'Property',
      name: 'split.orientation',
      type: "'horizontal' | 'vertical'",
      description:
        "'horizontal' places children side by side with a vertical splitter bar.",
    },
    {
      kind: 'Property',
      name: 'split.children',
      type: 'DockNode[]',
      description: 'Ordered panes; a splitter sits between each pair.',
    },
    {
      kind: 'Property',
      name: 'sizes',
      type: 'number[]',
      description:
        'Fractions of the available space, one per child, always summing to 1.',
    },
    {
      kind: 'Function',
      name: 'dragDivider',
      type: '(sizes, dividerIndex, deltaPx, containerPx, splitterPx?, minSize?) => number[]',
      description:
        'Returns new sizes after dragging a splitter by deltaPx: the first pane changes by +deltaPx, the second by -deltaPx, clamped to the minimum size.',
    },
    {
      kind: 'Function',
      name: 'computePaneSizes',
      type: '(sizes, containerPx, splitterPx?) => number[]',
      description:
        'Pane sizes in px; pane sizes plus splitter thickness equal the container.',
    },
    {
      kind: 'Method',
      name: 'setSizes',
      type: '(nodeId: string, sizes: number[]) => void',
      description:
        "Commits sizes of a split node and emits one layoutChange with reason 'resize'. Call it once when a drag ends.",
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

    const readout = doc.createElement('pre');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Pane sizes');
    const stage = doc.createElement('div');
    stage.style.cssText =
      'inline-size:100%;block-size:14rem;border:1px solid currentColor;box-sizing:border-box';

    const refresh = (): void => {
      if (!model || !view) return;
      const root = model.getLayout().root;
      const sizes = (root.sizes as number[] | undefined) ?? [];
      const current = view;
      readout.textContent = (root.children ?? [])
        .map(
          (child, i) =>
            `${String(child.title ?? child.id)}: ${((sizes[i] ?? 0) * 100).toFixed(
              1,
            )}% (${current.paneSize(child.id ?? '')} px)`,
        )
        .join('\n');
    };

    const load = (): void => {
      const next = createDockModel(initial);
      const nextView = createSplitView(doc, next);
      model = next;
      view = nextView;
      next.on('layoutChange', () => {
        if (model === next) refresh();
      });
      stage.replaceChildren(nextView.element);
      nextView.draw();
      refresh();
      doc.defaultView?.requestAnimationFrame?.(refresh);
    };

    target.append(button(doc, 'Reset layout', load), stage, readout);
    load();
  },
} satisfies Example;