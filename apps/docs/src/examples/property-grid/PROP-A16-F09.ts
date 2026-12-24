import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const DARK = {
  a: 'navy',
  b: 'slategray',
  c: 'black',
  d: 'teal',
  e: 'maroon',
  f: 'indigo',
};
const LIGHT = {
  a: 'white',
  b: 'ivory',
  c: 'beige',
  d: 'azure',
  e: 'linen',
  f: 'snow',
};

const example: Example = {
  featureId: 'PROP-A16-F09',
  title: 'Transactions',
  description:
    'beginTransaction, commitTransaction and rollbackTransaction make one step of several writes; transaction(label, run) does it around a function, also an async one. Writes show at once after beginTransaction or in an async run, and what the user edits meanwhile joins them. While it is open undo and redo are off. It ends with no step if another object is bound or the grid leaves the page.',
  expectedBehavior:
    'Apply a preset and undo: all six colors go back. Begin, apply, then Rollback: nothing is recorded.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'preset',
      type: 'select',
      default: 'dark',
      options: [
        { value: 'dark', label: 'dark' },
        { value: 'light', label: 'light' },
      ],
    },
    {
      name: 'together',
      label: 'in a transaction',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "await grid.transaction('Dark theme', () => {\n  for (const [key, color] of Object.entries(dark)) void grid.setValue(key, color);\n});\nawait grid.beginTransaction('By hand');\nawait grid.commitTransaction(); // or rollbackTransaction()",
    ' toolbar',
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const say = () =>
      queueMicrotask(() =>
        show(
          `steps: ${grid.getHistoryLength()}, open: ${grid.isInTransaction()}`,
        ),
      );
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        value: { a: 'red', b: 'red', c: 'red', d: 'red', e: 'red', f: 'red' },
      },
      { 'war-history-change': say },
    );
    const apply = async () => {
      const colors = values['preset'] === 'light' ? LIGHT : DARK;
      const write = () => {
        for (const [key, color] of Object.entries(colors))
          void grid.setValue(key, color);
      };
      if (values['together']) await grid.transaction('Preset', write);
      else write();
      say();
    };
    addButton(target, 'Apply preset', apply);
    addButton(target, 'Begin', () =>
      grid.beginTransaction('By hand').then(say),
    );
    addButton(target, 'Commit', () => grid.commitTransaction().then(say));
    addButton(target, 'Rollback', () => grid.rollbackTransaction().then(say));
    show = addPanel(target, 'History');
    say();
  },
};

export default example;
