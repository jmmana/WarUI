import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { renderDataPagerToString } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F07',
    title: 'Server-side rendering and hydration',
    description: 'The server markup is deterministic and matches the client.',
    expectedBehavior: 'Server and client output match.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es'])],
    render(target, values) {
      const attributes = { total: 95, page: 2, locale: String(values.locale) };
      const server = renderDataPagerToString(attributes);
      const client = renderDataPagerToString({ ...attributes });
      dataPager(target, [
        ['total', '95'],
        ['page', '2'],
        ['locale', String(values.locale)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      note.textContent = `${server} ${server === client ? 'matches' : 'differs'}`;
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['page', '2'],
    ]),
);
