import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F11',
  title: 'Async cancellation and race handling',
  expected:
    'Closing during a load aborts it, and a late answer is never shown.',
  controls: [],
  markup: () => item('slow', 'Slow data'),
  setup: (accordion, _values, log) => {
    accordion.getItems()[0]!.loader = (signal) =>
      new Promise((resolve) => {
        const timer = setTimeout(() => resolve('Finished.'), 1500);
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          log('load aborted');
        });
      });
  },
});
