import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { dataPagerTestUtils, type WarDataPager } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'dataPagerTestUtils sets data and presses controls in any test runner.',
    expectedBehavior: 'The helper performs the action and logs it.',
    controls: [
      choice('control', 'Control', 'next', ['next', 'last', 'previous']),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['show-edges', true]]);
      const element = pager as unknown as WarDataPager;
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      void dataPagerTestUtils.setData(
        element,
        Array.from({ length: 42 }, (_, i) => i),
      );
      button(target, 'Run helper', () => {
        void dataPagerTestUtils
          .interact(element, String(values.control))
          .then((state) => {
            note.textContent = `interact(${String(values.control)}): page ${state.page}`;
          });
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '42'],
      ['show-edges', true],
    ]),
);
