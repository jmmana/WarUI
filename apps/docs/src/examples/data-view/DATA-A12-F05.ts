import { dataviewExample } from '../../lib/data-view-example.js';
import { createPreview, createSelect, createToggle, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F05',
  title: 'JSON Export',
  expected:
    'The array shape is a list of row objects; the grouped shape nests them under each team. Metadata adds the export time, the view state, the row count and the group counts. Numbers and booleans keep their types.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, [
      { id: 1, team: 'Design', active: true, joined: new Date(Date.UTC(2024, 0, 15)), address: { city: 'Medellín' } },
      { id: 2, team: 'Sales', active: false, joined: new Date(Date.UTC(2023, 5, 1)), address: { city: 'Bogotá' } },
      { id: 3, team: 'Design', active: true, joined: new Date(Date.UTC(2022, 10, 30)), address: { city: 'Cali' } },
    ]);
    element.stateOptions = {};
    const shape = createSelect(element, 'Shape', ['array', 'grouped']);
    const meta = createToggle(element, 'Include metadata');
    const indent = createSelect(element, 'Indent', ['2', '0', '4']);
    const dates = createSelect(element, 'Date format', ['iso', 'epoch']);
    const preview = createPreview(element, 'JSON text');
    const run = (download: boolean) =>
      element.exportData({
        format: 'json',
        download,
        fileName: 'people',
        groupBy: 'team',
        jsonOptions: {
          shape: shape.value as 'array' | 'grouped',
          includeMeta: meta.checked,
          space: Number(indent.value),
          dateFormat: dates.value as 'iso' | 'epoch',
        },
      } as Parameters<typeof element.exportData>[0]);
    button('Preview', () => {
      preview.textContent = run(false)?.content ?? '';
    });
    button('Download JSON', () => log(run(true)?.fileName ?? 'cancelled'));
  },
});
