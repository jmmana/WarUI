import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

type State = Parameters<
  HTMLElementTagNameMap['war-property-grid']['setState']
>[0];

const example: Example = {
  featureId: 'PROP-A05-F20',
  title: 'Saving the view',
  description:
    'getState and setState carry the sort mode, direction, category order, pins and open headings. sorting.persistState keeps them in localStorage under persistKey; it is off by default and nothing is sent anywhere. A comparator function is not saved, only the name of the mode.',
  expectedBehavior:
    'setState brings back what was saved. With persistState, "reload demo" restores the sort mode, direction and pins.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'persist',
      label: 'sorting.persistState',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.sorting = { persistState: true, persistKey: 'my-view' };\nconst saved = grid.getState();\nawait grid.setState(saved);",
  ),
  async render(target, values) {
    let saved: State | undefined;
    const draw = async () => {
      const grid = await renderPropertyGrid(target, {
        sorting: {
          persistState: Boolean(values['persist']),
          persistKey: 'war-property-grid-demo',
          allowUserPinning: true,
        },
        value: { width: 120, color: 'red', height: 40, name: 'box' },
      });
      const show = addPanel(target, 'State');
      addButton(target, 'Alphabetical', () => grid.setSortMode('alphabetical'));
      addButton(target, 'getState()', () => {
        saved = grid.getState();
        show(JSON.stringify(saved));
      });
      addButton(target, 'setState(saved)', () => saved && grid.setState(saved));
      addButton(target, 'Reload demo', draw);
    };
    await draw();
  },
};

export default example;
