import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { summarizeMarks } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F20',
  title: 'Performance profiling marks',
  expected: 'Marks are summarized per name and checked against the CI budget.',
  controls: [choice('budget', 'Budget ms', '16', ['4', '16', '50'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    list.profile = true;
    button('Summarize', () =>
      log(
        JSON.stringify(
          summarizeMarks(
            performance
              .getEntriesByType('measure')
              .map((m) => ({
                name: m.name.replace('war-data-list:', 'war-datalist:'),
                duration: m.duration,
              })),
            { 'war-datalist:reconcile': Number(values.budget) },
          ),
        ),
      ),
    );
  },
});
