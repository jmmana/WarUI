import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F16',
  title: 'URL query state serialisation',
  description:
    'serializeUrlState and parseUrlState convert state to a query string and back.',
  expected: 'The log shows both directions.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    button(
      'Round trip',
      () =>
        void import('@warlockcode/warui').then(
          ({ serializeUrlState, parseUrlState }) => {
            const query = serializeUrlState('?q=shoes', element.getState(), {
              page: 1,
              pageSize: 10,
            });
            log(query);
            log(JSON.stringify(parseUrlState(query)));
          },
        ),
    );
  },
});
