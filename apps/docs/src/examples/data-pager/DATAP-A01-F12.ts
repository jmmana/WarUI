import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F12',
    title: 'Imperative paging API',
    description:
      'next, previous, first, last and goTo return the new state and are safe before mount.',
    expectedBehavior:
      'Each button calls a method and the status shows the returned state.',
    controls: [],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const show = () =>
        queueMicrotask(() =>
          pager.dispatchEvent(new CustomEvent('war-page-changed')),
        );
      button(target, 'first()', () => {
        pager.first();
        show();
      });
      button(target, 'previous()', () => {
        pager.previous();
        show();
      });
      button(target, 'next()', () => {
        pager.next();
        show();
      });
      button(target, 'last()', () => {
        pager.last();
        show();
      });
      button(target, 'goTo(5)', () => {
        pager.goTo(5);
        show();
      });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
