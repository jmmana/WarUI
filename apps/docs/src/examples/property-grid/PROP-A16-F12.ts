import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F12',
  title: 'Undo across several objects',
  description:
    'An edit of several selected objects is one step that keeps the old value of each. war-value-change has targets and oldValues in the same order.',
  expectedBehavior:
    'Set the width to 100: all three change. Undo: they go back to 50, 80 and 120.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.objects = [a, b, c];\ngrid.addEventListener('war-value-change', ({ detail }) => console.log(detail.targets, detail.oldValues));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const say = (objects: readonly object[]) =>
      show(objects.map((one) => JSON.stringify(one)).join(' '));
    const objects = [
      { name: 'Lamp', width: 50 },
      { name: 'Desk', width: 80 },
      { name: 'Shelf', width: 120 },
    ];
    const grid = await renderPropertyGrid(
      target,
      { objects },
      {
        'war-value-change': (event) =>
          say((event as CustomEvent<{ value: object[] }>).detail.value),
      },
    );
    addButton(target, 'Set all to 100', () => grid.setValue('width', 100));
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'Objects');
    say(objects);
  },
};

export default example;
