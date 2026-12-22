import type {
  QueryField,
  QueryGroup,
  WarQueryBuilder,
} from '@warlockcode/warui';
import type { Example } from './examples.js';

export const PEOPLE_FIELDS: readonly QueryField[] = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'age', label: 'Age', type: 'number', min: 0 },
  { name: 'joined', label: 'Joined', type: 'date' },
  { name: 'active', label: 'Active', type: 'boolean' },
  {
    name: 'city',
    label: 'City',
    type: 'list',
    options: ['Bogotá', 'Cali', 'Medellín', 'Pasto'],
  },
];

export const PEOPLE = [
  {
    name: 'Ana Ruiz',
    age: 29,
    joined: '2024-03-11',
    active: true,
    city: 'Cali',
  },
  {
    name: 'Bruno Díaz',
    age: 41,
    joined: '2021-07-02',
    active: false,
    city: 'Pasto',
  },
  {
    name: 'Carla Gómez',
    age: 35,
    joined: '2023-01-20',
    active: true,
    city: 'Bogotá',
  },
  {
    name: 'Diego Peña',
    age: 52,
    joined: '2019-10-05',
    active: true,
    city: 'Medellín',
  },
  {
    name: 'Elena Mora',
    age: 23,
    joined: '2025-05-14',
    active: false,
    city: 'Bogotá',
  },
];

export const START_QUERY: QueryGroup = {
  join: 'and',
  items: [
    { field: 'age', op: 'greaterThan', value: 28 },
    {
      join: 'or',
      items: [
        { field: 'city', op: 'in', value: ['Bogotá', 'Cali'] },
        { field: 'active', op: 'equals', value: true },
      ],
    },
  ],
};

/** The same markup for every framework, with its own tag and property binding. */
export function queryBuilderSources(
  attributes = '',
  script = '',
): Example['sources'] {
  const setup = `builder.fields = fields;${script ? `\n  ${script}` : ''}`;
  return {
    html: `<war-query-builder${attributes}></war-query-builder>\n<script type="module">\n  const builder = document.querySelector('war-query-builder');\n  ${setup}\n</script>`,
    react: `<WarQueryBuilder fields={fields} value={query} onWarChange={(e) => setQuery(e.detail.value)}${attributes} />`,
    angular: `<war-query-builder-angular [fields]="fields" [(value)]="query"${attributes}></war-query-builder-angular>`,
    vue: `<WarQueryBuilder :fields="fields" v-model="query"${attributes} />`,
    blazor: `<WarQueryBuilder Fields="fields" @bind-Value="query"${attributes} />`,
  };
}

/**
 * Puts a builder in `target`, with a panel under it that shows what
 * `describe` makes of the query after every change.
 */
export async function renderQueryBuilder(
  target: HTMLElement,
  properties: Partial<WarQueryBuilder>,
  describe: (query: QueryGroup) => string = (query) =>
    JSON.stringify(query, null, 2),
): Promise<WarQueryBuilder> {
  await import('@warlockcode/warui/components/query-builder/war-query-builder');
  const document = target.ownerDocument;
  const builder = document.createElement('war-query-builder');
  const output = document.createElement('pre');
  output.setAttribute('aria-label', 'Result');
  output.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
  Object.assign(builder, {
    fields: PEOPLE_FIELDS,
    value: START_QUERY,
    ...properties,
  });
  const show = () => (output.textContent = describe(builder.value));
  builder.addEventListener('war-change', show);
  target.replaceChildren(builder, output);
  await builder.updateComplete;
  show();
  return builder;
}
