import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { dataPagerPluralCategory } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F07',
    title: 'Plural-aware messages',
    description:
      'Messages use the plural category of the count in each language.',
    expectedBehavior: 'The message changes form with the count.',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 3,
        min: 0,
        max: 25,
      },
      choice('lang', 'Language', 'en', ['en', 'pl', 'ar']),
    ],
    render(target, values) {
      const lang = String(values.lang);
      const count = Number(values.count);
      const { pager } = dataPager(target, [
        ['total', String(count * 10)],
        ['lang', lang],
      ]);
      pager.setMessages({ pagerDescription: '{count} / {size}' });
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = `${count}: plural category ${dataPagerPluralCategory(count, lang)}`;
    },
  },
  (frame) => dataPagerSource(frame, [['total', '30']]),
);
