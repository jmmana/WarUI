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
  id: 'DATA-A09-F02',
  title: 'Custom catalogs with fallback chain',
  expected:
    'A regional locale falls back to its language, then the fallback locale, then English.',
  controls: [choice('locale', 'Locale', 'es-MX', ['es-MX', 'es', 'fr'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows();
    list.registerMessages('es', { loading: 'Cargando', retry: 'Reintentar' });
    list.locale = String(values.locale);
    list.fallbackLocale = 'es';
    button('Resolve loading', () => log(list.resolveMessage('loading')));
    button('Resolve retry', () => log(list.resolveMessage('retry')));
  },
});
