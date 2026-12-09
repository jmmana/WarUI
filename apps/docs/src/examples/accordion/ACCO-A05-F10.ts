import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F10',
  title: 'Async error state with retry',
  expected:
    'A failed load shows an alert and a Retry button that runs the loader again.',
  controls: [],
  markup: () => item('data', 'Remote data'),
  setup: (accordion, _values, log) => {
    let calls = 0;
    const first = accordion.getItems()[0]!;
    first.loader = async () => {
      calls += 1;
      if (calls < 3) throw new Error('offline');
      return 'Loaded after retries.';
    };
    first.addEventListener('war-content-error', () =>
      log(`failed attempt ${calls}`),
    );
  },
});
