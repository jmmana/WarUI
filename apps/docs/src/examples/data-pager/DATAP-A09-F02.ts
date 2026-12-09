import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { windowDataPages } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F02',
    title: 'Large data sets',
    description:
      'max-options windows the page select so millions of items stay light.',
    expectedBehavior: 'The view stays smooth and reports what is left out.',
    controls: [
      {
        name: 'total',
        label: 'Items',
        type: 'number',
        default: 1000000,
        min: 100,
        max: 10000000,
      },
      {
        name: 'max',
        label: 'Max options',
        type: 'number',
        default: 20,
        min: 5,
        max: 200,
      },
    ],
    render(target, values) {
      const total = Number(values.total);
      const max = Number(values.max);
      dataPager(target, [
        ['total', String(total)],
        ['variant', 'select'],
        ['max-options', String(max)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = `${windowDataPages(Math.ceil(total / 10), 1, max).omitted} pages left out of the list`;
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '1000000'],
      ['variant', 'select'],
      ['max-options', '20'],
    ]),
);
