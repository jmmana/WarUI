import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F11',
  title: 'Class Passthrough per Slot',
  description: 'classNames adds your classes to items by slot.',
  expected: 'The log lists the classes on each control.',
  attributes: [
    ['total-items', '95'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ element, log, button }) {
    element.classNames = {
      item: 'px-2',
      current: 'is-active',
      next: 'is-next',
    };
    button('Read classes', () =>
      log(
        [...element.shadowRoot!.querySelectorAll('[data-type]')]
          .map((node) => node.className)
          .join(' | '),
      ),
    );
  },
});
