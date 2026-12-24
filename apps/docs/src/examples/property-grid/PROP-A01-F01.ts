import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F01',
  title: 'Bind a plain object',
  description:
    'defaultValue gives the grid its own copy of the object: one row per property, and getValue() returns the edited object.',
  expectedBehavior:
    'Edit a row and press Read getValue(): it holds the edit. The object in the code is never changed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'preview',
      label: 'Show live JSON preview',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "const settings = { title: 'Dashboard', width: 640, visible: true, theme: 'dark' };\ngrid.defaultValue = settings;\ngrid.onValueChange = () => console.log(grid.getValue());",
  ),
  async render(target, values) {
    let grid: WarPropertyGrid | undefined;
    let show = (_: string) => {};
    const read = () => show(JSON.stringify(grid!.getValue(), null, 2));
    grid = await renderPropertyGrid(target, {
      defaultValue: {
        title: 'Dashboard',
        width: 640,
        visible: true,
        theme: 'dark',
      },
      onValueChange: () => values['preview'] && read(),
    });
    addButton(target, 'Read getValue()', read);
    show = addPanel(target, 'Value');
    if (values['preview']) read();
  },
};

export default example;
