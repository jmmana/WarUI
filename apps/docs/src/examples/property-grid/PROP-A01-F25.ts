import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F25',
  title: 'Circular references and shared objects',
  description:
    'A value that points back to an object above shows as a link; shared objects stay shared after an edit.',
  expectedBehavior:
    'Press the reference to jump to the row. Editing the shared child updates both places.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'cycles',
      label: 'cycles',
      type: 'select',
      default: 'link',
      options: [
        { value: 'link', label: 'link' },
        { value: 'error', label: 'error' },
        { value: 'expandLimit', label: 'expandLimit' },
      ],
    },
    {
      name: 'depth',
      label: 'maxDepth',
      type: 'number',
      default: 5,
      min: 1,
      max: 10,
    },
    {
      name: 'highlight',
      label: 'Show whether the child is still shared',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.cycles = 'link';\ngrid.maxDepth = 8;\ngrid.navigateToRef(['parent']);",
  ),
  async render(target, values) {
    const style = { width: 1 };
    const left: Record<string, unknown> = { name: 'left', style };
    const node = { name: 'root', left, right: { name: 'right', style } };
    left['parent'] = node;
    const grid = await renderPropertyGrid(target, {
      value: node,
      cycles: values['cycles'] as 'link' | 'error' | 'expandLimit',
      maxDepth: Number(values['depth']),
      computed: values['highlight']
        ? [
            {
              key: 'shared',
              get: (n: typeof node) => n.left['style'] === n.right.style,
            },
          ]
        : undefined,
    });
    await grid.expandAll();
  },
};

export default example;
