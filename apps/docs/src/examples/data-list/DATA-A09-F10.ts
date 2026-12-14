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
  id: 'DATA-A09-F10',
  title: 'Configurable collation options',
  expected: 'Numeric, case and punctuation options change the order.',
  controls: [
    check('numeric', 'Numeric', true),
    check('punct', 'Ignore punctuation', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = ['Item 10', 'item 2', 'Item-3', 'Item 1'].map((name, i) => ({
      id: i + 1,
      name,
      group: 'Word',
      price: 0,
      when: 0,
    }));
    list.collation = {
      numeric: !!values.numeric,
      ignorePunctuation: !!values.punct,
    };
    list.sortModel = [{ field: 'name', direction: 'asc' }];
  },
});
