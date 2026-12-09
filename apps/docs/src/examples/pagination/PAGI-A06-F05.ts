import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F05',
  title: 'Imperative navigation API: goTo, next, prev, first, last',
  description:
    'goTo, next, previous, first and last return whether they moved.',
  expected: 'canPrevious and canNext follow the position.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    for (const method of ['first', 'previous', 'next', 'last'])
      button(method, () =>
        log(
          `${method}() = ${element[method]()}, canPrevious=${element.canPrevious}, canNext=${element.canNext}`,
        ),
      );
    button('goTo(6)', () => log(`goTo(6) = ${element.goTo(6)}`));
  },
});
