import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = { id: number; name: string; group: string; qty: number };
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A12-F11',
  title: 'Lazy image loading in items',
  expected: 'Images load only when they approach the viewport.',
  controls: [check('lazy', 'Lazy', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(200).map((row) => ({
      ...row,
      image: `https://example.invalid/img-${row.id}.png`,
    }));
    list.mediaLoading = values.lazy ? 'lazy' : 'eager';
    list.itemSlots = { media: 'image', title: 'name' };
  },
});
