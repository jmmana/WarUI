import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F14',
  title: 'Computed values',
  description:
    'computed rows are read only and follow the paths in deps; recomputeAll() works them all out again.',
  expectedBehavior:
    'Editing width recomputes and flashes area and perimeter only. Without deps they follow every edit.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'deps', label: 'Declare deps', type: 'checkbox', default: true },
    {
      name: 'announce',
      label: 'announceComputed',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.computed = [\n  { key: 'area', get: (r) => r.width * r.height, deps: ['width', 'height'] },\n];\ngrid.recomputeAll();",
  ),
  async render(target, values) {
    type Box = { width: number; height: number };
    let show = (_: string) => {};
    const deps = values['deps'] ? ['width', 'height'] : undefined;
    const grid = await renderPropertyGrid(target, {
      value: { width: 4, height: 5, name: 'Plot' },
      computed: [
        { key: 'area', deps, get: (box: Box) => box.width * box.height },
        {
          key: 'perimeter',
          deps,
          get: (box: Box) => 2 * (box.width + box.height),
        },
      ],
      announceComputed: Boolean(values['announce']),
    });
    grid.addEventListener('war-value-change', async () => {
      await grid.updateComplete;
      const rows = grid.shadowRoot!.querySelectorAll(
        '[part~="recomputed"] .label',
      );
      show(
        `recomputed: ${[...rows].map((r) => r.textContent).join(', ') || 'none'}`,
      );
    });
    addButton(target, 'recomputeAll()', () => grid.recomputeAll());
    show = addPanel(target, 'Recomputed rows');
  },
};

export default example;
