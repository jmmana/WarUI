import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F06',
    title: 'State attributes for styling',
    description:
      'data-state and :state() expose loading, error, empty, invalid and compact.',
    expectedBehavior: 'The matching styles apply.',
    controls: [
      choice('state', 'State', 'loading', [
        'loading',
        'error',
        'empty',
        'compact',
      ]),
    ],
    render(target, values) {
      const state = String(values.state);
      const { pager } = dataPager(target, [
        ['total', state === 'empty' ? '0' : '95'],
      ]);
      if (state === 'loading') pager.loading = true;
      if (state === 'error') pager.error = 'Could not load this page';
      if (state === 'compact') pager.compact = true;
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      void pager.updateComplete.then(() => {
        note.textContent = `data-state: ${pager.dataset.state}`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['loading', true],
    ]),
);
