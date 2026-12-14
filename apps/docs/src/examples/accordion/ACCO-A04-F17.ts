import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F17',
  title: 'Promise-based transition control',
  expected:
    'transitionEnd() returns a promise that resolves when the transition is done.',
  controls: [],
  attributes: () => [['duration', '600']],
  setup: (accordion, _values, log, button) => {
    button('Open Returns and wait', () => {
      accordion.open('returns');
      const target = accordion.getItems()[1]!;
      void target.updateComplete
        .then(() => target.transitionEnd())
        .then(() => log('Returns finished opening'));
    });
  },
});
