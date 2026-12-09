import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F15',
  title: 'Reduced motion support',
  description:
    'Transitions stop for reduced motion, by preference or attribute.',
  expected: 'motion="reduce" removes the background transition.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    button('Reduce motion', () => element.setAttribute('motion', 'reduce'));
    button('Report transition', () =>
      log(
        getComputedStyle(element.shadowRoot!.querySelector('button')!)
          .transitionDuration,
      ),
    );
  },
});
