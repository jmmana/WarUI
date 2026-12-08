import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F06',
    title: 'Item-level semantics',
    description:
      'Page buttons carry their name, position in the set and current state.',
    expectedBehavior: 'The inspector shows name, value and position.',
    controls: [
      {
        name: 'item',
        label: 'Page',
        type: 'number',
        default: 3,
        min: 1,
        max: 10,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(
        target,
        [
          ['total', '95'],
          ['numbered', true],
        ],
        { page: Number(values.item) },
      );
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      void pager.updateComplete.then(() => {
        const el = pager.shadowRoot?.querySelector(
          'button[aria-current="page"]',
        );
        note.textContent = `name: ${el?.getAttribute('aria-label')}, position ${el?.getAttribute('aria-posinset')} of ${el?.getAttribute('aria-setsize')}`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
    ]),
);
