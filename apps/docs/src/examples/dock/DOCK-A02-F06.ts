import type { Example } from '../../lib/examples.js';
import { createSplitSizing } from '@warlockcode/warui-core';
import { slider, splitView, textInput, toggle } from '../../lib/dock-demo.js';

const source = `import { createSplitSizing } from '@warlockcode/warui-core';

const sizing = createSplitSizing(
  [
    { size: 1 },
    { size: 1, minSize: '180px', maxSize: '50%' }, // properties panel
    { size: 1 },
  ],
  { containerSize: 900, splitterSize: 6, overflow: 'scroll' },
);

sizing.on('resize', ({ splitterIndex, sizes }) => {
  console.log(splitterIndex, sizes.panes.map((pane) => pane.size));
});

// The splitter stops at the limits of both neighbours.
sizing.dragSplitter(0, 1000);

// Reachable range for aria-valuemin / aria-valuemax.
console.log(sizing.getSplitterState(0));

// Constraints changed at runtime clamp on the next layout.
sizing.updatePane(1, { maxSize: '100px' });
`;

export default {
  featureId: 'DOCK-A02-F06',
  title: 'Minimum and maximum pane sizes',
  description:
    'Each pane can declare minSize and maxSize, in pixels or percent, and the splitter stops at those limits.',
  expectedBehavior:
    'Dragging stops exactly at the constraint. The overlay shows the allowed range of each splitter, and constraints are enforced on both sides of each splitter. When the container shrinks below the sum of the minimums the split scrolls or clips according to the overflow option.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'pane.minSize',
      type: 'number | string',
      description:
        "Minimum size: a number or '180px' (pixels) or '25%'. Percent limits resolve against the container size of the split at layout time. Fractional results round up.",
    },
    {
      kind: 'Property',
      name: 'pane.maxSize',
      type: 'number | string',
      description:
        "Maximum size, same grammar as minSize. Fractional results round down. If minSize is greater than maxSize, minSize wins and a min-exceeds-max warning is produced.",
    },
    {
      kind: 'Policy',
      name: 'Clamping',
      description:
        'The reachable size of the primary pane is [max(minA, total - maxB), min(maxA, total - minB)], so both neighbours are honoured at once. If that range is empty or has a single value the splitter does not move.',
    },
    {
      kind: 'Policy',
      name: 'Infeasible constraints',
      description:
        "When the minimums exceed the container, every pane sits at its minimum and SplitSizes.overflow reports the excess. The overflow option ('scroll' default, or 'clip') is exposed as SplitSizes.overflowMode for the renderer.",
    },
    {
      kind: 'Method',
      name: 'getSplitterState',
      type: '(index: number) => SplitterState | undefined',
      description:
        'valueMin and valueMax are the reachable range of the primary pane as percentages (0-100) of the parent split, for aria-valuemin and aria-valuemax; valueNow stays inside them.',
    },
    {
      kind: 'Event',
      name: 'resize',
      type: '{ splitterIndex: number; sizes: SplitSizes }',
      description: 'Fires after a splitter drag changed the sizes.',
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
    const labels = ['Left', 'Properties', 'Right'];
    const sizing = createSplitSizing(
      [
        { size: 1 },
        { size: 1, minSize: '180px', maxSize: '50%' },
        { size: 1 },
      ],
      { containerSize: 900, splitterSize: 6, overflow: 'scroll' },
    );

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Splitter state (JSON)');
    const stage = doc.createElement('div');
    stage.style.cssText = 'overflow-x:auto';

    const report = (): void => {
      const sizes = sizing.getSizes();
      status.textContent = `Container ${sizes.container}px: ${sizes.panes
        .map((p) => `${p.size}px`)
        .join(' / ')}; overflow ${sizes.overflow}px (${sizes.overflowMode})`;
      readout.textContent = JSON.stringify(
        {
          splitters: [0, 1].map((i) => sizing.getSplitterState(i)),
          warnings: sizes.warnings.map((w) => w.code),
        },
        null,
        2,
      );
    };

    const view = splitView(doc, sizing, labels, report);
    stage.append(view.element);
    const update = (): void => {
      view.refresh();
      report();
    };
    sizing.on('containerResize', update);

    const optional = (value: string): string | undefined =>
      value.trim() === '' ? undefined : value.trim();

    target.append(
      slider(doc, 'Container width (px)', 300, 1600, 900, (value) =>
        sizing.setContainerSize(value),
      ),
      textInput(doc, 'minSize (Properties)', '180px', (value) => {
        sizing.updatePane(1, { minSize: optional(value) });
        update();
      }).label,
      textInput(doc, 'maxSize (Properties)', '50%', (value) => {
        sizing.updatePane(1, { maxSize: optional(value) });
        update();
      }).label,
      toggle(doc, 'Show constraint overlay', false, (checked) => {
        view.showConstraints = checked;
        update();
      }),
      status,
      stage,
      readout,
    );
    report();
  },
} satisfies Example;