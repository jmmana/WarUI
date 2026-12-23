import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F20',
  title: 'Maps, Sets and other collections',
  description:
    'Map entries are key and value rows and Set items rows; copy on write makes a new Map or Set.',
  expectedBehavior:
    'Toggle a flag or rename a key: the order stays. A Set refuses a duplicate.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'keys', label: 'mapKeyEditable', type: 'checkbox', default: true },
    {
      name: 'strategy',
      label: 'updateStrategy',
      type: 'select',
      default: 'copyOnWrite',
      options: [
        { value: 'copyOnWrite', label: 'copyOnWrite' },
        { value: 'mutate', label: 'mutate' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.value = { flags: new Map([['beta', true]]), tags: new Set(['a']) };\ngrid.collections = { mapKeyEditable: true };",
  ),
  async render(target, values) {
    let show = (_: string) => {};
    type Bound = { flags: Map<string, boolean>; tags: Set<string> };
    const grid = await renderPropertyGrid(target, {
      value: {
        flags: new Map([
          ['beta', true],
          ['dark', false],
        ]),
        tags: new Set(['a', 'b']),
        created: new Date(2026, 0, 15),
        pattern: /ab+c/i,
        cache: new WeakMap(),
      },
      collections: { mapKeyEditable: Boolean(values['keys']) },
      updateStrategy: values['strategy'] as 'mutate' | 'copyOnWrite',
      onPropertyChange: () => {
        const { flags, tags } = grid.getValue() as Bound;
        show(
          `flags ${JSON.stringify([...flags])}\ntags ${JSON.stringify([...tags])}`,
        );
      },
    });
    await grid.expandAll();
    show = addPanel(target, 'Values');
  },
};

export default example;
