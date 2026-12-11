import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F12',
  title: 'State hooks via attributes',
  expected:
    'The expanded, disabled and locked states are reflected as attributes you can select in CSS.',
  controls: [],
  setup: (accordion, _values, log) => {
    const show = () =>
      log(
        accordion
          .getItems()
          .map(
            (entry) =>
              `${entry.value}: ${entry.hasAttribute('expanded') ? 'expanded' : 'closed'}`,
          )
          .join(' | '),
      );
    accordion.addEventListener('war-expanded-change', () =>
      queueMicrotask(show),
    );
    show();
  },
});
