import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F23',
  title: 'Export and import the history',
  description:
    'exportHistory() gives the steps as data; importHistory() puts them back without writing a value. Steps of passwords are left out unless history.serializeValue decides what they become.',
  expectedBehavior:
    'Press Export, then Simulate reload & import: the steps and the position are the same, and Undo works. With the custom serializer the date is stored as { date }.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'serializer',
      label: 'custom serializer',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.history = {\n  serializeValue: (value) => (value instanceof Date ? { date: value.getTime() } : value),\n  deserializeValue: (value) => (value?.date === undefined ? value : new Date(value.date)),\n};\nlocalStorage.setItem('steps', JSON.stringify(grid.exportHistory()));\nawait grid.importHistory(JSON.parse(localStorage.getItem('steps')));",
  ),
  async render(target, values) {
    const day = (date: number) => new Date(2026, 0, date);
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      history: values['serializer']
        ? {
            serializeValue: (value) =>
              value instanceof Date ? { date: value.getTime() } : value,
            deserializeValue: (value) => {
              const { date } = value as { date?: number };
              return date === undefined ? value : new Date(date);
            },
          }
        : {},
      value: { title: 'Draft', width: 100, due: day(1) },
    });
    const edits = [
      ['title', 'Plan'],
      ['width', 200],
      ['due', day(15)],
      ['width', 300],
      ['title', 'Final'],
    ] as const;
    for (const [path, value] of edits)
      await grid.setValue(path, value, { record: true });
    await grid.undo();
    let saved = '';
    let show: (text: string) => void = () => {};
    addButton(target, 'Export', () => {
      saved = JSON.stringify(grid.exportHistory(), null, 2);
      show(saved);
    });
    addButton(target, 'Simulate reload & import', async () => {
      if (!saved) return show('Export first.');
      await grid.clearHistory();
      await grid.importHistory(JSON.parse(saved));
      const { index, entries } = grid.exportHistory();
      show(`imported ${entries.length} steps, ${index} applied`);
    });
    show = addPanel(target, 'Exported history');
  },
};

export default example;
