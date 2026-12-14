import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = {
  id: number;
  name: string;
  group: string;
  price: number;
  when: number;
};
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name:
      [
        'Apple',
        'Avocado',
        'Banana',
        'Blueberry',
        'Cherry',
        'Date',
        'Fig',
        'Grape',
      ][i % 8]! + ` ${i + 1}`,
    group: ['Fruit', 'Berry', 'Stone'][i % 3]!,
    price: 1.5 + i * 3.25,
    when: Date.UTC(2026, 11, 13) - i * 5_400_000,
  }));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
void rows;
void wait;

export default datalistExample({
  id: 'DATA-A09-F21',
  title: 'Pseudo-localization and missing-translation diagnostics',
  expected:
    'Pseudo-locale expands text to expose layout issues; missing keys are listed.',
  controls: [choice('expansion', 'Expansion', '0.4', ['0.2', '0.4', '0.8'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows();
    list.pseudoLocale = { expansion: Number(values.expansion) };
    button('Resolve', () =>
      log(list.resolveMessage('selection.count', { count: 3 })),
    );
    button('Missing key', () => log(list.resolveMessage('not.defined')));
    button('Diagnostics', () => log(JSON.stringify(list.getI18nDiagnostics())));
  },
});
