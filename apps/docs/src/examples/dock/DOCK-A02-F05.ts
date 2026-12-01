import type { Example } from '../../lib/examples.js';
import { createSplitSizing } from '@warlockcode/warui-core';
import { numberInput, select, slider, splitView } from '../../lib/dock-demo.js';

const source = `import { createSplitSizing } from '@warlockcode/warui-core';

const sizing = createSplitSizing(
  [
    { size: 240, sizeUnit: 'px' }, // Tools
    { size: 60, sizeUnit: '%' },   // Content: 60% of the remainder
    { size: 40, sizeUnit: '%' },   // Preview: 40% of the remainder
  ],
  { containerSize: 1000, splitterSize: 6 },
);

// Worked example at 1000px: 1000 - 2 * 6 (splitters) = 988px available,
// Tools keeps 240px, Content and Preview share 748px as 60/40.
console.log(sizing.getSizes().panes);
// each entry: { configured: { value, unit }, size, minSize, maxSize }

// Only the proportional panes change when the container resizes.
sizing.setContainerSize(1400);

// Dragging next to a pixel pane updates the pixel value and rebalances the rest.
sizing.dragSplitter(0, 300);

// Switch a unit at runtime; the visual size is kept.
sizing.setPaneUnit(0, '%');
`;

export default {
  featureId: 'DOCK-A02-F05',
  title: 'Pixel and mixed pixel/proportional sizing',
  description:
    'Pixel panes keep their size when the container resizes, while proportional panes share the remaining space.',
  expectedBehavior:
    'When the container resizes, only the proportional panes change. Dragging the splitter between a pixel pane and a proportional pane updates the pixel value and rebalances the proportions. When pixel panes exceed the container they shrink proportionally down to their minimums.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: "pane.sizeUnit: 'px'",
      type: "'px'",
      description:
        "Absolute size. A pixel pane keeps its exact width across container resizes unless minSize or maxSize forces a change. '240px' is shorthand for size 240 with unit px.",
    },
    {
      kind: 'Method',
      name: 'getSizes',
      type: '() => SplitSizes',
      description:
        'Returns for every pane the configured value with its unit (configured) and the resolved whole-pixel size (size), plus overflow, unused and warnings.',
    },
    {
      kind: 'Policy',
      name: 'Space resolution',
      description:
        'Pixel panes are resolved first; proportional panes share what is left after pixel panes and splitters, by normalised weight.',
    },
    {
      kind: 'Policy',
      name: 'Overflow',
      description:
        'When pixel panes (plus proportional minimums) exceed the container, pixel panes shrink proportionally to their shrinkable amount (size - minSize). If even the minimums do not fit, every pane sits at its minimum and SplitSizes.overflow reports the excess.',
    },
    {
      kind: 'Policy',
      name: 'Underflow',
      description:
        'When only pixel panes are present and the container is wider, the last pane that can grow (scanning from the end, respecting maxSize) takes the remainder; space nobody can take is reported as unused.',
    },
    {
      kind: 'Method',
      name: 'setPaneUnit',
      type: '(index: number, unit: SplitSizeUnit) => void',
      description: 'Switches the unit of a pane while keeping its current visual size.',
    },
    {
      kind: 'Accessibility',
      name: 'aria-valuetext',
      description: "A pixel pane announces its size, for example '240 pixels'.",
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
    const labels = ['Tools', 'Content', 'Preview'];
    const sizing = createSplitSizing(
      [
        { size: 240, sizeUnit: 'px' },
        { size: 60, sizeUnit: '%' },
        { size: 40, sizeUnit: '%' },
      ],
      { containerSize: 1000, splitterSize: 6 },
    );

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'getSizes() (JSON)');
    const stage = doc.createElement('div');
    stage.style.cssText = 'overflow-x:auto';

    const report = (): void => {
      const sizes = sizing.getSizes();
      status.textContent = `Container ${sizes.container}px: ${sizes.panes
        .map((p) => `${p.size}px`)
        .join(' / ')}; overflow ${sizes.overflow}px; unused ${sizes.unused}px`;
      readout.textContent = JSON.stringify(
        sizes.panes.map(({ configured, size }) => ({ configured, size })),
        null,
        2,
      );
    };

    const initial = [240, 60, 40];
    const inputs = labels.map((name, index) =>
      numberInput(doc, `${name} size`, initial[index] ?? 1, (value) => {
        sizing.updatePane(index, {
          size: value,
          sizeUnit: sizing.getSizes().panes[index]?.configured.unit,
        });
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

    const units = labels.map((name, index) =>
      select(
        doc,
        `${name} unit`,
        [
          { value: 'px', label: 'px' },
          { value: '%', label: '%' },
        ],
        (value) => {
          sizing.setPaneUnit(index, value === 'px' ? 'px' : '%');
          sync();
          view.refresh();
          report();
        },
        index === 0 ? 'px' : '%',
      ),
    );

    target.append(
      slider(doc, 'Container width (px)', 300, 1600, 1000, (value) =>
        sizing.setContainerSize(value),
      ),
      ...units,
      ...inputs.map((field) => field.label),
      status,
      stage,
      readout,
    );
    report();
  },
} satisfies Example;