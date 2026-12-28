import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const DESCRIPTORS = {
  margin: { type: 'number', defaultValue: 10 },
  columns: { type: 'number', defaultValue: 1 },
  paper: { defaultValue: 'A4' },
  header: { defaultValue: '' },
} as const;

/** The document as saved: three values already differ from their defaults. */
const createDocument = () => ({
  margin: 20,
  columns: 2,
  paper: 'Letter',
  header: '',
});

const example: Example = {
  featureId: 'PROP-A15-F03',
  title: 'Dirty against what was loaded',
  description:
    'The grid copies the values when the data is bound. Dirty means changed since then; non-default means changed from the factory value.',
  expectedBehavior:
    'At first nothing is dirty and three values are not default. Editing makes a value dirty. Reload clears every dirty mark.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.highlightNonDefault = true;\ngrid.isPathDirty('margin');\ngrid.getOriginalValue('margin');",
  ),
  async render(target) {
    let show = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        value: createDocument(),
        descriptors: DESCRIPTORS,
        highlightNonDefault: true,
      },
      { 'war-value-change': () => queueMicrotask(show) },
    );
    const panel = addPanel(target, 'Status of each property');
    show = () =>
      panel(
        Object.keys(DESCRIPTORS)
          .map(
            (key) =>
              `${key}: isNonDefault ${grid.isNonDefault(key)}, isPathDirty ${grid.isPathDirty(key)}`,
          )
          .join('\n'),
      );
    grid.addEventListener('war-dirty-paths-change', () => show());
    addButton(target, 'Reload', async () => {
      grid.value = createDocument();
      await grid.updateComplete;
      show();
    });
    show();
  },
};

export default example;
