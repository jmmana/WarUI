import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F01',
  title: 'Headless pagination engine: core state computation',
  description:
    'getState and the pure helpers compute page state without rendering.',
  expected: 'The log shows state, page count and range.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    button(
      'Compute',
      () =>
        void import('@warlockcode/warui').then(
          ({ getPageCount, getPageRange }) => {
            log(JSON.stringify(element.getState()));
            log(`getPageCount(95, 10) = ${getPageCount(95, 10)}`);
            log(
              `getPageRange(3, 10, 95) = ${JSON.stringify(getPageRange(3, 10, 95))}`,
            );
          },
        ),
    );
  },
});
