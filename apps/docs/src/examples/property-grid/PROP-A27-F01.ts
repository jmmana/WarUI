import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F01',
  title: 'State snapshot: getState and setState',
  description: 'The whole view as plain data, taken and put back in one step.',
  expectedBehavior:
    'Capture the state, change the grid, then apply: the captured view comes back.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'merge',
      label: 'merge (off: replace)',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'state',
      label: 'State to apply (JSON)',
      type: 'text',
      default: '{"version":1,"searchText":"width","splitterWidth":55}',
    },
  ],
  sources: propertyGridSources(
    'const saved = JSON.stringify(grid.getState());\nawait grid.setState(JSON.parse(saved), { merge: true });',
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      value: { width: 120, height: 40, color: 'ink' },
      descriptors: {
        width: { category: 'Size' },
        height: { category: 'Size' },
        color: { category: 'Look' },
      },
    });
    const show = addPanel(target, 'getState()', true);
    try {
      await grid.setState(JSON.parse(String(values['state'])), {
        merge: values['merge'] !== false,
      });
    } catch {
      show('The text is not JSON.');
    }
    await grid.updateComplete;
    show(JSON.stringify(grid.getState()));
  },
};

export default example;
