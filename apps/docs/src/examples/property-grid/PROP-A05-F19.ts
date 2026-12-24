import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F19',
  title: 'Sort mode from the application',
  description:
    'setSortMode() and getSortMode() drive the grid; war-sort-mode-changing can cancel a change.',
  expectedBehavior:
    'With the veto on, the change to alphabetical is refused, by method and by toolbar, and no change event follows.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'veto',
      label: 'veto alphabetical',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.addEventListener('war-sort-mode-changing', (e) => {\n  if (e.detail.newMode === 'alphabetical') e.preventDefault();\n});\nawait grid.setSortMode('alphabetical'); // false",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      { toolbar: true, value: { zoom: 1, apple: 2 } },
      {
        'war-sort-mode-changing': (event) => {
          const { newMode } = (event as CustomEvent).detail;
          show(`changing to ${newMode}`);
          if (values['veto'] && newMode === 'alphabetical')
            event.preventDefault();
        },
        'war-sort-mode-change': () => show('changed'),
      },
    );
    show = addPanel(target, 'Events', true);
    addButton(target, 'setSortMode alphabetical', async () =>
      show(String(await grid.setSortMode('alphabetical'))),
    );
  },
};

export default example;
