import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F22',
  title: 'Changing descriptors at run time',
  description:
    'setDescriptors, patchDescriptor, addDescriptor and removeDescriptor change the descriptors of a grid in place; beginUpdate and endUpdate make several changes one. Added and removed rows are announced.',
  expectedBehavior:
    'Focus and closed categories stay. Raising the maximum of width clears its error. A batch sends one event.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'batch', label: 'Batch', type: 'checkbox', default: false },
  ],
  sources: propertyGridSources(
    "await grid.beginUpdate();\nawait grid.addDescriptor('plugin', { label: 'Plugin' });\nawait grid.patchDescriptor('width', { constraints: { max: 200 } });\nawait grid.removeDescriptor('notes');\nawait grid.endUpdate();",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => undefined;
    const grid = await renderPropertyGrid(
      target,
      {
        descriptors: [
          {
            key: 'width',
            label: 'Width',
            category: 'Size',
            constraints: { max: 100 },
          },
          { key: 'height', label: 'Height', category: 'Size' },
          { key: 'title', label: 'Title', category: 'Text' },
          { key: 'notes', label: 'Notes', category: 'Text' },
        ],
        value: {
          width: 150,
          height: 40,
          title: 'Box',
          notes: 'n',
          plugin: 'on',
        },
      },
      {
        'war-descriptors-resolved': (event) =>
          show(
            `resolved: ${(event as CustomEvent<{ descriptors: unknown[] }>).detail.descriptors.length}`,
          ),
      },
    );
    const run = async (change: () => Promise<void>) => {
      if (values['batch']) await grid.beginUpdate();
      await change();
      if (values['batch']) await grid.endUpdate();
    };
    addButton(target, 'Add plugin', () =>
      run(() => grid.addDescriptor('plugin', { label: 'Plugin' })),
    );
    addButton(target, 'Allow width 200', () =>
      run(() => grid.patchDescriptor('width', { constraints: { max: 200 } })),
    );
    addButton(target, 'Remove notes', () =>
      run(() => grid.removeDescriptor('notes')),
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
