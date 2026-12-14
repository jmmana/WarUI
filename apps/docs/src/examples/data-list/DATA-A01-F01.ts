import { html } from 'lit';
import { choice, check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

const countries = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'India',
  'Ireland',
  'Italy',
  'Japan',
  'Mexico',
  'Norway',
  'Peru',
  'Portugal',
  'Spain',
  'Sweden',
  'Uruguay',
];
export default datalistExample({
  id: 'DATA-A01-F01',
  title: 'Bind to a static array',
  expected:
    'Rows preserve source order. Zero rows shows the empty template; replacing the array emits one itemsChange. Population values are illustrative.',
  controls: [
    choice('size', 'Dataset size', '25', ['0', '5', '25', '1000']),
    check('index', 'Show item index'),
  ],
  setup(list, values, log, button) {
    const rows = Array.from({ length: Number(values.size) }, (_, index) => ({
      code: `country-${index}`,
      name: countries[index % countries.length],
      population: (index + 1) * 1250000,
    }));
    list.itemKey = 'code';
    list.itemTemplate = (item, index) => {
      const row = item as (typeof rows)[number];
      return html`${values.index ? `${index + 1}. ` : ''}${row.name}:
      ${row.population.toLocaleString()} people`;
    };
    list.emptyTemplate = html`<p>No countries. Choose a larger dataset.</p>`;
    let changes = 0;
    list.addEventListener('itemsChange', () =>
      log(`itemsChange events: ${++changes}`),
    );
    list.items = rows;
    button('Replace items with a new array', () => {
      list.items = [...list.items];
    });
  },
});
