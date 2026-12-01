import type { Example } from '../../lib/examples.js';
import { createSplitSizing, type SplitSizeUnit } from '@warlockcode/warui-core';
import { numberInput, select, slider, splitView } from '../../lib/dock-demo.js';

const source = `import { createSplitSizing } from '@warlockcode/warui-core';

// Three proportional panes with weights 1, 2 and 1.
const sizing = createSplitSizing(
  [{ size: 1 }, { size: 2 }, { size: 1 }],
  { containerSize: 800, splitterSize: 6 },
);

sizing.on('containerResize', ({ sizes }) => {
  console.log(sizes.panes.map((pane) => pane.size));
});

sizing.setContainerSize(1600); // ratio 1:2:1 is kept

// Dragging a splitter rewrites the weights from the new visual ratio.
sizing.dragSplitter(0, 300);
console.log(sizing.getPanes());

// Percentages are weights too and are normalised: '50%' + '25%' fills the split.
`;

export default {
  featureId: 'DOCK-A02-F04',
  title: 'Proportional sizing with weights',
  description:
    'Panes are sized as proportions (percentages or relative weights), so the layout scales with the container.',
  expectedBehavior:
    'Changing the container width keeps the 1:2:1 ratio within 1px of rounding. Dragging a splitter rewrites the weights so the new ratio survives later container resizes. Percent values that do not sum to 100 are normalised.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSplitSizing',
      type: '(panes: SplitPane[], options: SplitSizingOptions) => SplitSizing',
      description:
        'Stateful sizing for one split. Proportional mode is the default: a pane without sizeUnit px shares the space by weight.',
    },
    {
      kind: 'Property',
      name: 'pane.size',
      type: 'number | string',
      description:
        "Grammar: 2 (weight), '30%' (percent), '240px' (pixels). A missing size means weight 1. Negative or NaN values count as 0 and produce an invalid-size warning.",
    },
    {
      kind: 'Property',
      name: 'pane.sizeUnit',
      type: "'weight' | '%' | 'px'",
      description:
        "Unit for a numeric size; default 'weight'. Weights and percentages are both relative shares of the proportional space, so they are normalised by their sum: 50% and 25% resolve to 2:1. If all weights are zero the space is shared equally (zero-weights warning).",
    },
    {
      kind: 'Function',
      name: 'resolveSplitSizes',
      type: '(panes, containerSize, options?) => SplitSizes',
      description:
        'Pure resolver. Sizes are whole pixels; rounding remainders go to the largest fractional parts, ties to the lower index, so panes never leave a gap or overflow.',
    },
    {
      kind: 'Method',
      name: 'dragSplitter',
      type: '(index: number, size: number) => boolean',
      description:
        'Moves the splitter after pane index and rewrites the proportional weights from the resolved pixel sizes.',
    },
    {
      kind: 'Event',
      name: 'containerResize',
      type: '{ containerSize: number; sizes: SplitSizes }',
      description: 'Fires when setContainerSize changes the container size.',
    },
    {
      kind: 'Accessibility',
      name: 'aria-valuenow',
      description:
        'getSplitterState(index).valueNow is the size of the primary pane as a percentage (0-100) of the parent split.',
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
    const labels = ['Left', 'Center', 'Right'];
    const sizing = createSplitSizing([{ size: 1 }, { size: 2 }, { size: 1 }], {
      containerSize: 800,
      splitterSize: 6,
    });

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Resolved sizes (JSON)');
    const stage = doc.createElement('div');
    stage.style.cssText = 'overflow-x:auto';

    const report = (): void => {
      const sizes = sizing.getSizes();
      status.textContent = `Container ${sizes.container}px: ${sizes.panes
        .map((p) => `${p.size}px`)
        .join(' / ')}`;
      readout.textContent = JSON.stringify(
        {
          panes: sizes.panes.map(({ configured, size }) => ({ configured, size })),
          warnings: sizes.warnings.map((w) => w.code),
        },
        null,
        2,
      );
    };

    const inputs = labels.map((name, index) =>
      numberInput(doc, `${name} weight`, [1, 2, 1][index] ?? 1, (value) => {
        sizing.updatePane(index, { size: value });
        view.refresh();
        report();
      }),
    );
    const sync = (): void => {
      sizing.getSizes().panes.forEach((pane, index) => {
        const field = inputs[index];
        if (field) field.input.value = String(Math.round(pane.configured.value * 100) / 100);
      });
    };
    const view = splitView(doc, sizing, labels, () => {
      sync();
      report();
    });
    stage.append(view.element);
    sizing.on('containerResize', () => {
      view.refresh();
      report();
    });

    const unit = select(
      doc,
      'Display unit',
      [
        { value: 'weight', label: 'weight' },
        { value: '%', label: '%' },
      ],
      (value) => {
        const next: SplitSizeUnit = value === '%' ? '%' : 'weight';
        const panes = sizing.getSizes().panes;
        const total = panes.reduce((a, p) => a + p.configured.value, 0);
        panes.forEach((pane, index) => {
          sizing.updatePane(
            index,
            next === '%' && total > 0
              ? { size: (pane.configured.value / total) * 100, sizeUnit: '%' }
              : { sizeUnit: next },
          );
        });
        sync();
        view.refresh();
        report();
      },
    );

    target.append(
      slider(doc, 'Container width (px)', 300, 1600, 800, (value) =>
        sizing.setContainerSize(value),
      ),
      ...inputs.map((field) => field.label),
      unit,
      status,
      stage,
      readout,
    );
    report();
  },
} satisfies Example;