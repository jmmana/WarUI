import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const DESCRIPTORS = {
  lineWidth: { type: 'number', defaultValue: 1 },
  showLegend: { type: 'boolean', defaultValue: true },
  showGrid: { type: 'boolean', defaultValue: false },
  opacity: { type: 'number', defaultValue: 100 },
  theme: { defaultValue: 'light' },
  decimals: { type: 'number', defaultValue: 2 },
} as const;

const createSettings = () => ({
  lineWidth: 1,
  showLegend: true,
  showGrid: false,
  opacity: 100,
  theme: 'light',
  decimals: 2,
  title: 'Sales',
  dataSourceId: 'ds-1',
});

const example: Example = {
  featureId: 'PROP-A15-F11',
  title: 'Accept changes after saving',
  description:
    'acceptChanges makes the current values the original ones, all of them or some paths. markDirty forces one to be dirty.',
  expectedBehavior:
    'A successful save clears the dirty marks, a failed one keeps them, and a partial accept clears only the paths given. Bold stays.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'latency (ms)',
      type: 'number',
      default: 500,
      min: 0,
      max: 3000,
    },
    { name: 'fail', label: 'save fails', type: 'checkbox', default: false },
    {
      name: 'paths',
      label: 'accept only (comma separated)',
      type: 'text',
      default: '',
    },
  ],
  sources: propertyGridSources(
    "await api.save(grid.value);\ngrid.acceptChanges();\ngrid.acceptChanges(['title']);\ngrid.markDirty('title');",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      value: createSettings(),
      descriptors: DESCRIPTORS,
      highlightNonDefault: true,
    });
    const status = target.ownerDocument.createElement('p');
    status.setAttribute('role', 'status');
    target.append(status);
    for (const [key, value] of [
      ['lineWidth', 3],
      ['opacity', 80],
      ['theme', 'dark'],
      ['title', 'Profit'],
    ] as const)
      await grid.setValue(key, value);
    addButton(target, 'Save', async () => {
      status.textContent = 'Saving…';
      await new Promise((done) => setTimeout(done, Number(values['latency'])));
      if (values['fail']) return (status.textContent = 'Saving failed');
      const paths = String(values['paths'])
        .split(',')
        .map((one) => one.trim());
      const some = paths.filter(Boolean);
      grid.acceptChanges(some.length ? some : undefined);
      status.textContent = 'Changes saved';
      return undefined;
    });
    addButton(target, 'Mark showGrid dirty', () => grid.markDirty('showGrid'));
  },
};

export default example;
