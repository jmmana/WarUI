import type { Example } from '../../lib/examples.js';
import {
  createDockModel,
  setSplitOrientation,
  type DockLayout,
  type DockModel,
} from '@warlockcode/warui-core';
import {
  button,
  createSplitView,
  select,
  type SplitView,
} from '../../lib/dock-demo.js';

const source = `import {
  createDockModel,
  setSplitOrientation,
  splitterAttributes,
} from '@warlockcode/warui-core';

let layout = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'vertical',
    sizes: [0.65, 0.35],
    children: [
      { type: 'tabs', id: 'editor', title: 'Editor' },
      { type: 'tabs', id: 'terminal', title: 'Terminal' },
    ],
  },
};

// Vertical split: Y axis, row-resize cursor, aria-orientation="horizontal".
console.log(splitterAttributes('vertical'));

// Switching orientation keeps sizes, so proportions are preserved.
layout = { ...layout, root: setSplitOrientation(layout.root, 'root', 'horizontal') };
const model = createDockModel(layout);
console.log(model.getLayout().root.sizes);
`;

const initial: DockLayout = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'vertical',
    sizes: [0.65, 0.35],
    children: [
      { type: 'tabs', id: 'editor', title: 'Editor' },
      { type: 'tabs', id: 'terminal', title: 'Terminal' },
    ],
  },
};

export default {
  featureId: 'DOCK-A02-F02',
  title: 'Vertical split orientation',
  description:
    'Panes stack top to bottom with a horizontal splitter between them. Orientation is a property of each split node.',
  expectedBehavior:
    'In vertical mode, dragging the splitter changes pane heights. Switching orientation re-lays out the panes along the other axis and keeps their proportions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'split.orientation',
      type: "'horizontal' | 'vertical'",
      description:
        "'vertical' stacks children top to bottom; the splitter spans the full width, drags along Y, uses the row-resize cursor and has aria-orientation='horizontal'.",
    },
    {
      kind: 'Function',
      name: 'splitterAttributes',
      type: "(orientation) => { axis, cursor, ariaOrientation }",
      description:
        'Maps a split orientation to its drag axis, cursor and the splitter aria-orientation.',
    },
    {
      kind: 'Function',
      name: 'setSplitOrientation',
      type: '(root: DockNode, nodeId: string, orientation) => DockNode',
      description:
        'Returns a new root with the split re-oriented. Sizes and children are kept, so proportions are preserved. Throws DockLayoutError for an unknown split.',
    },
    {
      kind: 'Property',
      name: 'sizes',
      type: 'number[]',
      description: 'Fractions of the available space along the split axis.',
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
    let orientation: 'horizontal' | 'vertical' = 'vertical';

    const readout = doc.createElement('pre');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Pane sizes');
    const stage = doc.createElement('div');
    stage.style.cssText =
      'inline-size:100%;block-size:16rem;border:1px solid currentColor;box-sizing:border-box';

    const refresh = (): void => {
      if (!model || !view) return;
      const root = model.getLayout().root;
      const sizes = (root.sizes as number[] | undefined) ?? [];
      const current = view;
      readout.textContent =
        `Orientation: ${orientation}\n` +
        (root.children ?? [])
          .map(
            (child, i) =>
              `${String(child.title ?? child.id)}: ${((sizes[i] ?? 0) * 100).toFixed(
                1,
              )}% (${current.paneSize(child.id ?? '')} px)`,
          )
          .join('\n');
    };

    const load = (layout: DockLayout): void => {
      const next = createDockModel(layout);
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

    const toggleOrientation = select(
      doc,
      'Orientation',
      [
        { value: 'vertical', label: 'Vertical' },
        { value: 'horizontal', label: 'Horizontal' },
      ],
      (value) => {
        if (!model) return;
        orientation = value === 'horizontal' ? 'horizontal' : 'vertical';
        const layout = model.getLayout();
        load({
          ...layout,
          root: setSplitOrientation(layout.root, 'root', orientation),
        });
      },
    );

    const reset = (): void => {
      orientation = 'vertical';
      const el = toggleOrientation.querySelector('select');
      if (el) el.value = 'vertical';
      load(initial);
    };

    target.append(toggleOrientation, button(doc, 'Reset layout', reset), stage, readout);
    load(initial);
  },
} satisfies Example;