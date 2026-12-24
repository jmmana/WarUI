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
    'Set the width to 100: the selected objects change. Undo: each goes back to its own width.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'lamp', label: 'Lamp selected', type: 'checkbox', default: true },
    { name: 'desk', label: 'Desk selected', type: 'checkbox', default: true },
    { name: 'shelf', label: 'Shelf selected', type: 'checkbox', default: true },
  ],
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
    const chosen = objects.filter((one) => values[one.name.toLowerCase()]);
    const grid = await renderPropertyGrid(
      target,
      // With none selected, the first: a grid needs something to show.
      { objects: chosen.length ? chosen : objects.slice(0, 1) },
      {
        'war-value-change': (event) => {
          const { targets } = (event as CustomEvent<{ targets: object[] }>)
            .detail;
          // The grid writes copies: keep the list of all up to date.
          for (const one of targets as typeof objects) {
            const at = objects.findIndex(({ name }) => name === one.name);
            objects[at] = one;
          }
          say(objects);
        },
      },
    );
    addButton(target, 'Set all to 100', () =>
      grid.setValue('width', 100, { record: true }),
    );
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'Objects');
    say(objects);
  },
};

export default example;
