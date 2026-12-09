import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { dataPagerAdapters } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F09',
    title: 'Data adapters',
    description:
      'Adapters map offset, zero-based and page shapes to the pager model.',
    expectedBehavior: 'The data shape changes and the display stays.',
    controls: [
      choice('adapter', 'Adapter', 'offset', ['offset', 'zeroBased', 'page']),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const adapter = dataPagerAdapters[values.adapter as 'offset'];
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const show = () => {
        const { page, pageSize } = pager.state;
        note.textContent = JSON.stringify(
          adapter.fromModel({ page, pageSize }),
        );
      };
      pager.addEventListener('war-page-changed', show);
      show();
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
