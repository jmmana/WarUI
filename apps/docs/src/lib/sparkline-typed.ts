import { choice, spark } from './sparkline-example.js';

const rowsByRecord: Record<string, Record<string, number>[]> = {
  Order: [
    { total: 12, items: 2 },
    { total: 18, items: 3 },
    { total: 14, items: 2 },
    { total: 27, items: 5 },
    { total: 24, items: 4 },
  ],
  Sensor: [
    { celsius: 21, humidity: 40 },
    { celsius: 23, humidity: 44 },
    { celsius: 22, humidity: 41 },
    { celsius: 26, humidity: 52 },
    { celsius: 25, humidity: 49 },
  ],
};

export const f06 = spark({
  id: 'SPAR-A08-F06',
  title: 'Typed API and definitions',
  expected:
    'The accessor is checked against the record type: a field that is not on it is reported as an error, as the compiler would, and the chart stays empty.',
  controls: [
    choice('record', 'Record type', 'Order', ['Order', 'Sensor']),
    choice('field', 'Accessor field', 'first', [
      'first',
      'second',
      'typo (not on the type)',
    ]),
  ],
  setup({ element, doc, target, values, log }) {
    const record = String(values.record);
    const rows = rowsByRecord[record]!;
    const keys = Object.keys(rows[0]!);
    const picked = String(values.field);
    const field =
      picked === 'first'
        ? keys[0]!
        : picked === 'second'
          ? keys[1]!
          : `${keys[0]}_typo`;
    const known = keys.includes(field);
    element.data = rows;
    element.valueGetter = (row: unknown) =>
      known ? (row as Record<string, number>)[field] : undefined;
    const view = doc.createElement('pre');
    view.setAttribute('data-typed', '');
    view.textContent = `interface ${record} { ${keys.map((k) => `${k}: number`).join('; ')} }\nspark.valueGetter = (row: ${record}) => row.${field};`;
    const problem = doc.createElement('output');
    problem.setAttribute('data-type-error', '');
    problem.textContent = known
      ? 'No type errors.'
      : `error TS2339: Property '${field}' does not exist on type '${record}'.`;
    target.append(view, problem);
    if (!known) log(problem.textContent);
  },
  code: 'interface Order { total: number; items: number }\nspark.data = rows;\nspark.valueGetter = (row: Order) => row.total; // row.totals would not compile',
});
