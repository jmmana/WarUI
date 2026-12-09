import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F02',
  title: 'Test ID Propagation',
  description: 'test-id is propagated to every control as data-testid.',
  expected: 'The log lists ids such as orders-pager-next.',
  attributes: [
    ['total-items', '95'],
    ['test-id', 'orders-pager'],
  ],
  setup({ element, log, button }) {
    button('Read', () =>
      log(
        [...element.shadowRoot!.querySelectorAll('[data-type]')]
          .map((node) => node.getAttribute('data-testid'))
          .join('; '),
      ),
    );
  },
});
