import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { sortDataPagerLabels } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'Labels sort with the locale collator and large numbers can be abbreviated.',
    expectedBehavior: 'Order and abbreviations follow the locale.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'de', 'sv'])],
    render(target, values) {
      const locale = String(values.locale);
      dataPager(target, [
        ['total', '1250000'],
        ['total-label', 'rows'],
        ['abbreviate', true],
        ['locale', locale],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = sortDataPagerLabels(
        ['Zebra', 'Öl', 'Apple', '10', '9'],
        locale,
      ).join(', ');
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '1250000'],
      ['abbreviate', true],
    ]),
);
