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
  id: 'DATA-A08-F14',
  title: 'Loading, empty and error state announcements',
  expected: 'State changes are announced; the error is assertive.',
  controls: [choice('state', 'State', 'error', ['loading', 'empty', 'error'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.dataProvider = async () => {
      await wait(500);
      if (values.state === 'error') throw new Error('Unavailable');
      return {
        items: values.state === 'empty' ? [] : rows(),
        total: values.state === 'empty' ? 0 : 12,
      };
    };
    list.addEventListener('announce', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
